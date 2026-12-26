'use client'

import React, { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  ArrowBigUp,
  CheckCircle2,
  Pin,
  Lock,
  Trash2,
  Send,
  MessageSquare,
} from "lucide-react"

export interface ForumReplyItem {
  _id: string
  authorId: string
  authorName: string
  authorPicture?: string
  body: string
  upvotes: string[]
  createdAt: string
}

export interface ForumThreadData {
  _id: string
  title: string
  slug: string
  body: string
  category: string
  department?: string
  subjectCode?: string
  authorId: string
  authorName: string
  authorPicture?: string
  upvotes: string[]
  replies: ForumReplyItem[]
  isSolved: boolean
  isPinned: boolean
  isLocked: boolean
  views: number
  createdAt: string
}

export function ForumThreadClient({
  initialPost,
  currentUserId,
  isAdmin,
}: {
  initialPost: ForumThreadData
  currentUserId: string | null
  isAdmin: boolean
}) {
  const router = useRouter()
  const [post, setPost] = useState<ForumThreadData>(initialPost)
  const [replyText, setReplyText] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [deletingPost, setDeletingPost] = useState(false)

  const isOwner = Boolean(currentUserId && currentUserId === post.authorId)
  const hasUpvoted = Boolean(currentUserId && post.upvotes.includes(currentUserId))

  const requireLogin = () => {
    if (!currentUserId) {
      router.push(`/login?next=/forum/${post.slug}`)
      return false
    }
    return true
  }

  const handleUpvotePost = async () => {
    if (!requireLogin()) return
    setError(null)
    try {
      const res = await fetch(`/api/forum/${post.slug}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "upvote" }),
      })
      const data = await res.json()
      if (res.ok && data?.success) {
        setPost((prev) => ({ ...prev, upvotes: data.upvotes }))
      } else {
        setError(data?.message || "Could not update upvote.")
      }
    } catch {
      setError("Network error. Please try again.")
    }
  }

  const handleToggleSolved = async () => {
    if (!requireLogin()) return
    setError(null)
    try {
      const res = await fetch(`/api/forum/${post.slug}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "toggle_solved" }),
      })
      const data = await res.json()
      if (res.ok && data?.success) {
        setPost((prev) => ({ ...prev, isSolved: data.isSolved }))
      } else {
        setError(data?.message || "Could not update solved status.")
      }
    } catch {
      setError("Network error. Please try again.")
    }
  }

  const handleDeletePost = async () => {
    setDeletingPost(true)
    setError(null)
    try {
      const res = await fetch(`/api/forum/${post.slug}`, { method: "DELETE" })
      if (res.ok) {
        router.push("/forum")
        return
      }
      setError("Could not delete discussion.")
    } catch {
      setError("Network error while deleting discussion.")
    } finally {
      setDeletingPost(false)
    }
  }

  const handleReplySubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!requireLogin()) return
    setError(null)
    if (replyText.trim().length < 2) {
      setError("Please write a reply.")
      return
    }
    setSubmitting(true)
    try {
      const res = await fetch(`/api/forum/${post.slug}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reply", body: replyText.trim() }),
      })
      const data = await res.json()
      if (!res.ok || !data?.success) {
        setError(data?.message || "Failed to post reply.")
        return
      }
      setPost((prev) => ({ ...prev, replies: [...prev.replies, data.reply] }))
      setReplyText("")
    } catch {
      setError("Network error while posting reply.")
    } finally {
      setSubmitting(false)
    }
  }

  const handleUpvoteReply = async (replyId: string) => {
    if (!requireLogin()) return
    setError(null)
    try {
      const res = await fetch(`/api/forum/${post.slug}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "upvote_reply", replyId }),
      })
      const data = await res.json()
      if (res.ok && data?.success) {
        setPost((prev) => ({
          ...prev,
          replies: prev.replies.map((r) =>
            r._id === replyId ? { ...r, upvotes: data.upvotes } : r
          ),
        }))
      } else {
        setError(data?.message || "Could not update reply upvote.")
      }
    } catch {
      setError("Network error. Please try again.")
    }
  }

  const handleDeleteReply = async (replyId: string) => {
    setError(null)
    try {
      const res = await fetch(`/api/forum/${post.slug}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "delete_reply", replyId }),
      })
      if (res.ok) {
        setPost((prev) => ({
          ...prev,
          replies: prev.replies.filter((r) => r._id !== replyId),
        }))
      } else {
        setError("Could not delete reply.")
      }
    } catch {
      setError("Network error while deleting reply.")
    }
  }

  return (
    <div className="space-y-6">
      <Link
        href="/forum"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Forum
      </Link>

      {/* Main Question Card */}
      <article className="p-6 sm:p-8 rounded-3xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] shadow-sm space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          {post.isPinned && (
            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-200/70">
              <Pin className="h-3 w-3" /> Pinned
            </span>
          )}
          {post.isSolved && (
            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200/70">
              <CheckCircle2 className="h-3 w-3" /> Solved
            </span>
          )}
          {post.isLocked && (
            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-gray-300">
              <Lock className="h-3 w-3" /> Locked
            </span>
          )}
          <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300">
            {post.category}
          </span>
          {post.department && (
            <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-gray-300">
              {post.department}
            </span>
          )}
          {post.subjectCode && (
            <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded bg-violet-50 dark:bg-violet-500/15 text-violet-700 dark:text-violet-300">
              {post.subjectCode}
            </span>
          )}
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-gray-50 tracking-tight">
          {post.title}
        </h1>

        <p className="text-sm sm:text-base text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
          {post.body}
        </p>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-gray-100 dark:border-zinc-800/80">
          <div className="flex items-center gap-2.5">
            {post.authorPicture ? (
              <img
                src={post.authorPicture}
                alt={post.authorName}
                className="h-8 w-8 rounded-full object-cover"
              />
            ) : (
              <span className="h-8 w-8 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center">
                {post.authorName.charAt(0).toUpperCase()}
              </span>
            )}
            <div className="text-xs">
              <p className="font-semibold text-gray-900 dark:text-gray-100">
                {post.authorName}
              </p>
              <p className="text-gray-400">
                {new Date(post.createdAt).toLocaleString()} · {post.views} views
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleUpvotePost}
              className={`inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                hasUpvoted
                  ? "bg-indigo-600 text-white border-indigo-600"
                  : "bg-gray-50 dark:bg-zinc-900 text-gray-700 dark:text-gray-200 border-gray-200 dark:border-zinc-700 hover:border-indigo-400"
              }`}
            >
              <ArrowBigUp className="h-4 w-4" />
              Upvote ({post.upvotes.length})
            </button>

            {(isOwner || isAdmin) && (
              <>
                <button
                  type="button"
                  onClick={handleToggleSolved}
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs font-semibold cursor-pointer"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {post.isSolved ? "Unmark Solved" : "Mark Solved"}
                </button>
                <button
                  type="button"
                  disabled={deletingPost}
                  onClick={handleDeletePost}
                  className="inline-flex items-center gap-1 h-9 px-3 rounded-xl bg-red-50 dark:bg-red-500/15 text-red-600 dark:text-red-400 border border-red-200/70 dark:border-red-500/30 text-xs font-semibold cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </>
            )}
          </div>
        </div>
      </article>

      {/* Replies */}
      <section className="space-y-4">
        <h2 className="text-base font-bold text-gray-900 dark:text-gray-50 flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-indigo-500" />
          {post.replies.length} {post.replies.length === 1 ? "Reply" : "Replies"}
        </h2>

        {post.replies.length === 0 ? (
          <p className="p-6 text-center text-xs text-gray-500 rounded-2xl border border-dashed border-gray-200 dark:border-zinc-800">
            No replies yet. Help out by sharing your answer below!
          </p>
        ) : (
          <div className="space-y-3">
            {post.replies.map((r) => {
              const replyUpvoted = Boolean(currentUserId && r.upvotes.includes(currentUserId))
              const canDeleteReply = Boolean(isAdmin || (currentUserId && currentUserId === r.authorId))
              return (
                <div
                  key={r._id}
                  className="p-5 rounded-2xl border border-gray-200/80 dark:border-zinc-800 bg-white dark:bg-[#161618] space-y-3"
                >
                  <p className="text-sm text-gray-800 dark:text-gray-200 whitespace-pre-wrap leading-relaxed">
                    {r.body}
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-gray-100 dark:border-zinc-800/70 text-xs">
                    <span className="text-gray-500 dark:text-gray-400">
                      <strong className="text-gray-800 dark:text-gray-200">{r.authorName}</strong> ·{" "}
                      {new Date(r.createdAt).toLocaleString()}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleUpvoteReply(r._id)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-semibold cursor-pointer ${
                          replyUpvoted
                            ? "bg-indigo-600 text-white border-indigo-600"
                            : "bg-gray-50 dark:bg-zinc-900 border-gray-200 dark:border-zinc-700 text-gray-600 dark:text-gray-300"
                        }`}
                      >
                        <ArrowBigUp className="h-3.5 w-3.5" />
                        {r.upvotes.length}
                      </button>
                      {canDeleteReply && (
                        <button
                          type="button"
                          onClick={() => handleDeleteReply(r._id)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 cursor-pointer"
                          aria-label="Delete reply"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Reply Composer */}
        {post.isLocked && !isAdmin ? (
          <div className="p-4 rounded-2xl bg-gray-100 dark:bg-zinc-900 text-xs text-gray-600 dark:text-gray-400 text-center">
            This discussion has been locked by an administrator.
          </div>
        ) : currentUserId ? (
          <form
            onSubmit={handleReplySubmit}
            className="p-5 rounded-2xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] space-y-3"
          >
            {error && (
              <p className="text-xs font-medium text-red-600 dark:text-red-400">
                {error}
              </p>
            )}
            <textarea
              rows={3}
              maxLength={2000}
              required
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Write a helpful answer..."
              className="w-full p-3.5 rounded-xl text-sm bg-gray-50/80 dark:bg-zinc-900/80 border border-gray-200 dark:border-zinc-800 focus:outline-none focus:border-indigo-500 resize-y"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
                {submitting ? "Posting..." : "Post Reply"}
              </button>
            </div>
          </form>
        ) : (
          <div className="p-5 rounded-2xl border border-gray-200 dark:border-zinc-800 bg-gray-50/70 dark:bg-[#161618] flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
              Sign in with Google to reply or upvote helpful answers.
            </p>
            <Link
              href={`/login?next=/forum/${post.slug}`}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
            >
              Sign in with Google
            </Link>
          </div>
        )}
      </section>
    </div>
  )
}
