import mongoose from "mongoose"
import { revalidatePath, revalidateTag } from "next/cache"
import { NextRequest, NextResponse } from "next/server"
import dbConnect from "@/lib/dbConnect"
import Subject from "@/models/subject"
import { getAdminSession } from "@/lib/auth"
import { logAdminAction } from "@/lib/adminAudit"
import {
  generateRandomCounts,
  generateSubjectDescription,
  generateTrendingKeywords,
  generateTrendingTags,
  yearFromSemester,
} from "@/lib/subjectSeo"

const VALID_DEPTS = ["CSE", "ECE", "EEE", "MECH", "CIVIL", "IT", "AIDS", "CYBER"] as const
const VALID_YEARS = ["1st", "2nd", "3rd", "4th"] as const
const VALID_SEMS = ["1", "2", "3", "4", "5", "6", "7", "8"] as const

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
}

function normalizeStringList(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return raw.map((item) => String(item).trim()).filter(Boolean)
  }
  if (typeof raw === "string") {
    return raw
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean)
  }
  return []
}

export async function GET() {
  try {
    const admin = await getAdminSession("subjects")
    if (!admin) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 })
    }

    await dbConnect()
    const subjects = await Subject.find({})
      .sort({ department: 1, semester: 1, code: 1 })
      .lean()

    return NextResponse.json({ success: true, subjects })
  } catch (error) {
    console.error("GET /api/admin/subjects error:", error)
    return NextResponse.json(
      { success: false, message: "Failed to load subjects" },
      { status: 500 }
    )
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await getAdminSession("subjects")
    if (!admin) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 })
    }

    const body = await req.json()
    const code = String(body?.code || "").trim().toUpperCase()
    const name = String(body?.name || "").trim()
    const department = String(body?.department || "CSE").trim().toUpperCase()
    const semester = String(body?.semester || "1").trim()
    const year = VALID_YEARS.includes(body?.year)
      ? body.year
      : yearFromSemester(semester)
    const regulation = String(body?.regulation || "2021").trim()

    if (!code || !name) {
      return NextResponse.json(
        { success: false, message: "Subject code and name are required." },
        { status: 400 }
      )
    }
    if (!VALID_DEPTS.includes(department as any)) {
      return NextResponse.json(
        { success: false, message: "Invalid department." },
        { status: 400 }
      )
    }
    if (!VALID_SEMS.includes(semester as any)) {
      return NextResponse.json(
        { success: false, message: "Invalid semester (1–8)." },
        { status: 400 }
      )
    }

    const baseSlug = slugify(String(body?.slug || `${name}-${code}`))
    if (!baseSlug) {
      return NextResponse.json(
        { success: false, message: "Could not generate valid slug." },
        { status: 400 }
      )
    }

    await dbConnect()

    // Prevent genuine duplicate (same code + regulation + department)
    const exactDuplicate = await Subject.findOne({
      code,
      regulation,
      department,
    }).lean()
    if (exactDuplicate) {
      return NextResponse.json(
        {
          success: false,
          message: `${code} for ${department} (Regulation ${regulation}) already exists.`,
        },
        { status: 409 }
      )
    }

    // Keep clean slug when free; otherwise disambiguate with regulation (and department if needed)
    let slug = baseSlug
    if (await Subject.findOne({ slug }).lean()) {
      slug = slugify(`${baseSlug}-r${regulation}`)
    }
    if (await Subject.findOne({ slug }).lean()) {
      slug = slugify(`${baseSlug}-r${regulation}-${department}`)
    }
    if (await Subject.findOne({ slug }).lean()) {
      slug = `${baseSlug}-r${regulation}-${Date.now().toString(36).slice(-4)}`
    }

    const generatedDescription = generateSubjectDescription({
      name,
      code,
      department,
      semester,
      regulation,
    })
    const description =
      String(body?.description || "").trim() || generatedDescription
    const syllabus_markdown = String(body?.syllabus_markdown || "").trim()

    const customKeywords = normalizeStringList(body?.keywords)
    const keywords =
      customKeywords.length > 0
        ? customKeywords
        : generateTrendingKeywords({ name, code, department, semester, regulation })

    const customTags = normalizeStringList(body?.tags)
    const tags =
      customTags.length > 0
        ? customTags
        : generateTrendingTags({ name, code, department, semester, regulation })

    const randomCounts = generateRandomCounts()
    const parsedViews = Number(body?.views)
    const parsedDownloads = Number(body?.downloads)
    const views =
      Number.isFinite(parsedViews) && parsedViews >= 0
        ? Math.round(parsedViews)
        : randomCounts.views
    const downloads =
      Number.isFinite(parsedDownloads) && parsedDownloads >= 0
        ? Math.round(parsedDownloads)
        : randomCounts.downloads

    const pageTitle =
      String(body?.pageTitle || "").trim() ||
      `${name} (${code}) — Syllabus, Notes & Question Papers`

    const created = await Subject.create({
      pageTitle,
      slug,
      code,
      name,
      department,
      year,
      semester,
      regulation,
      description,
      syllabus_markdown,
      metaTitle: `${name} (${code}) Study Materials | Anna University R${regulation} — Arivon`,
      metaDescription: description.slice(0, 160),
      keywords,
      tags,
      views,
      downloads,
    })

    revalidateTag("subjects", "max")
    revalidatePath(`/subject/${slug}`)
    revalidatePath(`/department/${department.toLowerCase()}`)
    revalidatePath("/sitemap")

    return NextResponse.json(
      { success: true, subject: created },
      { status: 201 }
    )
  } catch (error: any) {
    console.error("POST /api/admin/subjects error:", error)
    return NextResponse.json(
      { success: false, message: error?.message || "Failed to add subject." },
      { status: 500 }
    )
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = await getAdminSession("subjects")
    if (!admin) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 })
    }

    const body = await req.json()
    const id = String(body?.id || "").trim()
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid subject id." },
        { status: 400 }
      )
    }

    const updates: Record<string, any> = {}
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
    if (body?.name !== undefined) {
      const name = String(body.name).trim()
      if (!name) {
        return NextResponse.json(
          { success: false, message: "Subject name cannot be empty." },
          { status: 400 }
        )
      }
      updates.name = name
    }
    if (body?.department !== undefined) {
      const normalizedDept = String(body.department).trim().toUpperCase()
      if (VALID_DEPTS.includes(normalizedDept as any)) {
        updates.department = normalizedDept
      }
    }
    if (
      body?.semester !== undefined &&
      VALID_SEMS.includes(String(body.semester) as any)
    ) {
      updates.semester = String(body.semester)
      updates.year = yearFromSemester(String(body.semester))
    }
    if (body?.regulation !== undefined) {
      updates.regulation = String(body.regulation).trim()
    }
    if (body?.description !== undefined) {
      updates.description = String(body.description).trim()
      updates.metaDescription = updates.description.slice(0, 160)
    }
    if (body?.syllabus_markdown !== undefined) {
      updates.syllabus_markdown = String(body.syllabus_markdown)
    }
    if (body?.keywords !== undefined) {
      updates.keywords = normalizeStringList(body.keywords)
    }
    if (body?.tags !== undefined) {
      updates.tags = normalizeStringList(body.tags)
    }
    if (updates.name || updates.code) {
      const nameForTitle = updates.name || body?.currentName || ""
      const codeForTitle = updates.code || body?.currentCode || ""
      if (nameForTitle && codeForTitle) {
        updates.pageTitle = `${nameForTitle} (${codeForTitle}) — Syllabus, Notes & Question Papers`
      }
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { success: false, message: "No fields provided to update." },
        { status: 400 }
      )
    }

    await dbConnect()
    const updated = await Subject.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true }
    ).lean()

    if (!updated) {
      return NextResponse.json(
        { success: false, message: "Subject not found." },
        { status: 404 }
      )
    }

    revalidateTag("subjects", "max")
    revalidatePath(`/subject/${(updated as any).slug}`)
    revalidatePath(`/department/${String((updated as any).department || "").toLowerCase()}`)
    revalidatePath("/sitemap")

    await logAdminAction(admin, {
      action: "update",
      section: "subjects",
      target: String((updated as any).code || id),
      details: String((updated as any).name || ""),
    })
    return NextResponse.json({ success: true, subject: updated })
  } catch (error) {
    console.error("PATCH /api/admin/subjects error:", error)
    return NextResponse.json(
      { success: false, message: "Failed to update subject." },
      { status: 500 }
    )
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const admin = await getAdminSession("subjects")
    if (!admin) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 })
    }

    const id = req.nextUrl.searchParams.get("id")?.trim()
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid subject id." },
        { status: 400 }
      )
    }

    await dbConnect()
    const deleted = await Subject.findByIdAndDelete(id).lean()
    if (!deleted) {
      return NextResponse.json(
        { success: false, message: "Subject not found." },
        { status: 404 }
      )
    }

    revalidateTag("subjects", "max")
    revalidatePath(`/subject/${(deleted as any).slug}`)
    revalidatePath(`/department/${String((deleted as any).department || "").toLowerCase()}`)
    revalidatePath("/sitemap")

    await logAdminAction(admin, {
      action: "delete",
      section: "subjects",
      target: String((deleted as any).code || id),
      details: String((deleted as any).name || ""),
    })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("DELETE /api/admin/subjects error:", error)
    return NextResponse.json(
      { success: false, message: "Failed to delete subject." },
      { status: 500 }
    )
  }
}
