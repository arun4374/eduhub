import { NextRequest, NextResponse } from "next/server"
import dbConnect from "@/lib/dbConnect"
import ForumPost from "@/models/ForumPost"
import { getSessionUser, isAdminEmail } from "@/lib/auth"
import { logAccountActivity } from "@/lib/activity"

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params
    await dbConnect()
    const post = await ForumPost.findOneAndUpdate(
      { slug },
      { $inc: { views: 1 } },
      { new: true }
    )
      .select("-authorEmail -replies.authorEmail")
      .lean()

    if (!post) {
      return NextResponse.json(
        { success: false, message: "Discussion not found" },
        { status: 404 }
      )
    }

    return NextResponse.json({ success: true, post })
  } catch (error) {
    console.error("GET /api/forum/[slug] error:", error)
    return NextResponse.json(
      { success: false, message: "Failed to load discussion" },
      { status: 500 }
    )
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const session = await getSessionUser()
    if (!session) {
      return NextResponse.json(
        { success: false, message: "Please sign in with Google first." },
        { status: 401 }
      )
    }

    const { slug } = await context.params
    const body = await req.json()
    const action = String(body?.action || "").trim()

    await dbConnect()
    const post = await ForumPost.findOne({ slug })
    if (!post) {
      return NextResponse.json(
        { success: false, message: "Discussion not found" },
        { status: 404 }
      )
    }

    const isOwner = post.authorId === session.userId
    const isAdmin = isAdminEmail(session.email)

    if (action === "upvote") {
      const hasUpvoted = post.upvotes.includes(session.userId)
      const updated = await ForumPost.findOneAndUpdate(
        { _id: post._id },
        hasUpvoted
          ? { $pull: { upvotes: session.userId } }
          : { $addToSet: { upvotes: session.userId } },
        { new: true }
      )
        .select("upvotes")
        .lean()
      return NextResponse.json({
        success: true,
        upvotes: (updated as any)?.upvotes || [],
      })
    }

    if (action === "toggle_solved") {
      if (!isOwner && !isAdmin) {
        return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 })
      }
      post.isSolved = !post.isSolved
      await post.save()
      return NextResponse.json({ success: true, isSolved: post.isSolved })
    }

    if (action === "reply") {
      if (post.isLocked && !isAdmin) {
        return NextResponse.json(
          { success: false, message: "This thread is locked." },
          { status: 403 }
        )
      }
      const replyBody = String(body?.body || "").trim()
      if (replyBody.length < 2) {
        return NextResponse.json(
          { success: false, message: "Reply cannot be empty." },
          { status: 400 }
        )
      }

      post.replies.push({
        authorId: session.userId,
        authorName: session.name,
        authorEmail: session.email,
        authorPicture: session.picture || "",
        body: replyBody.slice(0, 2000),
        upvotes: [],
        createdAt: new Date(),
      } as any)
      await post.save()

      const added = post.replies[post.replies.length - 1]
      await logAccountActivity({
        userId: session.userId,
        email: session.email,
        action: "forum_reply",
        title: `Replied on: ${post.title}`,
        href: `/forum/${post.slug}`,
      })

      return NextResponse.json({
        success: true,
        reply: {
          _id: String(added._id),
          authorId: added.authorId,
          authorName: added.authorName,
          authorPicture: added.authorPicture || "",
          body: added.body,
          upvotes: added.upvotes || [],
          createdAt: new Date(added.createdAt).toISOString(),
        },
      })
    }

    if (action === "upvote_reply") {
      const replyId = String(body?.replyId || "").trim()
      const reply = post.replies.find((r) => String(r._id) === replyId)
      if (!reply) {
        return NextResponse.json({ success: false, message: "Reply not found" }, { status: 404 })
      }
      const hasUpvoted = reply.upvotes.includes(session.userId)
      const updated = await ForumPost.findOneAndUpdate(
        { _id: post._id, "replies._id": reply._id },
        hasUpvoted
          ? { $pull: { "replies.$.upvotes": session.userId } }
          : { $addToSet: { "replies.$.upvotes": session.userId } },
        { new: true }
      )
        .select("replies")
        .lean()
      const updatedReply = (updated as any)?.replies?.find(
        (r: any) => String(r._id) === replyId
      )
      return NextResponse.json({
        success: true,
        replyId,
        upvotes: updatedReply?.upvotes || [],
      })
    }

    if (action === "delete_reply") {
      const replyId = String(body?.replyId || "").trim()
      const reply = post.replies.find((r) => String(r._id) === replyId)
      if (!reply) {
        return NextResponse.json({ success: false, message: "Reply not found" }, { status: 404 })
      }
      if (reply.authorId !== session.userId && !isAdmin) {
        return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 })
      }
      post.replies = post.replies.filter((r) => String(r._id) !== replyId)
      await post.save()
      return NextResponse.json({ success: true, replyId })
    }

    return NextResponse.json(
      { success: false, message: "Unsupported action" },
      { status: 400 }
    )
  } catch (error) {
    console.error("PATCH /api/forum/[slug] error:", error)
    return NextResponse.json(
      { success: false, message: "Failed to update discussion" },
      { status: 500 }
    )
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const session = await getSessionUser()
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 })
    }

    const { slug } = await context.params
    await dbConnect()
    const post = await ForumPost.findOne({ slug })
    if (!post) {
      return NextResponse.json({ success: false, message: "Not found" }, { status: 404 })
    }

    if (post.authorId !== session.userId && !isAdminEmail(session.email)) {
      return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 })
    }

    await ForumPost.deleteOne({ _id: post._id })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("DELETE /api/forum/[slug] error:", error)
    return NextResponse.json(
      { success: false, message: "Failed to delete discussion" },
      { status: 500 }
    )
  }
}
