import mongoose from "mongoose"
import { revalidatePath } from "next/cache"
import { NextRequest, NextResponse } from "next/server"
import dbConnect from "@/lib/dbConnect"
import ImportantQuestion from "@/models/ImportantQuestion"
import { getAdminSession } from "@/lib/auth"
import { logAdminAction } from "@/lib/adminAudit"

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 110)
}

function normalizeStringArray(val: unknown): string[] {
  if (!Array.isArray(val)) return []
  return val
    .map((item) => String(item || "").trim())
    .filter(Boolean)
}

function normalizeUnits(raw: unknown) {
  if (!Array.isArray(raw)) return []
  return raw
    .map((u: any, idx: number) => ({
      unitNumber: Number(u?.unitNumber) || idx + 1,
      unitTitle: String(u?.unitTitle || "").trim(),
      partA: normalizeStringArray(u?.partA),
      partB: normalizeStringArray(u?.partB),
      rareTopics: normalizeStringArray(u?.rareTopics),
    }))
    .filter(
      (u) =>
        u.unitTitle ||
        u.partA.length > 0 ||
        u.partB.length > 0 ||
        u.rareTopics.length > 0
    )
}

export async function GET() {
  try {
    const admin = await getAdminSession("important_questions")
    if (!admin) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 })
    }
    await dbConnect()
    const items = await ImportantQuestion.find({})
      .sort({ updatedAt: -1 })
      .limit(200)
      .lean()
    return NextResponse.json({ success: true, items })
  } catch (error) {
    console.error("GET /api/admin/important-questions error:", error)
    return NextResponse.json(
      { success: false, message: "Failed to load important questions." },
      { status: 500 }
    )
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await getAdminSession("important_questions")
    if (!admin) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 })
    }

    const body = await req.json()
    const subjectCode = String(body?.subjectCode || "").trim().toUpperCase()
    const subjectName = String(body?.subjectName || "").trim()
    const department = String(body?.department || "CSE").trim().toUpperCase()
    const regulation = String(body?.regulation || "2021").trim()
    const semester = String(body?.semester || "").trim()

    if (!subjectCode || !subjectName) {
      return NextResponse.json(
        { success: false, message: "Subject code and name are required." },
        { status: 400 }
      )
    }

    const title =
      String(body?.title || "").trim() ||
      `${subjectCode} ${subjectName} Important Questions`

    const rawSlug =
      String(body?.slug || "").trim() ||
      `${subjectCode}-${subjectName}-r${regulation}-important-questions`
    const slug = slugify(rawSlug)

    await dbConnect()
    const exists = await ImportantQuestion.findOne({ slug }).select("_id").lean()
    if (exists) {
      return NextResponse.json(
        {
          success: false,
          message: `A page with slug "${slug}" already exists. Edit the existing one or change the slug.`,
        },
        { status: 409 }
      )
    }

    const units = normalizeUnits(body?.units)
    const partC = normalizeStringArray(body?.partC)
    const tags = normalizeStringArray(body?.tags)
    const defaultTags = Array.from(
      new Set(
        [
          ...tags,
          department,
          semester ? `Sem ${semester}` : "",
          regulation ? `Regulation ${regulation}` : "",
          subjectCode,
        ].filter(Boolean)
      )
    )

    const created = await ImportantQuestion.create({
      title,
      slug,
      subjectCode,
      subjectName,
      department,
      semester,
      regulation,
      examSession: String(body?.examSession || "").trim(),
      authorName: String(body?.authorName || "Arivon Team").trim(),
      description:
        String(body?.description || "").trim() ||
        `Unit-wise important questions (Part A 2-mark, Part B 13/16-mark, and Part C) for ${subjectName} (${subjectCode}) under Anna University Regulation ${regulation}.`,
      units,
      partC,
      syllabusMarkdown: String(body?.syllabusMarkdown || ""),
      tags: defaultTags,
      views: Math.floor(Math.random() * 600) + 180,
      isPublished: body?.isPublished !== false,
    })

    revalidatePath("/important-questions")
    revalidatePath(`/important-questions/${created.slug}`)
    await logAdminAction(admin, {
      action: "create",
      section: "important_questions",
      target: `${subjectCode} (${slug})`,
      details: `${department} · R${regulation} · ${units.length} units`,
    })

    return NextResponse.json({ success: true, item: created }, { status: 201 })
  } catch (error) {
    console.error("POST /api/admin/important-questions error:", error)
    return NextResponse.json(
      { success: false, message: "Failed to create important questions page." },
      { status: 500 }
    )
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = await getAdminSession("important_questions")
    if (!admin) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 })
    }

    const body = await req.json()
    const id = String(body?.id || "").trim()
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, message: "Invalid id." }, { status: 400 })
    }

    const updates: Record<string, any> = {}
    if (body?.title !== undefined) updates.title = String(body.title).trim()
    if (body?.subjectCode !== undefined)
      updates.subjectCode = String(body.subjectCode).trim().toUpperCase()
    if (body?.subjectName !== undefined)
      updates.subjectName = String(body.subjectName).trim()
    if (body?.department !== undefined)
      updates.department = String(body.department).trim().toUpperCase()
    if (body?.semester !== undefined)
      updates.semester = String(body.semester).trim()
    if (body?.regulation !== undefined)
      updates.regulation = String(body.regulation).trim()
    if (body?.examSession !== undefined)
      updates.examSession = String(body.examSession).trim()
    if (body?.authorName !== undefined)
      updates.authorName = String(body.authorName).trim()
    if (body?.description !== undefined)
      updates.description = String(body.description).trim()
    if (body?.syllabusMarkdown !== undefined)
      updates.syllabusMarkdown = String(body.syllabusMarkdown)
    if (body?.units !== undefined) updates.units = normalizeUnits(body.units)
    if (body?.partC !== undefined) updates.partC = normalizeStringArray(body.partC)
    if (body?.tags !== undefined) updates.tags = normalizeStringArray(body.tags)
    if (body?.isPublished !== undefined)
      updates.isPublished = Boolean(body.isPublished)

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { success: false, message: "No updates provided." },
        { status: 400 }
      )
    }

    await dbConnect()
    const updated = (await ImportantQuestion.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true }
    ).lean()) as any

    if (!updated) {
      return NextResponse.json({ success: false, message: "Not found." }, { status: 404 })
    }

    revalidatePath("/important-questions")
    revalidatePath(`/important-questions/${updated.slug}`)
    await logAdminAction(admin, {
      action: "update",
      section: "important_questions",
      target: String(updated.subjectCode || updated.slug),
    })

    return NextResponse.json({ success: true, item: updated })
  } catch (error) {
    console.error("PATCH /api/admin/important-questions error:", error)
    return NextResponse.json(
      { success: false, message: "Failed to update important questions." },
      { status: 500 }
    )
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const admin = await getAdminSession("important_questions")
    if (!admin) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 })
    }

    const id = req.nextUrl.searchParams.get("id")?.trim()
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, message: "Invalid id." }, { status: 400 })
    }

    await dbConnect()
    const deleted = (await ImportantQuestion.findByIdAndDelete(id).lean()) as any
    if (!deleted) {
      return NextResponse.json({ success: false, message: "Not found." }, { status: 404 })
    }

    revalidatePath("/important-questions")
    revalidatePath(`/important-questions/${deleted.slug}`)
    await logAdminAction(admin, {
      action: "delete",
      section: "important_questions",
      target: String(deleted.subjectCode || deleted.slug),
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("DELETE /api/admin/important-questions error:", error)
    return NextResponse.json(
      { success: false, message: "Failed to delete important questions." },
      { status: 500 }
    )
  }
}
