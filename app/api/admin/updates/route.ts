import mongoose from "mongoose"
import { NextRequest, NextResponse } from "next/server"
import dbConnect from "@/lib/dbConnect"
import Update from "@/models/updates"
import { getAdminSession } from "@/lib/auth"
import { logAdminAction } from "@/lib/adminAudit"
import { sendMobilePushNotification, type PushResult } from "@/lib/fcm"

const VALID_TYPES = ["news", "results", "notes", "exams", "marks"] as const
type UpdateType = (typeof VALID_TYPES)[number]

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value)
    return parsed.protocol === "http:" || parsed.protocol === "https:"
  } catch {
    return false
  }
}

export async function GET() {
  try {
    const admin = await getAdminSession("updates")
    if (!admin) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 })
    }

    await dbConnect()
    const updates = await Update.find({})
      .sort({ createdAt: -1 })
      .limit(50)
      .lean()

    return NextResponse.json({ success: true, updates })
  } catch (error) {
    console.error("GET /api/admin/updates error:", error)
    return NextResponse.json(
      { success: false, message: "Failed to load updates" },
      { status: 500 }
    )
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await getAdminSession("updates")
    if (!admin) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 })
    }

    const body = await req.json()
    const title = String(body?.title || "").trim()
    const description = String(body?.description || "").trim()
    const content = String(body?.content || description).trim()
    const rawType = String(body?.type || "news").toLowerCase().trim() as UpdateType
    const type: UpdateType = VALID_TYPES.includes(rawType) ? rawType : "news"
    const link = String(body?.link || "").trim()
    const imageUrl = String(body?.imageUrl || "").trim()
    const isImportant = Boolean(body?.isImportant)
    const sendPush = body?.sendPush !== false

    if (!title || !description) {
      return NextResponse.json(
        { success: false, message: "Headline and summary are required." },
        { status: 400 }
      )
    }

    if (link && !isValidHttpUrl(link)) {
      return NextResponse.json(
        { success: false, message: "Circular link must start with http:// or https://." },
        { status: 400 }
      )
    }

    if (imageUrl && !isValidHttpUrl(imageUrl)) {
      return NextResponse.json(
        { success: false, message: "Image URL must start with http:// or https://." },
        { status: 400 }
      )
    }

    await dbConnect()
    const created = await Update.create({
      title: title.slice(0, 140),
      description: description.slice(0, 500),
      content,
      type,
      link,
      imageUrl,
      isImportant,
    })

    let pushResult: PushResult | null = null
    if (sendPush) {
      pushResult = await sendMobilePushNotification({
        title: created.title,
        body: created.description,
        data: {
          type: created.type,
          updateId: String(created._id),
          link: created.link || "",
        },
      })
    }

    return NextResponse.json(
      { success: true, update: created, pushResult },
      { status: 201 }
    )
  } catch (error) {
    console.error("POST /api/admin/updates error:", error)
    return NextResponse.json(
      { success: false, message: "Failed to publish update" },
      { status: 500 }
    )
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = await getAdminSession("updates")
    if (!admin) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 })
    }

    const body = await req.json()
    const id = String(body?.id || "").trim()
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid update id" },
        { status: 400 }
      )
    }

    const updates: Record<string, any> = {}

    if (body?.title !== undefined) {
      const title = String(body.title).trim()
      if (!title) {
        return NextResponse.json(
          { success: false, message: "Headline cannot be empty." },
          { status: 400 }
        )
      }
      updates.title = title.slice(0, 140)
    }

    if (body?.description !== undefined) {
      const description = String(body.description).trim()
      if (!description) {
        return NextResponse.json(
          { success: false, message: "Summary cannot be empty." },
          { status: 400 }
        )
      }
      updates.description = description.slice(0, 500)
    }

    if (body?.content !== undefined) {
      updates.content = String(body.content).trim() || updates.description || ""
    }

    if (body?.type !== undefined) {
      const rawType = String(body.type).toLowerCase().trim() as UpdateType
      if (VALID_TYPES.includes(rawType)) {
        updates.type = rawType
      }
    }

    if (body?.link !== undefined) {
      const link = String(body.link).trim()
      if (link && !isValidHttpUrl(link)) {
        return NextResponse.json(
          { success: false, message: "Circular link must start with http:// or https://." },
          { status: 400 }
        )
      }
      updates.link = link
    }

    if (body?.isImportant !== undefined) {
      updates.isImportant = Boolean(body.isImportant)
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { success: false, message: "No fields provided to update." },
        { status: 400 }
      )
    }

    await dbConnect()
    const updated = await Update.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true }
    ).lean()

    if (!updated) {
      return NextResponse.json(
        { success: false, message: "Update not found" },
        { status: 404 }
      )
    }

    await logAdminAction(admin, {
      action: "update",
      section: "updates",
      target: String((updated as any).title || id),
    })
    return NextResponse.json({ success: true, update: updated })
  } catch (error) {
    console.error("PATCH /api/admin/updates error:", error)
    return NextResponse.json(
      { success: false, message: "Failed to update announcement" },
      { status: 500 }
    )
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const admin = await getAdminSession("updates")
    if (!admin) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 })
    }

    const id = req.nextUrl.searchParams.get("id")?.trim()
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid update id" },
        { status: 400 }
      )
    }

    await dbConnect()
    const deleted = await Update.findByIdAndDelete(id).lean()
    if (!deleted) {
      return NextResponse.json(
        { success: false, message: "Update not found" },
        { status: 404 }
      )
    }

    await logAdminAction(admin, {
      action: "delete",
      section: "updates",
      target: String((deleted as any).title || id),
    })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("DELETE /api/admin/updates error:", error)
    return NextResponse.json(
      { success: false, message: "Failed to delete update" },
      { status: 500 }
    )
  }
}
