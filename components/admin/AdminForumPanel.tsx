'use client'

import React, { useMemo, useState } from "react"
import {
  Pin,
  Lock,
  Unlock,
  CheckCircle2,
  Trash2,
  ExternalLink,
  MessageSquare,
} from "lucide-react"

export interface AdminForumItem {
  _id: string
  title: string
  slug: string
  category: string
  department?: string
  subjectCode?: string
  authorName: string
  authorEmail: string
  replyCount: number
  upvoteCount: number
  isPinned: boolean
  isLocked: boolean
  isSolved: boolean
  createdAt: string
}

export function AdminForumPanel({
  posts,
  query,
  onPostsChange,
  onFeedback,
}: {
  posts: AdminForumItem[]
  query: string
  onPostsChange: React.Dispatch<React.SetStateAction<AdminForumItem[]>>
  onFeedback: (fb: { type: "success" | "error"; message: string } | null) => void
}) {
  const [busyId, setBusyId] = useState<string | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return posts
    return posts.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.authorEmail.toLowerCase().includes(q) ||
        (p.subjectCode || "").toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    )
  }, [posts, query])

  const patchFlag = async (
    id: string,
    payload: { isPinned?: boolean; isLocked?: boolean; isSolved?: boolean },
    successMsg: string
  ) => {
    setBusyId(id)
    onFeedback(null)
    try {
      const res = await fetch("/api/admin/forum", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...payload }),
      })
      const data = await res.json()
      if (!res.ok || !data?.success) {
        onFeedback({ type: "error", message: data?.message || "Update failed." })
        return
      }
      onPostsChange((prev) =>
        prev.map((p) => (p._id === id ? { ...p, ...payload } : p))
      )
      onFeedback({ type: "success", message: successMsg })
    } catch {
      onFeedback({ type: "error", message: "Network error." })
    } finally {
      setBusyId(null)
    }
  }

  const handleDelete = async (id: string) => {
    setBusyId(id)
    onFeedback(null)
    try {
      const res = await fetch(`/api/admin/forum?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      })
      const data = await res.json()
      if (!res.ok || !data?.success) {
        onFeedback({ type: "error", message: data?.message || "Delete failed." })
        return
      }
      onPostsChange((prev) => prev.filter((p) => p._id !== id))
      setConfirmDeleteId(null)
      onFeedback({ type: "success", message: "Forum post deleted." })
    } catch {
      onFeedback({ type: "error", message: "Network error." })
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-3">
      {filtered.length === 0 ? (
        <p className="text-sm text-gray-500 py-10 text-center rounded-2xl border border-dashed border-gray-200 dark:border-zinc-800">
          No forum discussions yet.
        </p>
      ) : (
        filtered.map((p) => (
          <div
            key={p._id}
            className="p-4 sm:p-5 rounded-2xl border border-gray-200/80 dark:border-zinc-800 bg-white dark:bg-[#141417] flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-xs"
          >
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300">
                  {p.category}
                </span>
                {p.isPinned && (
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300">
                    Pinned
                  </span>
                )}
                {p.isLocked && (
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-gray-300">
                    Locked
                  </span>
                )}
                {p.isSolved && (
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                    Solved
                  </span>
                )}
                {p.subjectCode && (
                  <span className="font-mono text-[10px] font-bold text-violet-600 dark:text-violet-400">
                    {p.subjectCode}
                  </span>
                )}
              </div>
              <p className="text-sm font-bold text-gray-900 dark:text-gray-100 truncate">
                {p.title}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 inline-flex flex-wrap items-center gap-2">
                <span>{p.authorName} ({p.authorEmail})</span>
                <span className="inline-flex items-center gap-1">
                  <MessageSquare className="h-3 w-3" /> {p.replyCount} replies
                </span>
                <span>{p.upvoteCount} upvotes</span>
              </p>
              <a
                href={`https://www.myarivon.in/forum/${p.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                View thread <ExternalLink className="h-3 w-3" />
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={busyId === p._id}
                onClick={() =>
                  patchFlag(p._id, { isPinned: !p.isPinned }, !p.isPinned ? "Post pinned." : "Post unpinned.")
                }
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 cursor-pointer"
              >
                <Pin className="h-3.5 w-3.5" />
                {p.isPinned ? "Unpin" : "Pin"}
              </button>
              <button
                type="button"
                disabled={busyId === p._id}
                onClick={() =>
                  patchFlag(p._id, { isLocked: !p.isLocked }, !p.isLocked ? "Thread locked." : "Thread unlocked.")
                }
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 cursor-pointer"
              >
                {p.isLocked ? <Unlock className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
                {p.isLocked ? "Unlock" : "Lock"}
              </button>
              <button
                type="button"
                disabled={busyId === p._id}
                onClick={() =>
                  patchFlag(p._id, { isSolved: !p.isSolved }, !p.isSolved ? "Marked solved." : "Unmarked solved.")
                }
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 cursor-pointer"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                {p.isSolved ? "Unsolve" : "Solve"}
              </button>
              {confirmDeleteId === p._id ? (
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={busyId === p._id}
                    onClick={() => handleDelete(p._id)}
                    className="px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-red-600 text-white cursor-pointer"
                  >
                    Confirm
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(null)}
                    className="px-2.5 py-1.5 rounded-xl text-xs font-semibold border border-gray-200 dark:border-zinc-700 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={busyId === p._id}
                  onClick={() => setConfirmDeleteId(p._id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-red-50 dark:bg-red-500/15 text-red-600 dark:text-red-400 border border-red-200/70 dark:border-red-500/30 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  )
}
