'use client'

import React, { useMemo, useState } from "react"
import Link from "next/link"
import {
  ShieldCheck,
  UploadCloud,
  Bug,
  Users,
  CheckCircle2,
  XCircle,
  Clock,
  ExternalLink,
  Search,
  ArrowLeft,
  Megaphone,
  Trash2,
  Star,
  Plus,
} from "lucide-react"

export interface AdminContributionItem {
  submissionId: string
  contributorName: string
  contributorEmail: string
  materialType: string
  department: string
  regulation: string
  semester: string
  subjectCode: string
  subjectName: string
  externalLink?: string
  fileName?: string
  notes?: string
  status: "pending" | "approved" | "rejected"
  createdAt: string
}

export interface AdminReportItem {
  ticketId: string
  name?: string
  email?: string
  category: string
  pageUrl: string
  description: string
  status: "pending" | "in_progress" | "resolved" | "closed"
  createdAt: string
}

export interface AdminUpdateItem {
  _id: string
  title: string
  description: string
  content: string
  type: string
  link?: string
  isImportant: boolean
  createdAt: string
}

interface AdminDashboardProps {
  adminEmail: string
  totalUsers: number
  initialContributions: AdminContributionItem[]
  initialReports: AdminReportItem[]
  initialUpdates?: AdminUpdateItem[]
}

const STATUS_BADGE: Record<string, string> = {
  pending:
    "bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30",
  approved:
    "bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30",
  rejected:
    "bg-red-50 text-red-700 border-red-200/80 dark:bg-red-500/15 dark:text-red-300 dark:border-red-500/30",
  in_progress:
    "bg-sky-50 text-sky-700 border-sky-200/80 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30",
  resolved:
    "bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30",
  closed:
    "bg-gray-100 text-gray-700 border-gray-200 dark:bg-zinc-800 dark:text-gray-300 dark:border-zinc-700",
}

