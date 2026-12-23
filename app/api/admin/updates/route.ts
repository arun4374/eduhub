import { NextRequest, NextResponse } from "next/server"
import dbConnect from "@/lib/dbConnect"
import Update from "@/models/updates"
import { getAdminSession } from "@/lib/auth"

const VALID_TYPES = ["news", "results", "notes", "exams", "marks"] as const
type UpdateType = (typeof VALID_TYPES)[number]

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
    const isImportant = Boolean(body?.isImportant)

    if (!title || !description) {
      return NextResponse.json(
        { success: false, message: "Title and summary description are required." },
        { status: 400 }
      )
    }

    await dbConnect()
    const created = await Update.create({
      title,
      description,
      content,
      type,
      link,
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
    if (!id) {
      return NextResponse.json(
        { success: false, message: "Update id is required" },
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
    if (!id) {
      return NextResponse.json(
        { success: false, message: "Update id is required" },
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
