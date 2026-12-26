import mongoose from "mongoose"
import { NextRequest, NextResponse } from "next/server"
import dbConnect from "@/lib/dbConnect"
import Subject from "@/models/subject"
import { getAdminSession } from "@/lib/auth"

const VALID_DEPTS = ["CSE", "ECE", "EEE", "MECH", "CIVIL"] as const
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

function yearFromSemester(sem: string): (typeof VALID_YEARS)[number] {
  const n = parseInt(sem, 10)
  if (n <= 2) return "1st"
  if (n <= 4) return "2nd"
  if (n <= 6) return "3rd"
  return "4th"
}

export async function GET() {
  try {
    const admin = await getAdminSession()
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
    const admin = await getAdminSession()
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
    const description = String(body?.description || "").trim()
    const syllabus_markdown = String(body?.syllabus_markdown || "").trim()
    const pageTitle =
      String(body?.pageTitle || "").trim() ||
      `${name} (${code}) — Syllabus, Notes & Question Papers`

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

    const slug = slugify(String(body?.slug || `${name}-${code}`))
    if (!slug) {
      return NextResponse.json(
        { success: false, message: "Could not generate valid slug." },
        { status: 400 }
      )
    }

    await dbConnect()
    const existing = await Subject.findOne({ slug }).lean()
    if (existing) {
      return NextResponse.json(
        { success: false, message: `A subject with slug "${slug}" already exists.` },
        { status: 409 }
      )
    }

    const keywords = [
      code,
      name,
      `${code} question papers`,
      `${name} notes`,
      `Anna University ${department}`,
      `Regulation ${regulation}`,
    ]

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
      metaTitle: `${name} (${code}) Study Materials — Arivon`,
      metaDescription:
        description ||
        `Download ${name} (${code}) Anna University syllabus, lecture notes, and previous year question papers for Regulation ${regulation}.`,
      keywords,
      tags: [department, `Sem ${semester}`, `Reg ${regulation}`, code],
    })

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
    const admin = await getAdminSession()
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
    if (body?.department !== undefined && VALID_DEPTS.includes(body.department)) {
      updates.department = body.department
    }
    if (body?.semester !== undefined && VALID_SEMS.includes(String(body.semester) as any)) {
      updates.semester = String(body.semester)
      updates.year = yearFromSemester(String(body.semester))
    }
    if (body?.regulation !== undefined) {
      updates.regulation = String(body.regulation).trim()
    }
    if (body?.description !== undefined) {
      updates.description = String(body.description).trim()
    }
    if (body?.syllabus_markdown !== undefined) {
      updates.syllabus_markdown = String(body.syllabus_markdown)
    }
    if (updates.name || updates.code) {
      const nameForTitle = updates.name || body?.currentName || ""
      const codeForTitle = updates.code || body?.currentCode || ""
      if (nameForTitle && codeForTitle) {
        updates.pageTitle = `${nameForTitle} (${codeForTitle}) — Syllabus, Notes & Question Papers`
      }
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
    const admin = await getAdminSession()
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

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("DELETE /api/admin/subjects error:", error)
    return NextResponse.json(
      { success: false, message: "Failed to delete subject." },
      { status: 500 }
    )
  }
}