export function AdminDashboard({
  adminEmail,
  totalUsers,
  initialContributions,
  initialReports,
  initialUpdates = [],
}: AdminDashboardProps) {
  const [tab, setTab] = useState<"contributions" | "reports" | "updates">("contributions")
  const [contributions, setContributions] = useState(initialContributions)
  const [reports, setReports] = useState(initialReports)
  const [updates, setUpdates] = useState(initialUpdates)
  const [statusFilter, setStatusFilter] = useState("all")
  const [query, setQuery] = useState("")
  const [busyId, setBusyId] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)

  // New live update form state
  const [upTitle, setUpTitle] = useState("")
  const [upType, setUpType] = useState<"news" | "exams" | "results" | "notes" | "marks">("exams")
  const [upDescription, setUpDescription] = useState("")
  const [upLink, setUpLink] = useState("")
  const [upImportant, setUpImportant] = useState(false)
  const [publishing, setPublishing] = useState(false)

  const pendingContributions = useMemo(
    () => contributions.filter((c) => c.status === "pending").length,
    [contributions]
  )
  const approvedContributions = useMemo(
    () => contributions.filter((c) => c.status === "approved").length,
    [contributions]
  )
  const pendingReports = useMemo(
    () =>
      reports.filter((r) => r.status === "pending" || r.status === "in_progress")
        .length,
    [reports]
  )

  const filteredContributions = useMemo(() => {
    const q = query.trim().toLowerCase()
    return contributions.filter((c) => {
      if (statusFilter !== "all" && c.status !== statusFilter) return false
      if (!q) return true
      return (
        c.subjectCode.toLowerCase().includes(q) ||
        c.subjectName.toLowerCase().includes(q) ||
        c.contributorEmail.toLowerCase().includes(q) ||
        c.submissionId.toLowerCase().includes(q)
      )
    })
  }, [contributions, statusFilter, query])

  const filteredReports = useMemo(() => {
    const q = query.trim().toLowerCase()
    return reports.filter((r) => {
      if (statusFilter !== "all" && r.status !== statusFilter) return false
      if (!q) return true
      return (
        r.ticketId.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        (r.email || "").toLowerCase().includes(q) ||
        r.pageUrl.toLowerCase().includes(q)
      )
    })
  }, [reports, statusFilter, query])

  const updateContributionStatus = async (
    submissionId: string,
    status: "pending" | "approved" | "rejected"
  ) => {
    setBusyId(submissionId)
    setFeedback(null)
    try {
      const res = await fetch("/api/admin/contributions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ submissionId, status }),
      })
      const data = await res.json()
      if (!res.ok || !data?.success) {
        setFeedback(data?.message || "Failed to update contribution.")
        return
      }
      setContributions((prev) =>
        prev.map((c) =>
          c.submissionId === submissionId ? { ...c, status } : c
        )
      )
      setFeedback(`Submission ${submissionId} marked as ${status}.`)
    } catch {
      setFeedback("Network error while updating contribution.")
    } finally {
      setBusyId(null)
    }
  }

  const updateReportStatus = async (
    ticketId: string,
    status: "pending" | "in_progress" | "resolved" | "closed"
  ) => {
    setBusyId(ticketId)
    setFeedback(null)
    try {
      const res = await fetch("/api/admin/reports", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ticketId, status }),
      })
      const data = await res.json()
      if (!res.ok || !data?.success) {
        setFeedback(data?.message || "Failed to update report.")
        return
      }
      setReports((prev) =>
        prev.map((r) => (r.ticketId === ticketId ? { ...r, status } : r))
      )
      setFeedback(`Report ${ticketId} marked as ${status.replace("_", " ")}.`)
    } catch {
      setFeedback("Network error while updating report.")
    } finally {
      setBusyId(null)
    }
  }

  const handlePublishUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!upTitle.trim() || !upDescription.trim()) return
    setPublishing(true)
    setFeedback(null)
    try {
      const res = await fetch("/api/admin/updates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: upTitle.trim(),
          type: upType,
          description: upDescription.trim(),
          content: upDescription.trim(),
          link: upLink.trim(),
          isImportant: upImportant,
        }),
      })
      const data = await res.json()
      if (!res.ok || !data?.success) {
        setFeedback(data?.message || "Failed to publish update.")
        return
      }
      setUpdates((prev) => [
        {
          _id: String(data.update._id),
          title: data.update.title,
          description: data.update.description,
          content: data.update.content,
          type: data.update.type,
          link: data.update.link || "",
          isImportant: Boolean(data.update.isImportant),
          createdAt: data.update.createdAt || new Date().toISOString(),
        },
        ...prev,
      ])
      setUpTitle("")
      setUpDescription("")
      setUpLink("")
      setUpImportant(false)
      setFeedback("Live update published! Students will see it on /updates and via toast notifications.")
    } catch {
      setFeedback("Network error while publishing live update.")
    } finally {
      setPublishing(false)
    }
  }

  const handleToggleImportant = async (id: string, current: boolean) => {
    setBusyId(id)
    try {
      const res = await fetch("/api/admin/updates", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, isImportant: !current }),
      })
      if (res.ok) {
        setUpdates((prev) =>
          prev.map((u) => (u._id === id ? { ...u, isImportant: !current } : u))
        )
      }
    } finally {
      setBusyId(null)
    }
  }

  const handleDeleteUpdate = async (id: string) => {
    setBusyId(id)
    try {
      const res = await fetch(`/api/admin/updates?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      })
      if (res.ok) {
        setUpdates((prev) => prev.filter((u) => u._id !== id))
        setFeedback("Live update deleted.")
      }
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-500/30">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Admin Moderation</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-gray-50 tracking-tight">
            Arivon Admin Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
            Signed in as <span className="font-medium">{adminEmail}</span>
          </p>
        </div>

        <Link
          href="/profile"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] text-gray-700 dark:text-gray-200 hover:border-indigo-400 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Profile
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 rounded-2xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618]">
          <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
            <span>Pending Materials</span>
            <UploadCloud className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-gray-900 dark:text-gray-50">
            {pendingContributions}
          </p>
        </div>
        <div className="p-4 rounded-2xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618]">
          <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
            <span>Approved Materials</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-gray-900 dark:text-gray-50">
            {approvedContributions}
          </p>
        </div>
        <div className="p-4 rounded-2xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618]">
          <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
            <span>Open Reports</span>
            <Bug className="h-4 w-4 text-rose-500" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-gray-900 dark:text-gray-50">
            {pendingReports}
          </p>
        </div>
        <div className="p-4 rounded-2xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618]">
          <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
            <span>Active Accounts</span>
            <Users className="h-4 w-4 text-indigo-500" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-gray-900 dark:text-gray-50">
            {totalUsers}
          </p>
        </div>
      </div>

      {/* Controls */}
      <div className="p-4 sm:p-5 rounded-3xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setTab("contributions")
                setStatusFilter("all")
              }}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                tab === "contributions"
                  ? "bg-indigo-600 text-white"
                  : "bg-gray-100 dark:bg-zinc-900 text-gray-600 dark:text-gray-300"
              }`}
            >
              Contributions ({contributions.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setTab("reports")
                setStatusFilter("all")
              }}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                tab === "reports"
                  ? "bg-indigo-600 text-white"
                  : "bg-gray-100 dark:bg-zinc-900 text-gray-600 dark:text-gray-300"
              }`}
            >
              Issue Reports ({reports.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setTab("updates")
                setStatusFilter("all")
              }}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                tab === "updates"
                  ? "bg-indigo-600 text-white"
                  : "bg-gray-100 dark:bg-zinc-900 text-gray-600 dark:text-gray-300"
              }`}
            >
              <Megaphone className="h-3.5 w-3.5" />
              Live Updates ({updates.length})
            </button>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="h-4 w-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search code, email, ID..."
              className="w-full h-9 pl-9 pr-3 rounded-xl text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {/* Status filters */}
        {tab !== "updates" && (
          <div className="flex flex-wrap gap-1.5">
            {(tab === "contributions"
              ? ["all", "pending", "approved", "rejected"]
              : ["all", "pending", "in_progress", "resolved", "closed"]
            ).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStatusFilter(s)}
                className={`px-3 py-1 rounded-full text-xs font-semibold border capitalize cursor-pointer ${
                  statusFilter === s
                    ? "bg-indigo-600 text-white border-indigo-600"
                    : "bg-gray-50 dark:bg-zinc-900 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-zinc-800"
                }`}
              >
                {s.replace("_", " ")}
              </button>
            ))}
          </div>
        )}

        {feedback && (
          <div className="px-3.5 py-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200/70 dark:border-indigo-500/30 text-xs text-indigo-700 dark:text-indigo-300">
            {feedback}
          </div>
        )}

        {/* List */}
        {tab === "updates" ? (
          <div className="space-y-6">
            <form
              onSubmit={handlePublishUpdate}
              className="p-4 sm:p-5 rounded-2xl border border-indigo-200/70 dark:border-indigo-500/20 bg-indigo-50/40 dark:bg-indigo-500/5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100">
                  Post New Exam Update
                </h3>
                <Link
                  href="/updates"
                  target="_blank"
                  className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1"
                >
                  View /updates <ExternalLink className="h-3 w-3" />
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  value={upTitle}
                  onChange={(e) => setUpTitle(e.target.value)}
                  placeholder="Headline (e.g. Nov/Dec Timetable Released)"
                  className="sm:col-span-2 h-10 px-3 rounded-xl text-xs bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 focus:outline-none focus:border-indigo-500"
                />
                <select
                  value={upType}
                  onChange={(e) => setUpType(e.target.value as any)}
                  className="h-10 px-3 rounded-xl text-xs bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 focus:outline-none focus:border-indigo-500"
                >
                  <option value="exams">Exams</option>
                  <option value="results">Results</option>
                  <option value="news">News</option>
                  <option value="notes">Notes</option>
                  <option value="marks">Marks</option>
                </select>
              </div>
              <textarea
                required
                rows={2}
                value={upDescription}
                onChange={(e) => setUpDescription(e.target.value)}
                placeholder="Announcement details..."
                className="w-full p-3 rounded-xl text-xs bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 focus:outline-none focus:border-indigo-500"
              />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[200px]">
                  <input
                    type="url"
                    value={upLink}
                    onChange={(e) => setUpLink(e.target.value)}
                    placeholder="Optional circular URL (https://...)"
                    className="flex-1 min-w-[180px] h-9 px-3 rounded-xl text-xs bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 focus:outline-none focus:border-indigo-500"
                  />
                  <label className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-700 dark:text-gray-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={upImportant}
                      onChange={(e) => setUpImportant(e.target.checked)}
                      className="rounded border-gray-300"
                    />
                    Pin as Important
                  </label>
                </div>
                <button
                  type="submit"
                  disabled={publishing}
                  className="inline-flex items-center gap-1.5 h-9 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {publishing ? "Publishing..." : "Publish Update"}
                </button>
              </div>
            </form>

            <div className="space-y-3">
              {updates.length === 0 ? (
                <p className="text-sm text-gray-500 dark:text-gray-400 py-6 text-center">
                  No live updates published yet.
                </p>
              ) : (
                updates.map((u) => (
                  <div
                    key={u._id}
                    className="p-4 rounded-2xl border border-gray-200/80 dark:border-zinc-800 bg-gray-50/60 dark:bg-zinc-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300">
                          {u.type}
                        </span>
                        {u.isImportant && (
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300">
                            Important
                          </span>
                        )}
                        <span className="text-[11px] text-gray-400">
                          {u.createdAt ? new Date(u.createdAt).toLocaleString() : ""}
                        </span>
                      </div>
                      <p className="text-sm font-bold text-gray-900 dark:text-gray-100">
                        {u.title}
                      </p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">
                        {u.description}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={busyId === u._id}
                        onClick={() => handleToggleImportant(u._id, u.isImportant)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-gray-700 dark:text-gray-200 hover:border-amber-400 cursor-pointer"
                      >
                        <Star className={`h-3.5 w-3.5 ${u.isImportant ? "fill-amber-400 text-amber-500" : ""}`} />
                        {u.isImportant ? "Unpin" : "Pin"}
                      </button>
                      <button
                        type="button"
                        disabled={busyId === u._id}
                        onClick={() => handleDeleteUpdate(u._id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-red-600 text-white hover:bg-red-700 disabled:opacity-40 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : tab === "contributions" ? (
          <div className="space-y-3">
            {filteredContributions.length === 0 ? (
              <p className="text-sm text-gray-500 dark:text-gray-400 py-8 text-center">
                No contributions match this filter.
              </p>
            ) : (
              filteredContributions.map((item) => (
                <div
                  key={item.submissionId}
                  className="p-4 rounded-2xl border border-gray-200/80 dark:border-zinc-800 bg-gray-50/60 dark:bg-zinc-900/40 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                        {item.subjectCode}
                      </span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-gray-200/70 dark:bg-zinc-800 text-gray-700 dark:text-gray-300">
                        {item.department} · Sem {item.semester} · Reg {item.regulation}
                      </span>
                      <span
                        className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border capitalize ${
                          STATUS_BADGE[item.status] || STATUS_BADGE.pending
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <p className="text-sm font-bold text-gray-900 dark:text-gray-100">
                      {item.subjectName}{" "}
                      <span className="font-normal text-xs text-gray-500">
                        ({item.materialType.replace("_", " ")})
                      </span>
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      By {item.contributorName} ({item.contributorEmail}) · ID:{" "}
                      <span className="font-mono">{item.submissionId}</span>
                    </p>
                    {item.notes && (
                      <p className="text-xs text-gray-600 dark:text-gray-300 pt-1">
                        Note: {item.notes}
                      </p>
                    )}
                    {item.externalLink && (
                      <a
                        href={item.externalLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline pt-1"
                      >
                        Open Material Link <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={busyId === item.submissionId || item.status === "approved"}
                      onClick={() => updateContributionStatus(item.submissionId, "approved")}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-40 cursor-pointer"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Approve
                    </button>
                    <button
                      type="button"
                      disabled={busyId === item.submissionId || item.status === "rejected"}
                      onClick={() => updateContributionStatus(item.submissionId, "rejected")}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-red-600 text-white hover:bg-red-700 disabled:opacity-40 cursor-pointer"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Reject
                    </button>
                    {item.status !== "pending" && (
                      <button
                        type="button"
                        disabled={busyId === item.submissionId}
                        onClick={() => updateContributionStatus(item.submissionId, "pending")}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-gray-700 dark:text-gray-200 hover:border-indigo-400 cursor-pointer"
                      >
                        <Clock className="h-3.5 w-3.5" />
                        Pending
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredReports.length === 0 ? (
              <p className="text-sm text-gray-500 dark:text-gray-400 py-8 text-center">
                No reports match this filter.
              </p>
            ) : (
              filteredReports.map((rep) => (
                <div
                  key={rep.ticketId}
                  className="p-4 rounded-2xl border border-gray-200/80 dark:border-zinc-800 bg-gray-50/60 dark:bg-zinc-900/40 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                        {rep.ticketId}
                      </span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-gray-200/70 dark:bg-zinc-800 text-gray-700 dark:text-gray-300 capitalize">
                        {rep.category.replace("_", " ")}
                      </span>
                      <span
                        className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border capitalize ${
                          STATUS_BADGE[rep.status] || STATUS_BADGE.pending
                        }`}
                      >
                        {rep.status.replace("_", " ")}
                      </span>
                    </div>
                    <p className="text-sm text-gray-900 dark:text-gray-100">
                      {rep.description}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                      Page: {rep.pageUrl} {rep.email ? `· ${rep.email}` : ""}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={busyId === rep.ticketId || rep.status === "in_progress"}
                      onClick={() => updateReportStatus(rep.ticketId, "in_progress")}
                      className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-sky-600 text-white hover:bg-sky-700 disabled:opacity-40 cursor-pointer"
                    >
                      In Progress
                    </button>
                    <button
                      type="button"
                      disabled={busyId === rep.ticketId || rep.status === "resolved"}
                      onClick={() => updateReportStatus(rep.ticketId, "resolved")}
                      className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-40 cursor-pointer"
                    >
                      Resolve
                    </button>
                    <button
                      type="button"
                      disabled={busyId === rep.ticketId || rep.status === "closed"}
                      onClick={() => updateReportStatus(rep.ticketId, "closed")}
                      className="px-3 py-1.5 rounded-xl text-xs font-semibold border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-gray-700 dark:text-gray-200 hover:border-indigo-400 disabled:opacity-40 cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  )
}
