import { NextRequest, NextResponse } from "next/server"
import dbConnect from "@/lib/dbConnect"
import ForumPost, {
  FORUM_CATEGORIES,
  type ForumCategory,
} from "@/models/ForumPost"
import { getSessionUser } from "@/lib/auth"
import { logAccountActivity } from "@/lib/activity"

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 64)
}

export async function GET(req: NextRequest) {
  try {
    await dbConnect()
    const { searchParams } = req.nextUrl
    const category = searchParams.get("category")?.toLowerCase().trim()
    const department = searchParams.get("department")?.toUpperCase().trim()
    const q = searchParams.get("q")?.trim()
    const sort = searchParams.get("sort") || "latest"

    const filter: Record<string, any> = {}
    if (
      category &&
      category !== "all" &&
      FORUM_CATEGORIES.includes(category as ForumCategory)
    ) {
      filter.category = category
    }
    if (department && department !== "ALL") {
      filter.department = department
    }
    if (sort === "unsolved") {
      filter.isSolved = false
    }
    if (q) {
      const safe = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
      filter.$or = [
        { title: { $regex: safe, $options: "i" } },
        { body: { $regex: safe, $options: "i" } },
        { subjectCode: { $regex: safe, $options: "i" } },
      ]
    }

    const postsRaw = await ForumPost.find(filter)
      .sort({ isPinned: -1, createdAt: -1 })
      .limit(100)
      .lean()

    let posts = (postsRaw as any[]).map((p) => ({
      _id: String(p._id),
      title: p.title,
      slug: p.slug,
      body: p.body,
      category: p.category,
      department: p.department || "",
      subjectCode: p.subjectCode || "",
      authorName: p.authorName,
      authorPicture: p.authorPicture || "",
      upvoteCount: Array.isArray(p.upvotes) ? p.upvotes.length : 0,
      replyCount: Array.isArray(p.replies) ? p.replies.length : 0,
      isSolved: Boolean(p.isSolved),
      isPinned: Boolean(p.isPinned),
      isLocked: Boolean(p.isLocked),
      views: p.views || 0,
      createdAt: p.createdAt ? new Date(p.createdAt).toISOString() : "",
    }))

    if (sort === "popular") {
      posts = posts.sort((a, b) => {
        if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1
        return b.upvoteCount + b.replyCount - (a.upvoteCount + a.replyCount)
      })
    }

    return NextResponse.json(
      { success: true, posts },
      { headers: { "Cache-Control": "no-store" } }
    )
  } catch (error) {
    console.error("GET /api/forum error:", error)
    return NextResponse.json(
      { success: false, message: "Failed to load discussions" },
      { status: 500 }
    )
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionUser()
    if (!session) {
      return NextResponse.json(
        { success: false, message: "Please sign in with Google to ask a question." },
        { status: 401 }
      )
    }

    const body = await req.json()
    const title = String(body?.title || "").trim()
    const content = String(body?.body || "").trim()
    const rawCat = String(body?.category || "general").toLowerCase().trim()
    const category: ForumCategory = FORUM_CATEGORIES.includes(rawCat as ForumCategory)
      ? (rawCat as ForumCategory)
      : "general"
    const department = String(body?.department || "").trim().toUpperCase()
    const subjectCode = String(body?.subjectCode || "").trim().toUpperCase().slice(0, 12)

    if (title.length < 5) {
      return NextResponse.json(
        { success: false, message: "Title must be at least 5 characters." },
        { status: 400 }
      )
    }
    if (content.length < 10) {
      return NextResponse.json(
        { success: false, message: "Please add more details (at least 10 characters)." },
        { status: 400 }
      )
    }

    await dbConnect()
    const base = slugify(title) || "discussion"
    const slug = `${base}-${Date.now().toString(36).slice(-5)}`

    const created = await ForumPost.create({
      title: title.slice(0, 160),
      slug,
      body: content.slice(0, 4000),
      category,
      department,
      subjectCode,
      authorId: session.userId,
      authorName: session.name,
      authorEmail: session.email,
      authorPicture: session.picture || "",
      upvotes: [session.userId],
    })

    await logAccountActivity({
      userId: session.userId,
      email: session.email,
      action: "forum_post",
      title: `Posted question: ${created.title}`,
      detail: `Category: ${category}${subjectCode ? ` · ${subjectCode}` : ""}`,
      href: `/forum/${created.slug}`,
    })

    return NextResponse.json(
      {
        success: true,
        post: {
          _id: String(created._id),
          title: created.title,
          slug: created.slug,
          body: created.body,
          category: created.category,
          department: created.department || "",
          subjectCode: created.subjectCode || "",
          authorName: created.authorName,
          authorPicture: created.authorPicture || "",
          upvoteCount: created.upvotes.length,
          replyCount: 0,
          isSolved: false,
          isPinned: false,
          isLocked: false,
          views: 0,
          createdAt: created.createdAt.toISOString(),
        },
      },
      { status: 201 }
    )
  } catch (error) {
    console.error("POST /api/forum error:", error)
    return NextResponse.json(
      { success: false, message: "Failed to publish question." },
      { status: 500 }
    )
  }
}
