import mongoose from "mongoose"
import { revalidatePath, revalidateTag } from "next/cache"
import { NextRequest, NextResponse } from "next/server"
import dbConnect from "@/lib/dbConnect"
import DocumentModel from "@/models/document"
import Subject from "@/models/subject"
import { getAdminSession } from "@/lib/auth"
import { logAdminAction } from "@/lib/adminAudit"
import { clearDocumentSearchCache } from "@/lib/documents"

const VALID_TYPES = ["question_paper", "notes", "syllabus", "reference"] as const
type DocType = (typeof VALID_TYPES)[number]

function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "")
    .replace(/--+/g, "-")
    .replace(/^-+/, "")
    .replace(/-+$/, "")
}

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value)
    return parsed.protocol === "http:" || parsed.protocol === "https:"
  } catch {
    return false
  }
}

function formatTodayDDMMYYYY(): string {
  const now = new Date()
  const dd = String(now.getDate()).padStart(2, "0")
  const mm = String(now.getMonth() + 1).padStart(2, "0")
  const yyyy = now.getFullYear()
  return `${dd}-${mm}-${yyyy}`
}

export async function GET(req: NextRequest) {
  try {
    const admin = await getAdminSession("documents")
    if (!admin) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 })
    }

    await dbConnect()
    const typeParam = req.nextUrl.searchParams.get("type")?.trim()
    const filter: Record<string, any> = {}
    if (typeParam && VALID_TYPES.includes(typeParam as DocType)) {
      filter.type = typeParam
    }

    const docs = await DocumentModel.find(filter)
      .sort({ createdAt: -1 })
      .lean()

    return NextResponse.json({ success: true, documents: docs })
  } catch (error) {
    console.error("GET /api/admin/documents error:", error)
    return NextResponse.json(
      { success: false, message: "Failed to load documents" },
      { status: 500 }
    )
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await getAdminSession("documents")
    if (!admin) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 })
    }

    const body = await req.json()
    const subjectId = String(body?.subjectId || "").trim()
    const rawType = String(body?.type || "question_paper").trim() as DocType
    const type: DocType = VALID_TYPES.includes(rawType) ? rawType : "question_paper"
    const fileUrl = String(body?.file_url || "").trim()
    const pdfFilename =
      String(body?.pdf_filename || "").trim() ||
      fileUrl.split("/").pop()?.split("?")[0] ||
      "document.pdf"
    const examPeriod = String(body?.exam_period || "").trim().toUpperCase()

    if (!subjectId || !mongoose.Types.ObjectId.isValid(subjectId)) {
      return NextResponse.json(
        { success: false, message: "Please select a valid subject." },
        { status: 400 }
      )
    }

    if (!fileUrl || !isValidHttpUrl(fileUrl)) {
      return NextResponse.json(
        { success: false, message: "File URL must start with http:// or https://." },
        { status: 400 }
      )
    }

    await dbConnect()
    const subject = await Subject.findById(subjectId).lean()
    if (!subject) {
      return NextResponse.json(
        { success: false, message: "Selected subject not found." },
        { status: 404 }
      )
    }

    const s = subject as any
    const baseSlug = slugify(
      `${s.name}-${s.code}-${type === "question_paper" ? examPeriod || "qp" : type}`
    )
    const uniqueSlug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`

    const created = await DocumentModel.create({
      subjectId: s._id,
      type,
      slug: uniqueSlug,
      subject_name: String(s.name).toUpperCase(),
      code: String(s.code).toUpperCase(),
      file_url: fileUrl,
      pdf_filename: pdfFilename,
      exam_period: examPeriod,
      regulation: String(s.regulation || "2021"),
      department: String(s.department || "CSE").toUpperCase(),
      semester: String(s.semester || "1"),
      addedDate: formatTodayDDMMYYYY(),
    })

    revalidateTag("subjects", "max")
    revalidateTag("documents", "max")
    clearDocumentSearchCache()
    revalidatePath("/question-papers")
    revalidatePath(`/subject/${s.slug}`)

    return NextResponse.json(
      { success: true, document: created },
      { status: 201 }
    )
  } catch (error: any) {
    console.error("POST /api/admin/documents error:", error)
    return NextResponse.json(
      {
        success: false,
        message: error?.message || "Failed to add document.",
      },
      { status: 500 }
    )
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = await getAdminSession("documents")
    if (!admin) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 })
    }

    const body = await req.json()
    const id = String(body?.id || "").trim()
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid document id." },
        { status: 400 }
      )
    }

    const updates: Record<string, any> = {}
    if (body?.file_url !== undefined) {
      const url = String(body.file_url).trim()
      if (!isValidHttpUrl(url)) {
        return NextResponse.json(
          { success: false, message: "File URL must start with http:// or https://." },
          { status: 400 }
        )
      }
      updates.file_url = url
    }
    if (body?.pdf_filename !== undefined) {
      updates.pdf_filename = String(body.pdf_filename).trim()
    }
    if (body?.exam_period !== undefined) {
      updates.exam_period = String(body.exam_period).trim().toUpperCase()
    }
    if (body?.type !== undefined && VALID_TYPES.includes(body.type)) {
      updates.type = body.type
    }
    if (body?.subject_name !== undefined) {
      const name = String(body.subject_name).trim().toUpperCase()
      if (!name) {
        return NextResponse.json(
          { success: false, message: "Subject name cannot be empty." },
          { status: 400 }
        )
      }
      updates.subject_name = name
    }
    if (body?.code !== undefined) {
      const code = String(body.code).trim().toUpperCase()
      if (!code) {
        return NextResponse.json(
          { success: false, message: "Subject code cannot be empty." },
          { status: 400 }
        )
      }
      updates.code = code
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { success: false, message: "No fields provided to update." },
        { status: 400 }
      )
    }

    await dbConnect()
    const updated = await DocumentModel.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true }
    ).lean()

    if (!updated) {
      return NextResponse.json(
        { success: false, message: "Document not found." },
        { status: 404 }
      )
    }

    revalidateTag("subjects", "max")
    revalidateTag("documents", "max")
    clearDocumentSearchCache()
    revalidatePath("/question-papers")

    await logAdminAction(admin, {
      action: "update",
      section: "documents",
      target: String((updated as any).pdf_filename || (updated as any).code || id),
      details: `${(updated as any).type || ""} · ${(updated as any).code || ""}`,
    })
    return NextResponse.json({ success: true, document: updated })
  } catch (error) {
    console.error("PATCH /api/admin/documents error:", error)
    return NextResponse.json(
      { success: false, message: "Failed to update document." },
      { status: 500 }
    )
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const admin = await getAdminSession("documents")
    if (!admin) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 })
    }

    const id = req.nextUrl.searchParams.get("id")?.trim()
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid document id." },
        { status: 400 }
      )
    }

    await dbConnect()
    const deleted = await DocumentModel.findByIdAndDelete(id).lean()
    if (!deleted) {
      return NextResponse.json(
        { success: false, message: "Document not found." },
        { status: 404 }
      )
    }

    revalidateTag("subjects", "max")
    revalidateTag("documents", "max")
    clearDocumentSearchCache()
    revalidatePath("/question-papers")

    await logAdminAction(admin, {
      action: "delete",
      section: "documents",
      target: String((deleted as any).pdf_filename || (deleted as any).code || id),
    })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("DELETE /api/admin/documents error:", error)
    return NextResponse.json(
      { success: false, message: "Failed to delete document." },
      { status: 500 }
    )
  }
}
