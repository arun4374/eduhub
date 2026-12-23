import mongoose from "mongoose"
import { NextRequest, NextResponse } from "next/server"
import dbConnect from "@/lib/dbConnect"
import Update from "@/models/updates"
import { getAdminSession } from "@/lib/auth"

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
    const admin = await getAdminSession()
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
    const admin = await getAdminSession()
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

    return NextResponse.json(
      { success: true, update: created },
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
    const admin = await getAdminSession()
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

    await dbConnect()
    const updated = await Update.findByIdAndUpdate(
      id,
      { $set: { isImportant: Boolean(body?.isImportant) } },
      { new: true }
    ).lean()

    if (!updated) {
      return NextResponse.json(
        { success: false, message: "Update not found" },
        { status: 404 }
      )
    }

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
    const admin = await getAdminSession()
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

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("DELETE /api/admin/updates error:", error)
    return NextResponse.json(
      { success: false, message: "Failed to delete update" },
      { status: 500 }
    )
  }
}
