import { NextRequest, NextResponse } from "next/server"
import dbConnect from "@/lib/dbConnect"
import Update from "@/models/updates"

const ALLOWED_TYPES = new Set(["news", "results", "notes", "exams", "marks"])

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const limitParam = parseInt(searchParams.get("limit") || "20", 10)
    const limit = Math.min(50, Math.max(1, Number.isFinite(limitParam) ? limitParam : 20))
    const typeParam = searchParams.get("type")?.toLowerCase().trim()

    await dbConnect()

    const filter: Record<string, string> = {}
    if (typeParam && ALLOWED_TYPES.has(typeParam)) {
      filter.type = typeParam
    }

    const updates = await Update.find(filter)
      .sort({ isImportant: -1, createdAt: -1 })
      .limit(limit)
      .lean()

    return NextResponse.json(
      { success: true, data: updates },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
        },
      }
    )
  } catch (error) {
    console.error("GET /api/updates Error:", error)
    return NextResponse.json(
      { success: false, error: "An internal server error occurred" },
      { status: 500 }
    )
  }
}
