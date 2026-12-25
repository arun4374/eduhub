import type { Metadata } from "next"
import { MessageSquare } from "lucide-react"
import dbConnect from "@/lib/dbConnect"
import ForumPost from "@/models/ForumPost"
import { getSessionUser } from "@/lib/auth"
import { ForumFeedClient, type ForumListItem } from "@/components/forum/ForumFeedClient"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Student Forum & Q&A | Arivon",
  description:
    "Ask Anna University exam doubts, subject questions, result queries, and placement advice with fellow engineering students.",
}

export default async function ForumPage() {
  const session = await getSessionUser()
  let initialPosts: ForumListItem[] = []

  try {
    await dbConnect()
    const raw = await ForumPost.find({})
      .sort({ isPinned: -1, createdAt: -1 })
      .limit(100)
      .lean()

    initialPosts = (raw as any[]).map((p) => ({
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
  } catch (error) {
    console.error("ForumPage DB fetch error:", error)
  }

  return (
    <main className="relative min-h-screen bg-white dark:bg-[#0F0F0F] overflow-hidden">
      <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-72 w-[48rem] rounded-full bg-gradient-to-tr from-indigo-500/12 via-violet-500/10 to-sky-500/8 blur-3xl" />

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16 sm:pt-32 space-y-8">
        <div className="space-y-2.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-500/30">
            <MessageSquare className="h-3.5 w-3.5" />
            <span>Community Q&amp;A</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-gray-50 tracking-tight">
            Student Forum
          </h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">
            Ask doubts about exams, results, subjects, and placements. Sign in with Google to post or reply.
          </p>
        </div>

        <ForumFeedClient
          initialPosts={initialPosts}
          isAuthenticated={Boolean(session)}
        />
      </div>
    </main>
  )
}
