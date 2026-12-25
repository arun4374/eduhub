import type { Metadata } from "next"
import { notFound } from "next/navigation"
import dbConnect from "@/lib/dbConnect"
import ForumPost from "@/models/ForumPost"
import { getSessionUser, isAdminEmail } from "@/lib/auth"
import {
  ForumThreadClient,
  type ForumThreadData,
} from "@/components/forum/ForumThreadClient"

export const dynamic = "force-dynamic"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  try {
    await dbConnect()
    const post = await ForumPost.findOne({ slug }).select("title body").lean()
    if (!post) return { title: "Discussion Not Found | Arivon" }
    return {
      title: `${(post as any).title} | Arivon Forum`,
      description: String((post as any).body || "").slice(0, 155),
    }
  } catch {
    return { title: "Student Forum | Arivon" }
  }
}

export default async function ForumThreadPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const session = await getSessionUser()

  await dbConnect()
  const raw = await ForumPost.findOneAndUpdate(
    { slug },
    { $inc: { views: 1 } },
    { new: true }
  ).lean()

  if (!raw) {
    notFound()
  }

  const p = raw as any
  const initialPost: ForumThreadData = {
    _id: String(p._id),
    title: p.title,
    slug: p.slug,
    body: p.body,
    category: p.category,
    department: p.department || "",
    subjectCode: p.subjectCode || "",
    authorId: String(p.authorId),
    authorName: p.authorName,
    authorPicture: p.authorPicture || "",
    upvotes: Array.isArray(p.upvotes) ? p.upvotes.map(String) : [],
    replies: Array.isArray(p.replies)
      ? p.replies.map((r: any) => ({
          _id: String(r._id),
          authorId: String(r.authorId),
          authorName: r.authorName,
          authorPicture: r.authorPicture || "",
          body: r.body,
          upvotes: Array.isArray(r.upvotes) ? r.upvotes.map(String) : [],
          createdAt: r.createdAt ? new Date(r.createdAt).toISOString() : "",
        }))
      : [],
    isSolved: Boolean(p.isSolved),
    isPinned: Boolean(p.isPinned),
    isLocked: Boolean(p.isLocked),
    views: p.views || 0,
    createdAt: p.createdAt ? new Date(p.createdAt).toISOString() : "",
  }

  return (
    <main className="min-h-screen bg-white dark:bg-[#0F0F0F] px-4 sm:px-6 lg:px-8 pt-28 pb-16 sm:pt-32">
      <div className="max-w-4xl mx-auto">
        <ForumThreadClient
          initialPost={initialPost}
          currentUserId={session?.userId || null}
          isAdmin={Boolean(session && isAdminEmail(session.email))}
        />
      </div>
    </main>
  )
}
