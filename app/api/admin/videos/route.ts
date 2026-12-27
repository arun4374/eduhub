import mongoose from "mongoose"
import { revalidatePath } from "next/cache"
import { NextRequest, NextResponse } from "next/server"
import dbConnect from "@/lib/dbConnect"
import Video from "@/models/Video"
import { getAdminSession } from "@/lib/auth"
import { logAdminAction } from "@/lib/adminAudit"
import { parseYouTubeResource } from "@/lib/youtube"

export async function GET() {
  try {
    const admin = await getAdminSession("videos")
    if (!admin) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 })
    }

    await dbConnect()
    const videos = await Video.find({}).sort({ createdAt: -1 }).lean()
    return NextResponse.json({ success: true, videos })
  } catch (error) {
    console.error("GET /api/admin/videos error:", error)
    return NextResponse.json(
      { success: false, message: "Failed to load videos" },
      { status: 500 }
    )
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await getAdminSession("videos")
    if (!admin) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 })
    }

    const body = await req.json()
    const title = String(body?.title || "").trim()
    const topic = String(body?.topic || "").trim()
    const rawUrl = String(body?.youtubeUrl || "").trim()
    const parsed = parseYouTubeResource(rawUrl)

    if (!title || !topic) {
      return NextResponse.json(
        { success: false, message: "Video title and topic are required." },
        { status: 400 }
      )
    }
    if (!parsed) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid YouTube video URL, playlist URL, or 11-character video ID." },
        { status: 400 }
      )
    }

    await dbConnect()
    const created = await Video.create({
      title: title.slice(0, 160),
      topic: topic.slice(0, 120),
      youtubeUrl: parsed.watchUrl,
      videoId: parsed.videoId,
      playlistId: parsed.playlistId,
      isPlaylist: parsed.isPlaylist,
      channelName: String(body?.channelName || "YouTube").trim().slice(0, 80),
      department: String(body?.department || "ALL").trim().toUpperCase(),
      semester: String(body?.semester || "").trim(),
      subjectCode: String(body?.subjectCode || "").trim().toUpperCase(),
      unit: String(body?.unit || "").trim(),
      duration: String(body?.duration || "").trim(),
    })

    revalidatePath("/videos")
    await logAdminAction(admin, {
      action: "create",
      section: "videos",
      target: created.title,
      details: `${created.department}${created.subjectCode ? ` · ${created.subjectCode}` : ""}`,
    })
    return NextResponse.json({ success: true, video: created }, { status: 201 })
  } catch (error) {
    console.error("POST /api/admin/videos error:", error)
    return NextResponse.json(
      { success: false, message: "Failed to add video." },
      { status: 500 }
    )
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = await getAdminSession("videos")
    if (!admin) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 })
    }

    const body = await req.json()
    const id = String(body?.id || "").trim()
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, message: "Invalid video id." }, { status: 400 })
    }

    const updates: Record<string, any> = {}
    if (body?.title !== undefined) {
      const title = String(body.title).trim()
      if (!title) return NextResponse.json({ success: false, message: "Title cannot be empty." }, { status: 400 })
      updates.title = title.slice(0, 160)
    }
    if (body?.topic !== undefined) {
      const topic = String(body.topic).trim()
      if (!topic) return NextResponse.json({ success: false, message: "Topic cannot be empty." }, { status: 400 })
      updates.topic = topic.slice(0, 120)
    }
    if (body?.youtubeUrl !== undefined) {
      const parsed = parseYouTubeResource(String(body.youtubeUrl))
      if (!parsed) {
        return NextResponse.json({ success: false, message: "Invalid YouTube video or playlist URL." }, { status: 400 })
      }
      updates.videoId = parsed.videoId
      updates.playlistId = parsed.playlistId
      updates.isPlaylist = parsed.isPlaylist
      updates.youtubeUrl = parsed.watchUrl
    }
    if (body?.channelName !== undefined) updates.channelName = String(body.channelName).trim()
    if (body?.department !== undefined) updates.department = String(body.department).trim().toUpperCase()
    if (body?.semester !== undefined) updates.semester = String(body.semester).trim()
    if (body?.subjectCode !== undefined) updates.subjectCode = String(body.subjectCode).trim().toUpperCase()
    if (body?.unit !== undefined) updates.unit = String(body.unit).trim()
    if (body?.duration !== undefined) updates.duration = String(body.duration).trim()

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ success: false, message: "No update fields provided." }, { status: 400 })
    }

    await dbConnect()
    const updated = await Video.findByIdAndUpdate(id, { $set: updates }, { new: true }).lean()
    if (!updated) {
      return NextResponse.json({ success: false, message: "Video not found." }, { status: 404 })
    }

    revalidatePath("/videos")
    await logAdminAction(admin, {
      action: "update",
      section: "videos",
      target: String((updated as any).title || id),
    })
    return NextResponse.json({ success: true, video: updated })
  } catch (error) {
    console.error("PATCH /api/admin/videos error:", error)
    return NextResponse.json(
      { success: false, message: "Failed to update video." },
      { status: 500 }
    )
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const admin = await getAdminSession("videos")
    if (!admin) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 })
    }

    const id = req.nextUrl.searchParams.get("id")?.trim()
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, message: "Invalid video id." }, { status: 400 })
    }

    await dbConnect()
    const deleted = await Video.findByIdAndDelete(id).lean()
    if (!deleted) {
      return NextResponse.json({ success: false, message: "Video not found." }, { status: 404 })
    }

    revalidatePath("/videos")
    await logAdminAction(admin, {
      action: "delete",
      section: "videos",
      target: String((deleted as any).title || id),
    })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("DELETE /api/admin/videos error:", error)
    return NextResponse.json(
      { success: false, message: "Failed to delete video." },
      { status: 500 }
    )
  }
}
