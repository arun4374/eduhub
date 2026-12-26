import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import User from "../../../models/user";
import Profile from "../../../models/profile";
import { logAccountActivity } from "@/lib/activity";
import {
  clearSessionCookie,
  getSessionUser,
  isAdminEmail,
  hasValidMobileAppSecret,
} from "@/lib/auth";

async function authorizeProfileAccess(
  req: NextRequest,
  targetEmail: string
): Promise<boolean> {
  if (hasValidMobileAppSecret(req)) return true;
  const session = await getSessionUser();
  if (!session) return false;
  return (
    session.email.toLowerCase().trim() === targetEmail.toLowerCase().trim() ||
    isAdminEmail(session.email)
  );
}

function isSafeAvatarUrl(url: string): boolean {
  if (!url) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

// ─── Helper: Build combined response object ───────────────────────────────────

function buildCombinedData(user: any, profile: any) {
  return {
    userId: user._id,
    name: user.name ?? null,
    email: user.email,
    profileimg: user.profilePicture ?? null,
    department: profile?.department ?? null,
    semester: profile?.semester ?? null,
    institute: profile?.institute ?? null,
    dateOfBirth: profile?.dateOfBirth ?? null,
  };
}

// ─── Helper: Save FCM token if provided ──────────────────────────────────────

async function saveFcmToken(user: any, fcmToken?: string, device?: string) {
  if (!fcmToken) return;
  try {
    await user.addFcmToken(fcmToken, device ?? "unknown");
  } catch (err) {
    // Non-fatal — log and continue
    console.warn("FCM token save failed:", err);
  }
}

// ─── POST /api/profile ────────────────────────────────────────────────────────
// Called after Google Sign-In.
// If user exists → return their data.
// If user does not exist → create user + profile.

export async function POST(req: NextRequest) {
  try {
    await dbConnect();

    const body = await req.json();
    const { email, username, profileimg, fcmToken, device } = body; // ← ADD fcmToken, device

    if (!email || typeof email !== "string") {
      return NextResponse.json(
        { success: false, error: "Email is required." },
        { status: 400 }
      );
    }

    const normalizedEmail = email.toLowerCase().trim();

    if (!(await authorizeProfileAccess(req, normalizedEmail))) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    if (profileimg && !isSafeAvatarUrl(String(profileimg))) {
      return NextResponse.json(
        { success: false, error: "Invalid profile image URL." },
        { status: 400 }
      );
    }

    // Check existing user
    let user = await User.findOne({ email: normalizedEmail });

    if (user) {
      if (user.isDeleted) {
        return NextResponse.json(
          { success: false, error: "This account has been deleted." },
          { status: 403 }
        );
      }

      // ── Update FCM token on every login (token can rotate) ────────────
      await saveFcmToken(user, fcmToken, device);
      // ──────────────────────────────────────────────────────────────────

      const profile = await Profile.findOne({ userId: user._id });

      return NextResponse.json(
        {
          success: true,
          isNewUser: false,
          message: "User found.",
          data: buildCombinedData(user, profile),
        },
        { status: 200 }
      );
    }

    // Create new user
    user = await User.create({
      email: normalizedEmail,
      name: username ?? null,
      profilePicture: profileimg ?? null,
    });

    // ── Save FCM token for newly created user ──────────────────────────
    await saveFcmToken(user, fcmToken, device);
    // ──────────────────────────────────────────────────────────────────

    // Create blank profile
    const profile = await Profile.create({
      userId: user._id,
      department: null,
      semester: null,
      institute: null,
      dateOfBirth: null,
    });

    return NextResponse.json(
      {
        success: true,
        isNewUser: true,
        message: "New user created.",
        data: buildCombinedData(user, profile),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/profile error:", error);
    return NextResponse.json(
      { success: false, error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

// ─── GET /api/profile?email=user@example.com ──────────────────────────────────

export async function GET(req: NextRequest) {
  try {
    await dbConnect();

    const email = req.nextUrl.searchParams.get("email");

    if (!email) {
      return NextResponse.json(
        { success: false, error: "Email parameter is required." },
        { status: 400 }
      );
    }

    const normalizedEmail = email.toLowerCase().trim();

    if (!(await authorizeProfileAccess(req, normalizedEmail))) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const user = await User.findOne({
      email: normalizedEmail,
      isDeleted: false,
    }).select("name email profilePicture");

    if (!user) {
      return NextResponse.json(
        { success: false, error: "User not found." },
        { status: 404 }
      );
    }

    const profile = await Profile.findOne({ userId: user._id });

    return NextResponse.json(
      {
        success: true,
        data: buildCombinedData(user, profile),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/profile error:", error);
    return NextResponse.json(
      { success: false, error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

// ─── PUT /api/profile?email=user@example.com ──────────────────────────────────

export async function PUT(req: NextRequest) {
  try {
    await dbConnect();

    const email = req.nextUrl.searchParams.get("email");

    if (!email) {
      return NextResponse.json(
        { success: false, error: "Email parameter is required." },
        { status: 400 }
      );
    }

    const body = await req.json();
    const { name, profileimg, department, semester, institute, fcmToken, device } = body; // ← ADD fcmToken, device

    if (
      name === undefined &&
      profileimg === undefined &&
      department === undefined &&
      semester === undefined &&
      institute === undefined &&
      fcmToken === undefined // ← ADD
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "No updatable fields provided. Allowed: name, profileimg, department, semester, institute, fcmToken.",
        },
        { status: 400 }
      );
    }

    const normalizedEmail = email.toLowerCase().trim();

    if (!(await authorizeProfileAccess(req, normalizedEmail))) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    if (profileimg !== undefined && !isSafeAvatarUrl(String(profileimg))) {
      return NextResponse.json(
        { success: false, error: "Invalid profile image URL." },
        { status: 400 }
      );
    }

    const user = await User.findOne({
      email: normalizedEmail,
      isDeleted: false,
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: "User not found." },
        { status: 404 }
      );
    }

    // Update user fields
    if (typeof name === "string") user.name = name.trim();
    if (profileimg !== undefined) user.profilePicture = profileimg;
    await user.save();

    // ── Update FCM token if provided (e.g. token refresh) ─────────────
    await saveFcmToken(user, fcmToken, device);
    // ──────────────────────────────────────────────────────────────────

    const profileUpdates: Record<string, any> = {};
    if (typeof department === "string") profileUpdates.department = department.trim();
    if (semester !== undefined) profileUpdates.semester = semester;
    if (typeof institute === "string") profileUpdates.institute = institute.trim();

    const profile = await Profile.findOneAndUpdate(
      { userId: user._id },
      { $set: profileUpdates },
      { new: true, upsert: true }
    );

    const changedParts: string[] = [];
    if (name !== undefined) changedParts.push("name");
    if (department !== undefined) changedParts.push(`department (${department})`);
    if (semester !== undefined) changedParts.push(`semester ${semester}`);
    if (institute !== undefined) changedParts.push("college");

    await logAccountActivity({
      userId: String(user._id),
      email: user.email,
      action: "profile_update",
      title: "Updated profile details",
      detail: changedParts.length > 0 ? `Updated ${changedParts.join(", ")}` : undefined,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Profile updated successfully.",
        data: buildCombinedData(user, profile),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("PUT /api/profile error:", error);
    return NextResponse.json(
      { success: false, error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    await dbConnect();
    await User.findByIdAndUpdate(session.userId, {
      $set: { isDeleted: true, deletedAt: new Date() },
    });

    await logAccountActivity({
      userId: session.userId,
      email: session.email,
      action: "account_deactivate",
      title: "Deactivated Arivon account",
      detail: "Auto-deletes in 30 days unless you sign back in with Google",
    });

    const res = NextResponse.json(
      { success: true, message: "Account deactivated." },
      { status: 200 }
    );
    clearSessionCookie(res);
    return res;
  } catch (error) {
    console.error("DELETE /api/profile error:", error);
    return NextResponse.json(
      { success: false, error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
