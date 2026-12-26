import { NextRequest, NextResponse } from "next/server"
import dbConnect from "@/lib/dbConnect"
import Video from "@/models/Video"

export async function GET(req: NextRequest) {
  try {
    await dbConnect()
    const { searchParams } = req.nextUrl
    const department = searchParams.get("department")?.trim().toUpperCase()
    const subjectCode = searchParams.get("subjectCode")?.trim().toUpperCase()

    const filter: Record<string, any> = {}
    if (department && department !== "ALL") {
      filter.department = department
    }
    if (subjectCode) {
      filter.subjectCode = subjectCode
    }

    const videos = await Video.find(filter)
      .sort({ createdAt: -1 })
      .limit(200)
      .lean()

    return NextResponse.json(
      { success: true, videos },
      {
        headers: {
          "Cache-Control":
            "public, max-age=120, s-maxage=300, stale-while-revalidate=600",
        },
      }
    )
  } catch (error) {
    console.error("GET /api/videos error:", error)
    return NextResponse.json(
      { success: false, message: "Failed to load videos" },
      { status: 500 }
    )
  }
}
