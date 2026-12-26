'use client'

import React, { useMemo, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  MessageSquare,
  ArrowBigUp,
  CheckCircle2,
  Pin,
  Lock,
  Plus,
  Search,
  Eye,
  X,
} from "lucide-react"

export interface ForumListItem {
  _id: string
  title: string
  slug: string
  body: string
  category: string
  department?: string
  subjectCode?: string
  authorName: string
  authorPicture?: string
  upvoteCount: number
  replyCount: number
  isSolved: boolean
  isPinned: boolean
  isLocked: boolean
  views: number
  createdAt: string
}

const CATEGORIES = [
  { id: "all", label: "All" },
  { id: "exams", label: "Exams" },
  { id: "results", label: "Results" },
  { id: "subjects", label: "Subjects" },
  { id: "placements", label: "Placements" },
  { id: "general", label: "General" },
]

export function ForumFeedClient({
  initialPosts,
  isAuthenticated,
}: {
  initialPosts: ForumListItem[]
  isAuthenticated: boolean
}) {
  const router = useRouter()
  const [posts, setPosts] = useState<ForumListItem[]>(initialPosts)
  const [category, setCategory] = useState("all")
  const [sort, setSort] = useState<"latest" | "popular" | "unsolved">("latest")
  const [query, setQuery] = useState("")

  // Ask question composer
  const [askOpen, setAskOpen] = useState(false)
  const [title, setTitle] = useState("")
  const [body, setBody] = useState("")
  const [postCategory, setPostCategory] = useState("exams")
  const [department, setDepartment] = useState("")
  const [subjectCode, setSubjectCode] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = posts.filter((p) => {
      if (category !== "all" && p.category !== category) return false
      if (sort === "unsolved" && p.isSolved) return false
      if (!q) return true
      return (
        p.title.toLowerCase().includes(q) ||
        p.body.toLowerCase().includes(q) ||
        (p.subjectCode || "").toLowerCase().includes(q) ||
        (p.department || "").toLowerCase().includes(q)
      )
    })

    return [...list].sort((a, b) => {
      if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1
      if (sort === "popular") {
        return b.upvoteCount + b.replyCount - (a.upvoteCount + a.replyCount)
      }
      return (
        new Date(b.createdAt || 0).getTime() -
        new Date(a.createdAt || 0).getTime()
      )
    })
  }, [posts, category, sort, query])

  const handleOpenAsk = () => {
    if (!isAuthenticated) {
      router.push("/login?next=/forum")
      return
    }
    setAskOpen((v) => !v)
    setFormError(null)
  }

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError(null)
    if (title.trim().length < 5) {
      setFormError("Title must be at least 5 characters.")
      return
    }
    if (body.trim().length < 10) {
      setFormError("Please add a bit more detail (at least 10 characters).")
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch("/api/forum", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          body: body.trim(),
          category: postCategory,
          department: department.trim(),
          subjectCode: subjectCode.trim(),
        }),
      })
      const data = await res.json()
      if (!res.ok || !data?.success) {
        setFormError(data?.message || "Failed to post question.")
        return
      }
      setPosts((prev) => [data.post, ...prev])
      setTitle("")
      setBody("")
      setDepartment("")
      setSubjectCode("")
      setAskOpen(false)
      router.push(`/forum/${data.post.slug}`)
    } catch {
      setFormError("Network error while posting question.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search questions or subject code (e.g. CS3401)..."
            className="w-full h-10 pl-10 pr-3.5 rounded-2xl text-sm bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <button
          type="button"
          onClick={handleOpenAsk}
          className="inline-flex items-center justify-center gap-2 h-10 px-5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer shrink-0"
        >
          {askOpen ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          <span>{askOpen ? "Close" : isAuthenticated ? "Ask a Question" : "Sign in to Ask"}</span>
        </button>
      </div>

      {/* Ask Question Composer */}
      {askOpen && (
        <form
          onSubmit={handleCreatePost}
          className="p-5 sm:p-6 rounded-3xl border border-indigo-200/80 dark:border-indigo-500/30 bg-white dark:bg-[#161618] shadow-sm space-y-4"
        >
          <h2 className="text-base font-bold text-gray-900 dark:text-gray-50">
            Ask the Student Community
          </h2>

          {formError && (
            <div className="px-3.5 py-2.5 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 text-xs font-medium text-red-700 dark:text-red-300">
              {formError}
            </div>
          )}

          <input
            type="text"
            maxLength={160}
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Question title (e.g. Important topics for CS3401 Unit 3?)"
            className="w-full h-11 px-4 rounded-xl text-sm bg-gray-50/80 dark:bg-zinc-900/80 border border-gray-200 dark:border-zinc-800 focus:outline-none focus:border-indigo-500"
          />

          <textarea
            rows={4}
            maxLength={4000}
            required
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Explain your question clearly so other students can help..."
            className="w-full p-4 rounded-xl text-sm bg-gray-50/80 dark:bg-zinc-900/80 border border-gray-200 dark:border-zinc-800 focus:outline-none focus:border-indigo-500 resize-y"
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select
              value={postCategory}
              onChange={(e) => setPostCategory(e.target.value)}
              className="h-10 px-3 rounded-xl text-xs font-medium bg-gray-50/80 dark:bg-zinc-900/80 border border-gray-200 dark:border-zinc-800"
            >
              <option value="exams">Exams</option>
              <option value="results">Results</option>
              <option value="subjects">Subjects</option>
              <option value="placements">Placements</option>
              <option value="general">General</option>
            </select>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="h-10 px-3 rounded-xl text-xs font-medium bg-gray-50/80 dark:bg-zinc-900/80 border border-gray-200 dark:border-zinc-800"
            >
              <option value="">All Branches (optional)</option>
              <option value="CSE">CSE</option>
              <option value="ECE">ECE</option>
              <option value="EEE">EEE</option>
              <option value="MECH">MECH</option>
              <option value="CIVIL">CIVIL</option>
              <option value="IT">IT</option>
              <option value="AIDS">AI &amp; DS</option>
              <option value="CYBER">Cyber Security</option>
            </select>
            <input
              type="text"
              maxLength={12}
              value={subjectCode}
              onChange={(e) => setSubjectCode(e.target.value.toUpperCase())}
              placeholder="Subject code (optional, e.g. CS3401)"
              className="h-10 px-3 rounded-xl text-xs font-mono bg-gray-50/80 dark:bg-zinc-900/80 border border-gray-200 dark:border-zinc-800"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAskOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold border border-gray-200 dark:border-zinc-700 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
            >
              {submitting ? "Posting..." : "Post Question"}
            </button>
          </div>
        </form>
      )}

      {/* Filters & Sort */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategory(c.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                category === c.id
                  ? "bg-indigo-600 text-white border-indigo-600"
                  : "bg-white dark:bg-[#161618] text-gray-600 dark:text-gray-400 border-gray-200 dark:border-zinc-800 hover:border-indigo-400"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="inline-flex p-1 rounded-full bg-gray-100 dark:bg-zinc-900 border border-gray-200/80 dark:border-zinc-800">
          {(["latest", "popular", "unsolved"] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSort(s)}
              className={`px-3 py-1 rounded-full text-xs font-semibold capitalize cursor-pointer transition-colors ${
                sort === s
                  ? "bg-white dark:bg-zinc-800 text-gray-900 dark:text-gray-50 shadow-xs"
                  : "text-gray-500 dark:text-gray-400"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Discussions List */}
      <div className="space-y-3">
        {filteredPosts.length === 0 ? (
          <div className="p-12 text-center rounded-3xl border border-dashed border-gray-200 dark:border-zinc-800 bg-gray-50/50 dark:bg-[#141417]/50 space-y-2">
            <MessageSquare className="h-7 w-7 text-gray-400 mx-auto" />
            <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">
              No discussions found
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Be the first to ask a question in this category.
            </p>
          </div>
        ) : (
          filteredPosts.map((post) => (
            <Link
              key={post._id}
              href={`/forum/${post.slug}`}
              className="group block p-5 rounded-2xl border border-gray-200/80 dark:border-zinc-800 bg-white dark:bg-[#161618] hover:border-indigo-400 dark:hover:border-indigo-500/60 transition-all shadow-xs"
            >
              <div className="flex items-start gap-4">
                {/* Vote Counter */}
                <div className="hidden sm:flex flex-col items-center justify-center w-12 py-2 rounded-xl bg-gray-50 dark:bg-zinc-900 border border-gray-200/70 dark:border-zinc-800 shrink-0">
                  <ArrowBigUp className="h-4 w-4 text-gray-400 group-hover:text-indigo-500" />
                  <span className="text-xs font-bold text-gray-700 dark:text-gray-200 tabular-nums">
                    {post.upvoteCount}
                  </span>
                </div>

                {/* Main Content */}
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    {post.isPinned && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-200/70 dark:border-amber-500/30">
                        <Pin className="h-3 w-3" /> Pinned
                      </span>
                    )}
                    {post.isSolved && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-500/30">
                        <CheckCircle2 className="h-3 w-3" /> Solved
                      </span>
                    )}
                    {post.isLocked && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-gray-300">
                        <Lock className="h-3 w-3" /> Locked
                      </span>
                    )}
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300">
                      {post.category}
                    </span>
                    {post.department && (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-gray-300">
                        {post.department}
                      </span>
                    )}
                    {post.subjectCode && (
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-violet-50 dark:bg-violet-500/15 text-violet-700 dark:text-violet-300">
                        {post.subjectCode}
                      </span>
                    )}
                  </div>

                  <h3 className="text-base font-bold text-gray-900 dark:text-gray-50 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {post.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                    {post.body}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-[11px] text-gray-500 dark:text-gray-400">
                    <span>
                      Posted by <strong className="text-gray-700 dark:text-gray-200">{post.authorName}</strong> ·{" "}
                      {post.createdAt ? new Date(post.createdAt).toLocaleDateString() : ""}
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center gap-1 sm:hidden">
                        <ArrowBigUp className="h-3.5 w-3.5" /> {post.upvoteCount}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MessageSquare className="h-3.5 w-3.5" /> {post.replyCount}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Eye className="h-3.5 w-3.5" /> {post.views}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  )
}
