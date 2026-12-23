import mongoose from "mongoose"
import { NextRequest, NextResponse } from "next/server"
import dbConnect from "@/lib/dbConnect"
import User from "@/models/user"
import Profile from "@/models/profile"
import { getAdminSession, isAdminEmail } from "@/lib/auth"

export async function GET() {
  try {
    const admin = await getAdminSession()
    if (!admin) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 })
    }

    await dbConnect()
    const usersRaw = await User.find({})
      .select("name email profilePicture lastLogin createdAt isDeleted deletedAt")
      .sort({ lastLogin: -1, createdAt: -1 })
      .limit(200)
      .lean()

    const userIds = (usersRaw as any[]).map((u) => u._id)
    const profilesRaw = await Profile.find({ userId: { $in: userIds } })
      .select("userId department semester institute bookmarks")
      .lean()

    const profileMap = new Map<string, any>()
    for (const p of profilesRaw as any[]) {
      profileMap.set(String(p.userId), p)
    }

    const users = (usersRaw as any[]).map((u) => {
      const p = profileMap.get(String(u._id))
      return {
        _id: String(u._id),
        name: u.name || "Student",
        email: u.email,
        profilePicture: u.profilePicture || "",
        lastLogin: u.lastLogin ? new Date(u.lastLogin).toISOString() : "",
        createdAt: u.createdAt ? new Date(u.createdAt).toISOString() : "",
        isDeleted: Boolean(u.isDeleted),
        deletedAt: u.deletedAt ? new Date(u.deletedAt).toISOString() : null,
        department: p?.department || "",
        semester: p?.semester || "",
        institute: p?.institute || "",
        bookmarkCount: Array.isArray(p?.bookmarks) ? p.bookmarks.length : 0,
        isAdmin: isAdminEmail(u.email),
      }
    })

    return NextResponse.json({ success: true, users })
  } catch (error) {
    console.error("GET /api/admin/users error:", error)
    return NextResponse.json(
      { success: false, message: "Failed to load users" },
      { status: 500 }
    )
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = await getAdminSession()
    if (!admin) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 })
    }

    const body = await req.json()
    const userId = String(body?.userId || "").trim()
    const action = String(body?.action || "").trim()

    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return NextResponse.json(
        { success: false, message: "Invalid userId" },
        { status: 400 }
      )
    }

    if (action !== "deactivate" && action !== "reactivate") {
      return NextResponse.json(
        { success: false, message: "Action must be 'deactivate' or 'reactivate'" },
        { status: 400 }
      )
    }

    if (action === "deactivate" && userId === admin.userId) {
      return NextResponse.json(
        { success: false, message: "You cannot deactivate your own admin account." },
        { status: 400 }
      )
    }

    await dbConnect()
    const updateDoc =
      action === "deactivate"
        ? { isDeleted: true, deletedAt: new Date() }
        : { isDeleted: false, deletedAt: null }

    const updated = await User.findByIdAndUpdate(
      userId,
      { $set: updateDoc },
      { new: true }
    )
      .select("isDeleted deletedAt")
      .lean()

    if (!updated) {
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      user: {
        _id: userId,
        isDeleted: Boolean((updated as any).isDeleted),
        deletedAt: (updated as any).deletedAt
          ? new Date((updated as any).deletedAt).toISOString()
          : null,
      },
    })
  } catch (error) {
    console.error("PATCH /api/admin/users error:", error)
    return NextResponse.json(
      { success: false, message: "Failed to update user status" },
      { status: 500 }
    )
  }
}
