import { NextRequest, NextResponse } from "next/server"
import { getSessionUser } from "@/lib/auth"
import dbConnect from "@/lib/dbConnect"
import Profile from "@/models/profile"

export interface RecentSubjectItem {
  slug: string
  code: string
  name: string
  department?: string
  semester?: number | null
  viewedAt?: string
}

export async function GET() {
  try {
    const session = await getSessionUser()
    if (!session) {
      return NextResponse.json(
        { authenticated: false, recentSubjects: [] },
        { headers: { "Cache-Control": "no-store" } }
      )
    }

    await dbConnect()
    const profile = await Profile.findOne({ userId: session.userId })
      .select("recentSubjects")
      .lean()

    return NextResponse.json(
      {
        authenticated: true,
        recentSubjects: (profile as any)?.recentSubjects || [],
      },
      { headers: { "Cache-Control": "no-store" } }
    )
  } catch (error) {
    console.error("GET /api/recent-subjects error:", error)
    return NextResponse.json(
      { authenticated: false, recentSubjects: [] },
      { status: 500 }
    )
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionUser()
    if (!session) {
      return NextResponse.json({ authenticated: false, skipped: true })
    }

    const body = (await req.json()) as RecentSubjectItem
    const slug = String(body?.slug || "").trim()
    const code = String(body?.code || "").trim()
    const name = String(body?.name || "").trim()

    if (!slug || !code || !name) {
      return NextResponse.json(
        { success: false, message: "Invalid subject payload" },
        { status: 400 }
      )
    }

    await dbConnect()
    const profile = await Profile.findOneAndUpdate(
      { userId: session.userId },
      { $setOnInsert: { userId: session.userId } },
      { new: true, upsert: true }
    )

    const existing = Array.isArray(profile.recentSubjects)
      ? profile.recentSubjects.filter((s: RecentSubjectItem) => s.slug !== slug)
      : []

    existing.unshift({
      slug,
      code,
      name,
      department: String(body?.department || "").trim(),
      semester: typeof body?.semester === "number" ? body.semester : null,
      viewedAt: new Date(),
    })

    profile.recentSubjects = existing.slice(0, 6)
    await profile.save()

    return NextResponse.json({
      success: true,
      recentSubjects: profile.recentSubjects,
    })
  } catch (error) {
    console.error("POST /api/recent-subjects error:", error)
    return NextResponse.json(
      { success: false, message: "Failed to record subject visit" },
      { status: 500 }
    )
  }
}
