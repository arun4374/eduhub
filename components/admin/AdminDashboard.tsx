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
  RotateCcw,
  UserX,
  Bookmark,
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

export interface AdminUserItem {
  _id: string
  name: string
  email: string
  profilePicture?: string
  lastLogin?: string
  createdAt?: string
  isDeleted: boolean
  deletedAt: string | null
  department?: string
  semester?: string
  institute?: string
  bookmarkCount: number
  isAdmin: boolean
}

interface AdminDashboardProps {
  adminEmail: string
  totalUsers: number
  initialContributions: AdminContributionItem[]
  initialReports: AdminReportItem[]
  initialUpdates?: AdminUpdateItem[]
  initialUsers?: AdminUserItem[]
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
  initialUsers = [],
}: AdminDashboardProps) {
  const [tab, setTab] = useState<"contributions" | "reports" | "updates" | "users">("contributions")
  const [contributions, setContributions] = useState(initialContributions)
  const [reports, setReports] = useState(initialReports)
  const [updates, setUpdates] = useState(initialUpdates)
  const [users, setUsers] = useState(initialUsers)
  const [statusFilter, setStatusFilter] = useState("all")
  const [query, setQuery] = useState("")
  const [busyId, setBusyId] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [confirmDeactivateUserId, setConfirmDeactivateUserId] = useState<string | null>(null)

  // New live update form state
  const [upTitle, setUpTitle] = useState("")
  const [upType, setUpType] = useState<"news" | "exams" | "results" | "notes" | "marks">("exams")
  const [upDescription, setUpDescription] = useState("")
  const [upContent, setUpContent] = useState("")
  const [upLink, setUpLink] = useState("")
  const [upImportant, setUpImportant] = useState(false)
  const [publishing, setPublishing] = useState(false)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [updateError, setUpdateError] = useState<string | null>(null)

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

  const filteredUpdates = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return updates
    return updates.filter(
      (u) =>
        u.title.toLowerCase().includes(q) ||
        u.description.toLowerCase().includes(q) ||
        u.type.toLowerCase().includes(q)
    )
  }, [updates, query])

  const filteredUsers = useMemo(() => {
    const q = query.trim().toLowerCase()
    return users.filter((u) => {
      if (statusFilter === "active" && u.isDeleted) return false
      if (statusFilter === "deactivated" && !u.isDeleted) return false
      if (!q) return true
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.department || "").toLowerCase().includes(q) ||
        (u.institute || "").toLowerCase().includes(q)
      )
    })
  }, [users, statusFilter, query])

  const activeUsersCount = useMemo(() => {
    if (users.length === 0) return totalUsers
    return users.filter((u) => !u.isDeleted).length
  }, [users, totalUsers])

  const handleUserStatusChange = async (
    userId: string,
    action: "deactivate" | "reactivate"
  ) => {
    setBusyId(userId)
    setFeedback(null)
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, action }),
      })
      const data = await res.json()
      if (!res.ok || !data?.success) {
        setFeedback(data?.message || "Failed to update user status.")
        return
      }
      setUsers((prev) =>
        prev.map((u) =>
          u._id === userId
            ? {
                ...u,
                isDeleted: Boolean(data.user.isDeleted),
                deletedAt: data.user.deletedAt,
              }
            : u
        )
      )
      setConfirmDeactivateUserId(null)
      setFeedback(
        action === "deactivate"
          ? "User deactivated (scheduled for auto-delete in 30 days)."
          : "User account reactivated."
      )
    } catch {
      setFeedback("Network error while updating user status.")
    } finally {
      setBusyId(null)
    }
  }

  const getDaysRemaining = (deletedAt: string | null) => {
    if (!deletedAt) return 30
    const elapsedMs = Date.now() - new Date(deletedAt).getTime()
    const daysLeft = Math.ceil(30 - elapsedMs / (1000 * 60 * 60 * 24))
    return Math.max(0, daysLeft)
  }

  const handlePublishUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    setUpdateError(null)
    setFeedback(null)

    const cleanTitle = upTitle.trim()
    const cleanDesc = upDescription.trim()
    const cleanContent = upContent.trim() || cleanDesc
    const cleanLink = upLink.trim()

    if (!cleanTitle || !cleanDesc) {
      setUpdateError("Please enter both a headline and a short summary.")
      return
    }

    if (cleanLink && !/^https?:\/\//i.test(cleanLink)) {
      setUpdateError("Circular link must start with http:// or https://.")
      return
    }

    setPublishing(true)
    try {
      const res = await fetch("/api/admin/updates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: cleanTitle,
          type: upType,
          description: cleanDesc,
          content: cleanContent,
          link: cleanLink,
          isImportant: upImportant,
        }),
      })
      const data = await res.json()
      if (!res.ok || !data?.success) {
        setUpdateError(data?.message || "Failed to publish update.")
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
      setUpContent("")
      setUpLink("")
      setUpImportant(false)
      setFeedback("Live update published! Students will see it on /updates and via live alert toasts.")
    } catch {
      setUpdateError("Network error while publishing live update.")
    } finally {
      setPublishing(false)
    }
  }

  const handleToggleImportant = async (id: string, current: boolean) => {
    setBusyId(id)
    setFeedback(null)
    try {
      const res = await fetch("/api/admin/updates", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, isImportant: !current }),
      })
      const data = await res.json()
      if (!res.ok || !data?.success) {
        setFeedback(data?.message || "Failed to update pin status.")
        return
      }
      setUpdates((prev) =>
        prev.map((u) => (u._id === id ? { ...u, isImportant: !current } : u))
      )
      setFeedback(!current ? "Announcement pinned as Important." : "Announcement unpinned.")
    } catch {
      setFeedback("Network error while updating pin status.")
    } finally {
      setBusyId(null)
    }
  }

  const handleDeleteUpdate = async (id: string) => {
    setBusyId(id)
    setFeedback(null)
    try {
      const res = await fetch(`/api/admin/updates?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      })
      const data = await res.json()
      if (!res.ok || !data?.success) {
        setFeedback(data?.message || "Failed to delete live update.")
        return
      }
      setUpdates((prev) => prev.filter((u) => u._id !== id))
      setConfirmDeleteId(null)
      setFeedback("Live update deleted.")
    } catch {
      setFeedback("Network error while deleting live update.")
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
            {activeUsersCount}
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
            <button
              type="button"
              onClick={() => {
                setTab("users")
                setStatusFilter("all")
              }}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                tab === "users"
                  ? "bg-indigo-600 text-white"
                  : "bg-gray-100 dark:bg-zinc-900 text-gray-600 dark:text-gray-300"
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              Users ({users.length})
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
              : tab === "users"
              ? ["all", "active", "deactivated"]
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
        {tab === "users" ? (
          <div className="space-y-3">
            {filteredUsers.length === 0 ? (
              <p className="text-sm text-gray-500 dark:text-gray-400 py-8 text-center">
                No users match this filter.
              </p>
            ) : (
              filteredUsers.map((u) => {
                const isSelf = u.email.toLowerCase() === adminEmail.toLowerCase()
                const daysLeft = u.isDeleted ? getDaysRemaining(u.deletedAt) : null
                return (
                  <div
                    key={u._id}
                    className="p-4 rounded-2xl border border-gray-200/80 dark:border-zinc-800 bg-gray-50/60 dark:bg-zinc-900/40 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      {u.profilePicture ? (
                        <img
                          src={u.profilePicture}
                          alt={u.name}
                          className="h-10 w-10 rounded-xl object-cover border border-gray-200 dark:border-zinc-700 shrink-0"
                        />
                      ) : (
                        <div className="h-10 w-10 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 font-bold flex items-center justify-center shrink-0">
                          {u.name.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-bold text-gray-900 dark:text-gray-100 truncate">
                            {u.name}
                          </p>
                          {u.isAdmin && (
                            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-500/30">
                              Admin
                            </span>
                          )}
                          {u.isDeleted ? (
                            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-red-50 dark:bg-red-500/15 text-red-700 dark:text-red-300 border border-red-200/70 dark:border-red-500/30">
                              Deactivated · {daysLeft}d left
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-500/30">
                              Active
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                          {u.email}
                        </p>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-gray-500 dark:text-gray-400 pt-0.5">
                          <span>
                            {u.department || "No branch"}
                            {u.semester ? ` · Sem ${u.semester}` : ""}
                          </span>
                          {u.institute && <span className="truncate max-w-[200px]">{u.institute}</span>}
                          <span className="inline-flex items-center gap-1">
                            <Bookmark className="h-3 w-3" />
                            {u.bookmarkCount} saved
                          </span>
                          <span>
                            Last login:{" "}
                            {u.lastLogin
                              ? new Date(u.lastLogin).toLocaleDateString()
                              : "—"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {u.isDeleted ? (
                        <button
                          type="button"
                          disabled={busyId === u._id}
                          onClick={() => handleUserStatusChange(u._id, "reactivate")}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-40 cursor-pointer"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          Reactivate
                        </button>
                      ) : confirmDeactivateUserId === u._id ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={busyId === u._id}
                            onClick={() => handleUserStatusChange(u._id, "deactivate")}
                            className="px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-red-600 text-white hover:bg-red-700 disabled:opacity-40 cursor-pointer"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeactivateUserId(null)}
                            className="px-2.5 py-1.5 rounded-xl text-xs font-semibold border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-gray-600 dark:text-gray-300 cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={isSelf || busyId === u._id}
                          title={isSelf ? "You cannot deactivate your own admin account" : "Deactivate account"}
                          onClick={() => setConfirmDeactivateUserId(u._id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-red-50 dark:bg-red-500/15 text-red-600 dark:text-red-400 border border-red-200/70 dark:border-red-500/30 hover:bg-red-600 hover:text-white transition-colors disabled:opacity-40 cursor-pointer"
                        >
                          <UserX className="h-3.5 w-3.5" />
                          Deactivate
                        </button>
                      )}
                    </div>
                  </div>
                )
              })
            )}
          </div>
        ) : tab === "updates" ? (
          <div className="space-y-6">
            <form
              onSubmit={handlePublishUpdate}
              noValidate
              className="overflow-hidden rounded-3xl border border-gray-200/90 dark:border-zinc-800 bg-white dark:bg-[#18181B] shadow-sm"
            >
              {/* Form Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-gray-100 dark:border-zinc-800/80 bg-gray-50/70 dark:bg-zinc-900/50">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-xl bg-rose-500/10 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                    <Megaphone className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-gray-900 dark:text-gray-50">
                      Publish Live Exam Update
                    </h3>
                    <p className="text-[11px] text-gray-500 dark:text-gray-400">
                      Goes live immediately on /updates and triggers alert toasts for active students.
                    </p>
                  </div>
                </div>
                <Link
                  href="/updates"
                  target="_blank"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-gray-700 dark:text-gray-200 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                >
                  Open /updates <ExternalLink className="h-3 w-3" />
                </Link>
              </div>

              {/* Form Body */}
              <div className="p-5 space-y-4">
                {updateError && (
                  <div className="px-3.5 py-2.5 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 text-xs font-medium text-red-700 dark:text-red-300">
                    {updateError}
                  </div>
                )}

                {/* Category Pill Selector */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                    Category
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        { id: "exams", label: "Exams" },
                        { id: "results", label: "Results" },
                        { id: "news", label: "News" },
                        { id: "notes", label: "Notes" },
                        { id: "marks", label: "Marks" },
                      ] as const
                    ).map((cat) => {
                      const active = upType === cat.id
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setUpType(cat.id)}
                          className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                            active
                              ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                              : "bg-gray-50 dark:bg-zinc-900 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-zinc-800 hover:border-indigo-400"
                          }`}
                        >
                          {cat.label}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Headline */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="admin-update-title"
                      className="text-xs font-semibold text-gray-700 dark:text-gray-300"
                    >
                      Headline <span className="text-rose-500">*</span>
                    </label>
                    <span className="text-[11px] text-gray-400 tabular-nums">
                      {upTitle.length}/140
                    </span>
                  </div>
                  <input
                    id="admin-update-title"
                    type="text"
                    maxLength={140}
                    required
                    value={upTitle}
                    onChange={(e) => {
                      setUpTitle(e.target.value)
                      if (updateError) setUpdateError(null)
                    }}
                    placeholder="e.g. Nov/Dec 2026 End Semester Timetable Released"
                    className="w-full h-11 px-3.5 rounded-xl text-sm bg-gray-50/70 dark:bg-zinc-900/70 border border-gray-200 dark:border-zinc-800 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 transition-all"
                  />
                </div>

                {/* Summary */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="admin-update-summary"
                      className="text-xs font-semibold text-gray-700 dark:text-gray-300"
                    >
                      Short Summary (shown in toast alert) <span className="text-rose-500">*</span>
                    </label>
                    <span className="text-[11px] text-gray-400 tabular-nums">
                      {upDescription.length}/500
                    </span>
                  </div>
                  <textarea
                    id="admin-update-summary"
                    rows={2}
                    maxLength={500}
                    required
                    value={upDescription}
                    onChange={(e) => {
                      setUpDescription(e.target.value)
                      if (updateError) setUpdateError(null)
                    }}
                    placeholder="Brief 1–2 line summary students will read in the live notification alert..."
                    className="w-full p-3.5 rounded-xl text-sm bg-gray-50/70 dark:bg-zinc-900/70 border border-gray-200 dark:border-zinc-800 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 transition-all resize-y"
                  />
                </div>

                {/* Optional Full Details & Circular URL */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="admin-update-content"
                      className="text-xs font-semibold text-gray-700 dark:text-gray-300"
                    >
                      Full Message <span className="text-gray-400 font-normal">(optional)</span>
                    </label>
                    <textarea
                      id="admin-update-content"
                      rows={2}
                      value={upContent}
                      onChange={(e) => setUpContent(e.target.value)}
                      placeholder="Leave blank to reuse the summary above..."
                      className="w-full p-3 rounded-xl text-xs bg-gray-50/70 dark:bg-zinc-900/70 border border-gray-200 dark:border-zinc-800 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 transition-all resize-y"
                    />
                  </div>
                  <div className="space-y-3">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="admin-update-link"
                        className="text-xs font-semibold text-gray-700 dark:text-gray-300"
                      >
                        Official Circular Link <span className="text-gray-400 font-normal">(optional)</span>
                      </label>
                      <input
                        id="admin-update-link"
                        type="url"
                        value={upLink}
                        onChange={(e) => setUpLink(e.target.value)}
                        placeholder="https://coe1.annauniv.edu/..."
                        className="w-full h-10 px-3 rounded-xl text-xs bg-gray-50/70 dark:bg-zinc-900/70 border border-gray-200 dark:border-zinc-800 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 transition-all"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => setUpImportant((v) => !v)}
                      className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                        upImportant
                          ? "bg-amber-50 dark:bg-amber-500/15 border-amber-300 dark:border-amber-500/40 text-amber-800 dark:text-amber-300"
                          : "bg-gray-50/70 dark:bg-zinc-900/70 border-gray-200 dark:border-zinc-800 text-gray-600 dark:text-gray-400 hover:border-amber-300"
                      }`}
                    >
                      <span className="inline-flex items-center gap-2">
                        <Star
                          className={`h-4 w-4 ${
                            upImportant ? "fill-amber-400 text-amber-500" : ""
                          }`}
                        />
                        Pin as Important Announcement
                      </span>
                      <span className="text-[10px] uppercase tracking-wider font-bold">
                        {upImportant ? "ON" : "OFF"}
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Form Footer */}
              <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-t border-gray-100 dark:border-zinc-800/80 bg-gray-50/50 dark:bg-zinc-900/40">
                <button
                  type="button"
                  onClick={() => {
                    setUpTitle("")
                    setUpDescription("")
                    setUpContent("")
                    setUpLink("")
                    setUpImportant(false)
                    setUpdateError(null)
                  }}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                >
                  Clear form
                </button>
                <button
                  type="submit"
                  disabled={publishing}
                  className="inline-flex items-center gap-2 h-10 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold shadow-sm disabled:opacity-50 transition-colors cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  {publishing ? "Publishing..." : "Publish Update"}
                </button>
              </div>
            </form>

            {/* Published List */}
            <div className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Published Announcements ({filteredUpdates.length})
                </h4>
              </div>
              {filteredUpdates.length === 0 ? (
                <p className="text-sm text-gray-500 dark:text-gray-400 py-8 text-center rounded-2xl border border-dashed border-gray-200 dark:border-zinc-800">
                  {query.trim()
                    ? "No published updates match your search."
                    : "No live updates published yet."}
                </p>
              ) : (
                filteredUpdates.map((u) => (
                  <div
                    key={u._id}
                    className="p-4 rounded-2xl border border-gray-200/80 dark:border-zinc-800 bg-gray-50/60 dark:bg-zinc-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200/60 dark:border-indigo-500/30">
                          {u.type}
                        </span>
                        {u.isImportant && (
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-200/60 dark:border-amber-500/30">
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
                      <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-2">
                        {u.description}
                      </p>
                      {u.link && (
                        <a
                          href={u.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-600 dark:text-indigo-400 hover:underline pt-0.5"
                        >
                          Circular Link <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={busyId === u._id}
                        onClick={() => handleToggleImportant(u._id, u.isImportant)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-gray-700 dark:text-gray-200 hover:border-amber-400 cursor-pointer disabled:opacity-40"
                      >
                        <Star className={`h-3.5 w-3.5 ${u.isImportant ? "fill-amber-400 text-amber-500" : ""}`} />
                        {u.isImportant ? "Unpin" : "Pin"}
                      </button>

                      {confirmDeleteId === u._id ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={busyId === u._id}
                            onClick={() => handleDeleteUpdate(u._id)}
                            className="px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-red-600 text-white hover:bg-red-700 disabled:opacity-40 cursor-pointer"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2.5 py-1.5 rounded-xl text-xs font-semibold border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-gray-600 dark:text-gray-300 cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={busyId === u._id}
                          onClick={() => setConfirmDeleteId(u._id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-red-50 dark:bg-red-500/15 text-red-600 dark:text-red-400 border border-red-200/70 dark:border-red-500/30 hover:bg-red-600 hover:text-white transition-colors disabled:opacity-40 cursor-pointer"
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
