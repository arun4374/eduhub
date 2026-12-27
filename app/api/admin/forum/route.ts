import mongoose from "mongoose"
import { NextRequest, NextResponse } from "next/server"
import dbConnect from "@/lib/dbConnect"
import ForumPost from "@/models/ForumPost"
import { getAdminSession } from "@/lib/auth"
import { logAdminAction } from "@/lib/adminAudit"

export async function GET() {
  try {
    const admin = await getAdminSession("forum")
    if (!admin) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 })
    }

    await dbConnect()
    const posts = await ForumPost.find({})
      .sort({ isPinned: -1, createdAt: -1 })
      .limit(100)
      .lean()

    return NextResponse.json({ success: true, posts })
  } catch (error) {
    console.error("GET /api/admin/forum error:", error)
    return NextResponse.json(
      { success: false, message: "Failed to load forum posts" },
      { status: 500 }
    )
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = await getAdminSession("forum")
    if (!admin) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 })
    }

    const body = await req.json()
    const id = String(body?.id || "").trim()
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, message: "Invalid post id" }, { status: 400 })
    }

    const updates: Record<string, any> = {}
    if (body?.isPinned !== undefined) updates.isPinned = Boolean(body.isPinned)
    if (body?.isLocked !== undefined) updates.isLocked = Boolean(body.isLocked)
    if (body?.isSolved !== undefined) updates.isSolved = Boolean(body.isSolved)

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ success: false, message: "No fields provided to update" }, { status: 400 })
    }

    await dbConnect()
    const updated = await ForumPost.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true }
    ).lean()

    if (!updated) {
      return NextResponse.json({ success: false, message: "Post not found" }, { status: 404 })
    }

    await logAdminAction(admin, {
      action: "update",
      section: "forum",
      target: String((updated as any).title || id),
    })
    return NextResponse.json({ success: true, post: updated })
  } catch (error) {
    console.error("PATCH /api/admin/forum error:", error)
    return NextResponse.json(
      { success: false, message: "Failed to update forum post" },
      { status: 500 }
    )
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const admin = await getAdminSession("forum")
    if (!admin) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 })
    }

    const id = req.nextUrl.searchParams.get("id")?.trim()
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, message: "Invalid post id" }, { status: 400 })
    }

    await dbConnect()
    const deleted = await ForumPost.findByIdAndDelete(id).lean()
    if (!deleted) {
      return NextResponse.json({ success: false, message: "Post not found" }, { status: 404 })
    }

    await logAdminAction(admin, {
      action: "delete",
      section: "forum",
      target: String((deleted as any).title || id),
    })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("DELETE /api/admin/forum error:", error)
    return NextResponse.json(
      { success: false, message: "Failed to delete forum post" },
      { status: 500 }
    )
  }
}
