import { NextRequest, NextResponse } from "next/server"
import dbConnect from "@/lib/dbConnect"
import Profile from "@/models/profile"
import { getSessionUser } from "@/lib/auth"
import { logAccountActivity } from "@/lib/activity"

export interface BookmarkItem {
  kind: "subject" | "qp"
  title: string
  code?: string
  href: string
  savedAt?: string
}

export async function GET() {
  try {
    const session = await getSessionUser()
    if (!session) {
      return NextResponse.json({ authenticated: false, bookmarks: [] })
    }

    await dbConnect()
    const profile = await Profile.findOne({ userId: session.userId })
      .select("bookmarks")
      .lean()

    return NextResponse.json({
      authenticated: true,
      bookmarks: (profile as any)?.bookmarks || [],
    })
  } catch (error) {
    console.error("GET /api/bookmarks error:", error)
    return NextResponse.json(
      { authenticated: false, bookmarks: [] },
      { status: 500 }
    )
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionUser()
    if (!session) {
      return NextResponse.json(
        { success: false, message: "Not authenticated" },
        { status: 401 }
      )
    }

    const body = (await req.json()) as BookmarkItem
    const rawHref = typeof body?.href === "string" ? body.href.trim() : ""
    const isSafeRelative =
      rawHref.startsWith("/") &&
      !rawHref.startsWith("//") &&
      !rawHref.startsWith("/\\")
    let isSafeHttp = false
    if (!isSafeRelative && rawHref) {
      try {
        const parsed = new URL(rawHref)
        isSafeHttp = parsed.protocol === "http:" || parsed.protocol === "https:"
      } catch {
        isSafeHttp = false
      }
    }

    const rawTitle = typeof body?.title === "string" ? body.title.trim() : ""

    if (
      !rawHref ||
      (!isSafeRelative && !isSafeHttp) ||
      !rawTitle ||
      (body.kind !== "subject" && body.kind !== "qp")
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid bookmark payload" },
        { status: 400 }
      )
    }

    await dbConnect()
    const profile = await Profile.findOneAndUpdate(
      { userId: session.userId },
      { $setOnInsert: { userId: session.userId } },
      { new: true, upsert: true }
    )

    const existingIndex = (profile.bookmarks || []).findIndex(
      (b: BookmarkItem) => b.href === rawHref
    )

    let saved = false
    if (existingIndex >= 0) {
      profile.bookmarks.splice(existingIndex, 1)
      saved = false
    } else {
      profile.bookmarks.unshift({
        kind: body.kind,
        title: rawTitle,
        code: typeof body.code === "string" ? body.code.trim() : "",
        href: rawHref,
        savedAt: new Date(),
      })
      // Cap bookmarks at 50 per user
      if (profile.bookmarks.length > 50) {
        profile.bookmarks = profile.bookmarks.slice(0, 50)
      }
      saved = true
    }

    await profile.save()

    await logAccountActivity({
      userId: session.userId,
      email: session.email,
      action: saved ? "bookmark_add" : "bookmark_remove",
      title: saved
        ? `Saved ${body.code ? `${body.code} · ` : ""}${rawTitle}`
        : `Removed ${body.code ? `${body.code} · ` : ""}${rawTitle}`,
      detail: body.kind === "subject" ? "Subject bookmark" : "Question paper bookmark",
      href: rawHref,
    })

    return NextResponse.json({
      success: true,
      saved,
      bookmarks: profile.bookmarks,
    })
  } catch (error) {
    console.error("POST /api/bookmarks error:", error)
    return NextResponse.json(
      { success: false, message: "Failed to update bookmark" },
      { status: 500 }
    )
  }
}
