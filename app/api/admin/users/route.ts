import mongoose from "mongoose"
import { NextRequest, NextResponse } from "next/server"
import dbConnect from "@/lib/dbConnect"
import User from "@/models/user"
import Profile from "@/models/profile"
import { getAdminSession, isAdminEmail } from "@/lib/auth"
import { logAdminAction } from "@/lib/adminAudit"
import {
  ALL_ADMIN_PERMISSIONS,
  sanitizeAdminPermissions,
} from "@/lib/adminPermissions"

export async function GET() {
  try {
    const admin = await getAdminSession("users")
    if (!admin) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 })
    }

    await dbConnect()
    const usersRaw = await User.find({})
      .select(
        "name email profilePicture lastLogin createdAt isDeleted deletedAt role adminPermissions"
      )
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
      const isSuperAdmin = isAdminEmail(u.email)
      const adminPermissions = isSuperAdmin
        ? [...ALL_ADMIN_PERMISSIONS]
        : sanitizeAdminPermissions(u.adminPermissions)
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
        isSuperAdmin,
        isAdmin: isSuperAdmin || u.role === "admin",
        adminPermissions,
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
    const admin = await getAdminSession("users")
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

    const allowedActions = [
      "deactivate",
      "reactivate",
      "make_admin",
      "revoke_admin",
      "set_permissions",
    ]
    if (!allowedActions.includes(action)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid action.",
        },
        { status: 400 }
      )
    }

    const isCallerSuperAdmin = isAdminEmail(admin.email)
    const isPermissionAction =
      action === "make_admin" ||
      action === "revoke_admin" ||
      action === "set_permissions"

    if (isPermissionAction && !isCallerSuperAdmin) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Only Super Admins (listed in ADMIN_EMAILS) can manage admin permissions.",
        },
        { status: 403 }
      )
    }

    await dbConnect()
    const targetUser = (await User.findById(userId)
      .select("email role isDeleted")
      .lean()) as any

    if (!targetUser) {
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 }
      )
    }

    const isTargetSuperAdmin = isAdminEmail(targetUser.email)

    if (action === "deactivate" && userId === admin.userId) {
      return NextResponse.json(
        {
          success: false,
          message: "You cannot deactivate your own admin account.",
        },
        { status: 400 }
      )
    }

    if (
      isTargetSuperAdmin &&
      (action === "deactivate" ||
        action === "revoke_admin" ||
        action === "set_permissions")
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Super Admin accounts cannot be deactivated or have permissions modified.",
        },
        { status: 400 }
      )
    }

    if (
      !isCallerSuperAdmin &&
      targetUser.role === "admin" &&
      action === "deactivate"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Only Super Admins can deactivate another Admin account.",
        },
        { status: 403 }
      )
    }

    let updateDoc: Record<string, any> = {}
    if (action === "deactivate") {
      updateDoc = { isDeleted: true, deletedAt: new Date() }
    } else if (action === "reactivate") {
      updateDoc = { isDeleted: false, deletedAt: null }
    } else if (action === "make_admin") {
      if (targetUser.isDeleted) {
        return NextResponse.json(
          {
            success: false,
            message: "Reactivate this user before granting admin access.",
          },
          { status: 400 }
        )
      }
      const perms = sanitizeAdminPermissions(body?.permissions)
      updateDoc = {
        role: "admin",
        adminPermissions: perms.length > 0 ? perms : [...ALL_ADMIN_PERMISSIONS],
      }
    } else if (action === "revoke_admin") {
      updateDoc = { role: "user", adminPermissions: [] }
    } else if (action === "set_permissions") {
      if (targetUser.isDeleted) {
        return NextResponse.json(
          {
            success: false,
            message: "Reactivate this user before assigning permissions.",
          },
          { status: 400 }
        )
      }
      const perms = sanitizeAdminPermissions(body?.permissions)
      updateDoc =
        perms.length > 0
          ? { role: "admin", adminPermissions: perms }
          : { role: "user", adminPermissions: [] }
    }

    const updated = (await User.findByIdAndUpdate(
      userId,
      { $set: updateDoc },
      { new: true }
    )
      .select("isDeleted deletedAt role email adminPermissions")
      .lean()) as any

    if (!updated) {
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 }
      )
    }

    const updatedIsSuperAdmin = isAdminEmail(updated.email)
    const updatedPermissions = updatedIsSuperAdmin
      ? [...ALL_ADMIN_PERMISSIONS]
      : sanitizeAdminPermissions(updated.adminPermissions)

    await logAdminAction(admin, {
      action,
      section: "users",
      target: updated.email,
      details:
        action === "set_permissions" || action === "make_admin"
          ? `Permissions: ${updatedPermissions.join(", ") || "none"}`
          : action === "revoke_admin"
            ? "Reverted to regular user"
            : "",
    })

    return NextResponse.json({
      success: true,
      user: {
        _id: userId,
        isDeleted: Boolean(updated.isDeleted),
        deletedAt: updated.deletedAt
          ? new Date(updated.deletedAt).toISOString()
          : null,
        isSuperAdmin: updatedIsSuperAdmin,
        isAdmin: updatedIsSuperAdmin || updated.role === "admin",
        adminPermissions: updatedPermissions,
      },
    })
  } catch (error) {
    console.error("PATCH /api/admin/users error:", error)
    return NextResponse.json(
      { success: false, message: "Failed to update user" },
      { status: 500 }
    )
  }
}
