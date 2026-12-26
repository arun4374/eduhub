import { NextRequest, NextResponse } from "next/server"
import dbConnect from "@/lib/dbConnect"
import Update from "@/models/updates"

function normalizeType(rawType?: string): string {
  const t = (rawType || "news").toLowerCase().trim()
  if (t === "result") return "results"
  if (t === "exam" || t === "arrear") return "exams"
  if (t === "note") return "notes"
  if (t === "mark") return "marks"
  return t
}

function normalizeUpdateDoc(doc: any) {
  const text = doc.content || doc.message || doc.description || ""
  const summary = doc.description || doc.message || doc.content || ""
  const effectiveDate = doc.timestamp || doc.createdAt || new Date().toISOString()

  return {
    _id: String(doc._id),
    title: doc.title || "Announcement",
    description: summary,
    content: text,
    type: normalizeType(doc.type),
    imageUrl: doc.imageUrl || "",
    link: doc.link || "",
    isImportant: Boolean(doc.isImportant),
    rawTimestamp: doc.rawTimestamp || "",
    timestamp: doc.timestamp || "",
    createdAt: effectiveDate,
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const limitParam = parseInt(searchParams.get("limit") || "20", 10)
    const limit = Math.min(
      50,
      Math.max(1, Number.isFinite(limitParam) ? limitParam : 20)
    )
    const typeParam = searchParams.get("type")?.toLowerCase().trim()

    await dbConnect()

    // Fetch recent docs and normalize both old ({description, content}) and new ({message, timestamp}) schemas
    const rawDocs = await Update.find({})
      .sort({ createdAt: -1 })
      .limit(100)
      .lean()

    let normalized = rawDocs.map(normalizeUpdateDoc).sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )

    if (typeParam && typeParam !== "all") {
      const target = normalizeType(typeParam)
      normalized = normalized.filter((u) => u.type === target)
    }

    return NextResponse.json(
      { success: true, data: normalized.slice(0, limit) },
      {
        headers: {
          "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60",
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
