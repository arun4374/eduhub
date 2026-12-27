import { NextRequest, NextResponse } from "next/server"
import dbConnect from "@/lib/dbConnect"
import ImportantQuestion from "@/models/ImportantQuestion"

export async function GET(req: NextRequest) {
  try {
    await dbConnect()
    const dept = req.nextUrl.searchParams.get("department")?.trim().toUpperCase()
    const sem = req.nextUrl.searchParams.get("semester")?.trim()
    const reg = req.nextUrl.searchParams.get("regulation")?.trim()

    const filter: Record<string, any> = { isPublished: true }
    if (dept && dept !== "ALL") filter.department = dept
    if (sem && sem !== "ALL") filter.semester = sem
    if (reg && reg !== "ALL") filter.regulation = reg

    const items = await ImportantQuestion.find(filter)
      .select("-syllabusMarkdown")
      .sort({ updatedAt: -1 })
      .limit(200)
      .lean()

    return NextResponse.json(
      { success: true, items },
      {
        headers: {
          "Cache-Control":
            "public, max-age=120, s-maxage=300, stale-while-revalidate=600",
        },
      }
    )
  } catch (error) {
    console.error("GET /api/important-questions error:", error)
    return NextResponse.json(
      { success: false, message: "Failed to load important questions." },
      { status: 500 }
    )
  }
}
