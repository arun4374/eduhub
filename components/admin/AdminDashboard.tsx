'use client'

import React, { useMemo, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useTheme } from "next-themes"
import {
  LayoutDashboard,
  UploadCloud,
  Bug,
  Megaphone,
  Users,
  CheckCircle2,
  XCircle,
  Clock,
  ExternalLink,
  Search,
  Trash2,
  Star,
  Plus,
  RotateCcw,
  UserX,
  Bookmark,
  Menu,
  X,
  LogOut,
  Sun,
  Moon,
  ArrowUpRight,
  Globe,
  FileText,
  BellRing,
  Pencil,
  Check,
  MessageSquare,
  BookOpen,
  Video,
  ShieldCheck,
  ShieldOff,
  History,
  Sparkles,
} from "lucide-react"
import {
  AdminImportantQuestionsPanel,
  type AdminImportantQuestionItem,
} from "@/components/admin/AdminImportantQuestionsPanel"
import {
  AdminSubjectsPanel,
  type AdminSubjectItem,
} from "@/components/admin/AdminSubjectsPanel"
import {
  AdminForumPanel,
  type AdminForumItem,
} from "@/components/admin/AdminForumPanel"
import {
  AdminVideosPanel,
  type AdminVideoItem,
} from "@/components/admin/AdminVideosPanel"
import {
  ADMIN_PERMISSION_LIST,
  ALL_ADMIN_PERMISSIONS,
  type AdminPermission,
} from "@/lib/adminPermissions"
import {
  AdminDocumentsPanel,
  type AdminDocumentItem,
  type AdminSubjectOption,
} from "@/components/admin/AdminDocumentsPanel"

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
  isSuperAdmin?: boolean
  isAdmin: boolean
  adminPermissions?: AdminPermission[]
}

export interface AdminAuditLogItem {
  _id: string
  actorEmail: string
  actorName?: string
  action: string
  section: string
  target?: string
  details?: string
  createdAt: string
}

type AdminTab = "overview" | "subjects" | "documents" | "videos" | "important_questions" | "forum" | "contributions" | "reports" | "updates" | "users" | "audit"

interface AdminDashboardProps {
  adminEmail: string
  isSuperAdmin?: boolean
  adminPermissions?: AdminPermission[]
  totalUsers: number
  initialContributions: AdminContributionItem[]
  initialReports: AdminReportItem[]
  initialUpdates?: AdminUpdateItem[]
  initialUsers?: AdminUserItem[]
  initialDocuments?: AdminDocumentItem[]
  initialSubjects?: (AdminSubjectOption & {
    description?: string
    syllabus_markdown?: string
  })[]
  initialForumPosts?: AdminForumItem[]
  initialVideos?: AdminVideoItem[]
  initialImportantQuestions?: AdminImportantQuestionItem[]
  initialAuditLogs?: AdminAuditLogItem[]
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

const TAB_META: Record<AdminTab, { title: string; subtitle: string }> = {
  overview: {
    title: "Overview",
    subtitle: "Monitor moderation queues, live announcements, and active accounts.",
  },
  subjects: {
    title: "Subjects Manager",
    subtitle: "Add new Anna University subjects or edit syllabus and descriptions.",
  },
  documents: {
    title: "Question Papers & Notes",
    subtitle: "Add, edit, or delete PDF links for any Anna University subject.",
  },
  videos: {
    title: "Study Videos",
    subtitle: "Curate YouTube study videos with topics and creator attribution for /videos.",
  },
  important_questions: {
    title: "Important Questions",
    subtitle: "Create unit-wise Part A, Part B, Part C & High Priority pages for /important-questions.",
  },
  forum: {
    title: "Student Forum",
    subtitle: "Pin helpful threads, lock discussions, or remove spam posts.",
  },
  contributions: {
    title: "Contributions",
    subtitle: "Review and approve student-submitted question papers and notes.",
  },
  reports: {
    title: "Issue Reports",
    subtitle: "Track broken links, incorrect data, and student feedback tickets.",
  },
  updates: {
    title: "Live Exam Updates",
    subtitle: "Publish announcements instantly to /updates and live alert toasts.",
  },
  users: {
    title: "User Management",
    subtitle: "Search accounts, manage status, and view 30-day deactivation timers.",
  },
  audit: {
    title: "Admin Audit Log",
    subtitle: "Track admin changes across the platform (auto-clears after 90 days).",
  },
}

export function AdminDashboard({
  adminEmail,
  isSuperAdmin = false,
  adminPermissions = [],
  totalUsers,
  initialContributions,
  initialReports,
  initialUpdates = [],
  initialUsers = [],
  initialDocuments = [],
  initialSubjects = [],
  initialForumPosts = [],
  initialVideos = [],
  initialImportantQuestions = [],
  initialAuditLogs = [],
}: AdminDashboardProps) {
  const { resolvedTheme, setTheme } = useTheme()

  const [tab, setTab] = useState<AdminTab>("overview")
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [contributions, setContributions] = useState(initialContributions)
  const [reports, setReports] = useState(initialReports)
  const [updates, setUpdates] = useState(initialUpdates)
  const [users, setUsers] = useState(initialUsers)
  const [documents, setDocuments] = useState(initialDocuments)
  const [subjects, setSubjects] = useState<AdminSubjectItem[]>(initialSubjects)
  const [forumPosts, setForumPosts] = useState(initialForumPosts)
  const [videos, setVideos] = useState<AdminVideoItem[]>(initialVideos)
  const [importantQuestions, setImportantQuestions] = useState<
    AdminImportantQuestionItem[]
  >(initialImportantQuestions)
  const [auditLogs] = useState<AdminAuditLogItem[]>(initialAuditLogs)
  const [statusFilter, setStatusFilter] = useState("all")
  const [query, setQuery] = useState("")
  const [busyId, setBusyId] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<{
    type: "success" | "error"
    message: string
  } | null>(null)
  const [signingOut, setSigningOut] = useState(false)

  // Live updates form state
  const [upTitle, setUpTitle] = useState("")
  const [upType, setUpType] = useState<
    "news" | "exams" | "results" | "notes" | "marks"
  >("exams")
  const [upDescription, setUpDescription] = useState("")
  const [upContent, setUpContent] = useState("")
  const [upLink, setUpLink] = useState("")
  const [upImportant, setUpImportant] = useState(false)
  const [upSendPush, setUpSendPush] = useState(true)
  const [publishing, setPublishing] = useState(false)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [updateError, setUpdateError] = useState<string | null>(null)

  // Edit existing live update state
  const [editingUpdateId, setEditingUpdateId] = useState<string | null>(null)
  const [editUpTitle, setEditUpTitle] = useState("")
  const [editUpType, setEditUpType] = useState<
    "news" | "exams" | "results" | "notes" | "marks"
  >("exams")
  const [editUpDescription, setEditUpDescription] = useState("")
  const [editUpContent, setEditUpContent] = useState("")
  const [editUpLink, setEditUpLink] = useState("")
  const [editUpImportant, setEditUpImportant] = useState(false)
  const [confirmDeactivateUserId, setConfirmDeactivateUserId] = useState<
    string | null
  >(null)
  const [confirmRoleUserId, setConfirmRoleUserId] = useState<string | null>(
    null
  )
  const [editingPermUserId, setEditingPermUserId] = useState<string | null>(
    null
  )
  const [permDraft, setPermDraft] = useState<AdminPermission[]>([])

  const can = (perm: AdminPermission) =>
    isSuperAdmin || adminPermissions.includes(perm)

  const pendingContributions = useMemo(
    () => contributions.filter((c) => c.status === "pending").length,
    [contributions]
  )
  const pendingReports = useMemo(
    () =>
      reports.filter((r) => r.status === "pending" || r.status === "in_progress")
        .length,
    [reports]
  )
  const activeUsersCount = useMemo(() => {
    if (users.length === 0) return totalUsers
    return users.filter((u) => !u.isDeleted).length
  }, [users, totalUsers])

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

  const switchTab = (nextTab: AdminTab) => {
    setTab(nextTab)
    setStatusFilter("all")
    setQuery("")
    setFeedback(null)
    setSidebarOpen(false)
  }

  const handleLogout = async () => {
    setSigningOut(true)
    try {
      await fetch("/api/auth/logout", { method: "POST" })
      window.location.href = "/login"
    } catch {
      setSigningOut(false)
    }
  }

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
        setFeedback({
          type: "error",
          message: data?.message || "Failed to update contribution.",
        })
        return
      }
      setContributions((prev) =>
        prev.map((c) =>
          c.submissionId === submissionId ? { ...c, status } : c
        )
      )
      setFeedback({
        type: "success",
        message: `Submission ${submissionId} marked as ${status}.`,
      })
    } catch {
      setFeedback({
        type: "error",
        message: "Network error while updating contribution.",
      })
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
        setFeedback({
          type: "error",
          message: data?.message || "Failed to update report.",
        })
        return
      }
      setReports((prev) =>
        prev.map((r) => (r.ticketId === ticketId ? { ...r, status } : r))
      )
      setFeedback({
        type: "success",
        message: `Report ${ticketId} marked as ${status.replace("_", " ")}.`,
      })
    } catch {
      setFeedback({
        type: "error",
        message: "Network error while updating report.",
      })
    } finally {
      setBusyId(null)
    }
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
          sendPush: upSendPush,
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

      let pushMsg = ""
      if (upSendPush && data.pushResult) {
        if (!data.pushResult.configured) {
          pushMsg = " (Mobile push skipped: configure Firebase env vars to enable FCM.)"
        } else if (data.pushResult.totalTokens === 0) {
          pushMsg = " (No mobile device tokens registered yet.)"
        } else {
          pushMsg = ` Mobile push sent to ${data.pushResult.sent}/${data.pushResult.totalTokens} devices.`
        }
      }

      setFeedback({
        type: "success",
        message: `Live update published!${pushMsg}`,
      })
    } catch {
      setUpdateError("Network error while publishing live update.")
    } finally {
      setPublishing(false)
    }
  }

  const startEditUpdate = (u: AdminUpdateItem) => {
    setEditingUpdateId(u._id)
    setEditUpTitle(u.title)
    setEditUpType(
      (["news", "exams", "results", "notes", "marks"].includes(u.type)
        ? u.type
        : "news") as "news" | "exams" | "results" | "notes" | "marks"
    )
    setEditUpDescription(u.description)
    setEditUpContent(u.content || u.description)
    setEditUpLink(u.link || "")
    setEditUpImportant(Boolean(u.isImportant))
  }

  const handleSaveEditUpdate = async (id: string) => {
    setBusyId(id)
    setFeedback(null)
    try {
      const res = await fetch("/api/admin/updates", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          title: editUpTitle.trim(),
          type: editUpType,
          description: editUpDescription.trim(),
          content: editUpContent.trim() || editUpDescription.trim(),
          link: editUpLink.trim(),
          isImportant: editUpImportant,
        }),
      })
      const data = await res.json()
      if (!res.ok || !data?.success) {
        setFeedback({
          type: "error",
          message: data?.message || "Failed to save changes.",
        })
        return
      }
      setUpdates((prev) =>
        prev.map((u) =>
          u._id === id
            ? {
                ...u,
                title: data.update.title,
                type: data.update.type,
                description: data.update.description,
                content: data.update.content,
                link: data.update.link || "",
                isImportant: Boolean(data.update.isImportant),
              }
            : u
        )
      )
      setEditingUpdateId(null)
      setFeedback({ type: "success", message: "Announcement updated." })
    } catch {
      setFeedback({
        type: "error",
        message: "Network error while saving announcement.",
      })
    } finally {
      setBusyId(null)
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
        setFeedback({
          type: "error",
          message: data?.message || "Failed to update pin status.",
        })
        return
      }
      setUpdates((prev) =>
        prev.map((u) => (u._id === id ? { ...u, isImportant: !current } : u))
      )
      setFeedback({
        type: "success",
        message: !current
          ? "Announcement pinned as Important."
          : "Announcement unpinned.",
      })
    } catch {
      setFeedback({
        type: "error",
        message: "Network error while updating pin status.",
      })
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
        setFeedback({
          type: "error",
          message: data?.message || "Failed to delete live update.",
        })
        return
      }
      setUpdates((prev) => prev.filter((u) => u._id !== id))
      setConfirmDeleteId(null)
      setFeedback({ type: "success", message: "Live update deleted." })
    } catch {
      setFeedback({
        type: "error",
        message: "Network error while deleting live update.",
      })
    } finally {
      setBusyId(null)
    }
  }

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
        setFeedback({
          type: "error",
          message: data?.message || "Failed to update user status.",
        })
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
      setFeedback({
        type: "success",
        message:
          action === "deactivate"
            ? "User deactivated (auto-deletes in 30 days)."
            : "User account reactivated.",
      })
    } catch {
      setFeedback({
        type: "error",
        message: "Network error while updating user status.",
      })
    } finally {
      setBusyId(null)
    }
  }

  const handleUserRoleChange = async (
    userId: string,
    action: "make_admin" | "revoke_admin"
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
        setFeedback({
          type: "error",
          message: data?.message || "Failed to update admin permission.",
        })
        return
      }
      setUsers((prev) =>
        prev.map((u) =>
          u._id === userId
            ? {
                ...u,
                isAdmin: Boolean(data.user.isAdmin),
                isSuperAdmin: Boolean(data.user.isSuperAdmin),
              }
            : u
        )
      )
      setConfirmRoleUserId(null)
      setFeedback({
        type: "success",
        message:
          action === "make_admin"
            ? "User granted Admin access."
            : "Admin access revoked.",
      })
    } catch {
      setFeedback({
        type: "error",
        message: "Network error while updating admin permission.",
      })
    } finally {
      setBusyId(null)
    }
  }

  const openPermEditor = (u: AdminUserItem) => {
    setEditingPermUserId(u._id)
    setConfirmRoleUserId(null)
    setConfirmDeactivateUserId(null)
    setPermDraft(Array.isArray(u.adminPermissions) ? [...u.adminPermissions] : [])
  }

  const togglePermDraft = (perm: AdminPermission) => {
    setPermDraft((prev) =>
      prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm]
    )
  }

  const handleSavePermissions = async (userId: string) => {
    setBusyId(userId)
    setFeedback(null)
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          action: "set_permissions",
          permissions: permDraft,
        }),
      })
      const data = await res.json()
      if (!res.ok || !data?.success) {
        setFeedback({
          type: "error",
          message: data?.message || "Failed to save permissions.",
        })
        return
      }
      setUsers((prev) =>
        prev.map((u) =>
          u._id === userId
            ? {
                ...u,
                isAdmin: Boolean(data.user.isAdmin),
                isSuperAdmin: Boolean(data.user.isSuperAdmin),
                adminPermissions: Array.isArray(data.user.adminPermissions)
                  ? data.user.adminPermissions
                  : [],
              }
            : u
        )
      )
      setEditingPermUserId(null)
      setFeedback({
        type: "success",
        message:
          permDraft.length > 0
            ? `Saved ${permDraft.length} admin permission${permDraft.length === 1 ? "" : "s"}.`
            : "All admin permissions removed (reverted to regular user).",
      })
    } catch {
      setFeedback({
        type: "error",
        message: "Network error while saving permissions.",
      })
    } finally {
      setBusyId(null)
    }
  }

  const getDaysRemaining = (deletedAt: string | null) => {
    if (!deletedAt) return 30
    const elapsedMs = Date.now() - new Date(deletedAt).getTime()
    return Math.max(0, Math.ceil(30 - elapsedMs / (1000 * 60 * 60 * 24)))
  }

  const allNavItems: {
    id: AdminTab
    label: string
    icon: React.ComponentType<{ className?: string }>
    badge?: number
    badgeTone?: string
  }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    {
      id: "subjects",
      label: "Subjects",
      icon: BookOpen,
      badge: subjects.length,
      badgeTone:
        "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300",
    },
    {
      id: "documents",
      label: "QPs & Notes",
      icon: FileText,
      badge: documents.length,
      badgeTone:
        "bg-gray-100 text-gray-600 dark:bg-zinc-800 dark:text-gray-300",
    },
    {
      id: "videos",
      label: "Videos",
      icon: Video,
      badge: videos.length,
      badgeTone:
        "bg-red-50 text-red-700 dark:bg-red-500/20 dark:text-red-300",
    },
    {
      id: "important_questions",
      label: "Important Qs",
      icon: Sparkles,
      badge: importantQuestions.length,
      badgeTone:
        "bg-amber-50 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300",
    },
    {
      id: "forum",
      label: "Forum",
      icon: MessageSquare,
      badge: forumPosts.length,
      badgeTone:
        "bg-violet-50 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300",
    },
    {
      id: "contributions",
      label: "Contributions",
      icon: UploadCloud,
      badge: pendingContributions,
      badgeTone:
        "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300",
    },
    {
      id: "reports",
      label: "Issue Reports",
      icon: Bug,
      badge: pendingReports,
      badgeTone:
        "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300",
    },
    {
      id: "updates",
      label: "Live Updates",
      icon: Megaphone,
      badge: updates.length,
      badgeTone:
        "bg-gray-100 text-gray-600 dark:bg-zinc-800 dark:text-gray-300",
    },
    {
      id: "users",
      label: "Users",
      icon: Users,
      badge: activeUsersCount,
      badgeTone:
        "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300",
    },
    {
      id: "audit",
      label: "Audit Log",
      icon: History,
      badge: auditLogs.length,
      badgeTone:
        "bg-slate-100 text-slate-700 dark:bg-zinc-800 dark:text-slate-300",
    },
  ]

  const navItems = allNavItems.filter((item) => {
    if (item.id === "overview") return true
    if (item.id === "audit") return isSuperAdmin
    return can(item.id as AdminPermission)
  })

  return (
    <div className="min-h-screen bg-[#F8F9FB] dark:bg-[#0B0B0D] text-gray-900 dark:text-gray-100 flex">
      {/* Mobile Drawer Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Fixed Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-[#111114] border-r border-gray-200/80 dark:border-zinc-800/80 flex flex-col transition-transform duration-200 lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand */}
        <div className="h-16 px-5 border-b border-gray-100 dark:border-zinc-800/80 flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl overflow-hidden border border-gray-200/80 dark:border-zinc-700 shrink-0">
              <Image
                src="/app_icon.png"
                alt="Arivon"
                width={32}
                height={32}
                className="w-full h-full object-cover scale-110"
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-sm tracking-tight text-gray-900 dark:text-white">
                  Arivon
                </span>
                <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-indigo-600 text-white">
                  Admin
                </span>
              </div>
              <p className="text-[10px] font-mono text-gray-400 truncate">
                admin.myarivon.in
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="lg:hidden p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-zinc-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          <p className="px-3 pt-2 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-400">
            Workspace
          </p>
          {navItems.map((item) => {
            const Icon = item.icon
            const active = tab === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => switchTab(item.id)}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 font-semibold"
                    : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-zinc-800/60 hover:text-gray-900 dark:hover:text-gray-100"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {typeof item.badge === "number" && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-mono font-semibold ${item.badgeTone}`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            )
          })}
        </nav>

        {/* Footer Controls */}
        <div className="p-3 border-t border-gray-100 dark:border-zinc-800/80 space-y-2">
          <div className="flex items-center gap-1.5">
            <a
              href="https://www.myarivon.in"
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-xl text-xs font-semibold border border-gray-200 dark:border-zinc-800 bg-gray-50/70 dark:bg-zinc-900 text-gray-700 dark:text-gray-200 hover:border-indigo-400 transition-colors"
            >
              <Globe className="h-3.5 w-3.5" />
              Main Site
            </a>
            <button
              type="button"
              onClick={() =>
                setTheme(resolvedTheme === "dark" ? "light" : "dark")
              }
              aria-label="Toggle theme"
              className="h-9 w-9 rounded-xl border border-gray-200 dark:border-zinc-800 bg-gray-50/70 dark:bg-zinc-900 flex items-center justify-center text-gray-600 dark:text-gray-300 hover:border-indigo-400 cursor-pointer shrink-0"
            >
              <Sun className="h-3.5 w-3.5 hidden dark:block text-amber-400" />
              <Moon className="h-3.5 w-3.5 block dark:hidden" />
            </button>
          </div>

          <div className="p-2.5 rounded-xl bg-gray-50 dark:bg-zinc-900/70 border border-gray-200/70 dark:border-zinc-800 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-gray-900 dark:text-gray-100 truncate">
                {adminEmail}
              </p>
              <p className="text-[10px] text-gray-400">
                {isSuperAdmin ? "Super Admin" : "Administrator"}
              </p>
            </div>
            <button
              type="button"
              disabled={signingOut}
              onClick={handleLogout}
              title="Sign out"
              className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors cursor-pointer shrink-0"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 lg:pl-64 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 lg:px-8 bg-white/85 dark:bg-[#111114]/85 backdrop-blur-xl border-b border-gray-200/80 dark:border-zinc-800/80 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 rounded-xl border border-gray-200 dark:border-zinc-800 text-gray-600 dark:text-gray-300"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-gray-900 dark:text-white truncate">
                {TAB_META[tab].title}
              </h1>
              <p className="hidden sm:block text-xs text-gray-500 dark:text-gray-400 truncate">
                {TAB_META[tab].subtitle}
              </p>
            </div>
          </div>

          {tab !== "overview" && (
            <div className="relative w-44 sm:w-64 shrink-0">
              <Search className="h-3.5 w-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Search ${tab}...`}
                className="w-full h-9 pl-8 pr-3 rounded-xl text-xs bg-gray-100/80 dark:bg-zinc-900 border border-gray-200/80 dark:border-zinc-800 focus:outline-none focus:border-indigo-500"
              />
            </div>
          )}
        </header>

        {/* Workspace Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto space-y-6">
          {feedback && (
            <div
              className={`flex items-center justify-between gap-3 px-4 py-3 rounded-2xl border text-xs font-medium ${
                feedback.type === "error"
                  ? "bg-red-50 dark:bg-red-500/10 border-red-200 dark:border-red-500/30 text-red-700 dark:text-red-300"
                  : "bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300"
              }`}
            >
              <span>{feedback.message}</span>
              <button
                type="button"
                onClick={() => setFeedback(null)}
                className="opacity-70 hover:opacity-100 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {/* OVERVIEW */}
          {tab === "overview" && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    perm: "subjects" as AdminPermission,
                    label: "Subjects",
                    value: subjects.length,
                    icon: BookOpen,
                    color: "text-emerald-500 bg-emerald-50 dark:bg-emerald-500/15",
                    target: "subjects" as AdminTab,
                  },
                  {
                    perm: "documents" as AdminPermission,
                    label: "QPs & Notes",
                    value: documents.length,
                    icon: FileText,
                    color: "text-sky-500 bg-sky-50 dark:bg-sky-500/15",
                    target: "documents" as AdminTab,
                  },
                  {
                    perm: "videos" as AdminPermission,
                    label: "Study Videos",
                    value: videos.length,
                    icon: Video,
                    color: "text-red-500 bg-red-50 dark:bg-red-500/15",
                    target: "videos" as AdminTab,
                  },
                  {
                    perm: "contributions" as AdminPermission,
                    label: "Pending Materials",
                    value: pendingContributions,
                    icon: UploadCloud,
                    color: "text-amber-500 bg-amber-50 dark:bg-amber-500/15",
                    target: "contributions" as AdminTab,
                  },
                  {
                    perm: "reports" as AdminPermission,
                    label: "Open Reports",
                    value: pendingReports,
                    icon: Bug,
                    color: "text-rose-500 bg-rose-50 dark:bg-rose-500/15",
                    target: "reports" as AdminTab,
                  },
                  {
                    perm: "updates" as AdminPermission,
                    label: "Live Updates",
                    value: updates.length,
                    icon: Megaphone,
                    color: "text-indigo-500 bg-indigo-50 dark:bg-indigo-500/15",
                    target: "updates" as AdminTab,
                  },
                  {
                    perm: "users" as AdminPermission,
                    label: "Active Accounts",
                    value: activeUsersCount,
                    icon: Users,
                    color: "text-emerald-500 bg-emerald-50 dark:bg-emerald-500/15",
                    target: "users" as AdminTab,
                  },
                ]
                  .filter((s) => can(s.perm))
                  .slice(0, isSuperAdmin ? 4 : 8)
                  .map((stat) => {
                  const Icon = stat.icon
                  return (
                    <button
                      key={stat.label}
                      type="button"
                      onClick={() => switchTab(stat.target)}
                      className="group p-5 rounded-2xl border border-gray-200/80 dark:border-zinc-800 bg-white dark:bg-[#141417] hover:border-indigo-400/70 text-left transition-all cursor-pointer shadow-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className={`p-2 rounded-xl ${stat.color}`}>
                          <Icon className="h-4 w-4" />
                        </span>
                        <ArrowUpRight className="h-4 w-4 text-gray-300 dark:text-zinc-600 group-hover:text-indigo-500 transition-colors" />
                      </div>
                      <p className="mt-4 text-2xl sm:text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white tabular-nums">
                        {stat.value}
                      </p>
                      <p className="mt-0.5 text-xs font-medium text-gray-500 dark:text-gray-400">
                        {stat.label}
                      </p>
                    </button>
                  )
                })}
              </div>

              {(can("contributions") || can("reports")) && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Pending Contributions */}
                {can("contributions") && (
                <section className="rounded-2xl border border-gray-200/80 dark:border-zinc-800 bg-white dark:bg-[#141417] overflow-hidden shadow-xs">
                  <div className="px-5 py-4 border-b border-gray-100 dark:border-zinc-800/80 flex items-center justify-between">
                    <h2 className="text-sm font-bold">Recent Contributions</h2>
                    <button
                      type="button"
                      onClick={() => switchTab("contributions")}
                      className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                    >
                      View all →
                    </button>
                  </div>
                  <div className="divide-y divide-gray-100 dark:divide-zinc-800/70">
                    {contributions.slice(0, 4).length === 0 ? (
                      <p className="p-6 text-xs text-gray-400 text-center">
                        No contributions yet.
                      </p>
                    ) : (
                      contributions.slice(0, 4).map((c) => (
                        <div
                          key={c.submissionId}
                          className="px-5 py-3.5 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-gray-900 dark:text-gray-100 truncate">
                              <span className="font-mono text-indigo-600 dark:text-indigo-400 mr-1.5">
                                {c.subjectCode}
                              </span>
                              {c.subjectName}
                            </p>
                            <p className="text-[11px] text-gray-400 truncate">
                              {c.contributorEmail}
                            </p>
                          </div>
                          <span
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border capitalize shrink-0 ${
                              STATUS_BADGE[c.status] || STATUS_BADGE.pending
                            }`}
                          >
                            {c.status}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </section>
                )}

                {/* Recent Open Reports */}
                {can("reports") && (
                <section className="rounded-2xl border border-gray-200/80 dark:border-zinc-800 bg-white dark:bg-[#141417] overflow-hidden shadow-xs">
                  <div className="px-5 py-4 border-b border-gray-100 dark:border-zinc-800/80 flex items-center justify-between">
                    <h2 className="text-sm font-bold">Recent Issue Reports</h2>
                    <button
                      type="button"
                      onClick={() => switchTab("reports")}
                      className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                    >
                      View all →
                    </button>
                  </div>
                  <div className="divide-y divide-gray-100 dark:divide-zinc-800/70">
                    {reports.slice(0, 4).length === 0 ? (
                      <p className="p-6 text-xs text-gray-400 text-center">
                        No issue reports yet.
                      </p>
                    ) : (
                      reports.slice(0, 4).map((r) => (
                        <div
                          key={r.ticketId}
                          className="px-5 py-3.5 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-gray-900 dark:text-gray-100 truncate">
                              <span className="font-mono text-rose-600 dark:text-rose-400 mr-1.5">
                                {r.ticketId}
                              </span>
                              {r.description}
                            </p>
                            <p className="text-[11px] text-gray-400 capitalize">
                              {r.category.replace("_", " ")}
                            </p>
                          </div>
                          <span
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border capitalize shrink-0 ${
                              STATUS_BADGE[r.status] || STATUS_BADGE.pending
                            }`}
                          >
                            {r.status.replace("_", " ")}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </section>
                )}
              </div>
              )}

              {/* Quick Live Update Callout */}
              {can("updates") && (
              <div className="p-5 rounded-2xl border border-indigo-200/70 dark:border-indigo-500/25 bg-indigo-50/50 dark:bg-indigo-500/10 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
                    <Megaphone className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-gray-900 dark:text-white">
                      Publish an Anna University Announcement
                    </h3>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      Goes live immediately on /updates and triggers alert toasts for active students.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => switchTab("updates")}
                  className="inline-flex items-center gap-1.5 h-9 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  New Live Update
                </button>
              </div>
              )}
            </div>
          )}

          {/* SUBJECTS MANAGER */}
          {tab === "subjects" && (
            <AdminSubjectsPanel
              subjects={subjects}
              query={query}
              onSubjectsChange={setSubjects}
              onFeedback={setFeedback}
            />
          )}

          {/* DOCUMENTS (QPs & NOTES) */}
          {tab === "documents" && (
            <AdminDocumentsPanel
              subjects={subjects}
              documents={documents}
              query={query}
              onDocumentsChange={setDocuments}
              onFeedback={setFeedback}
            />
          )}

          {/* VIDEOS */}
          {tab === "videos" && (
            <AdminVideosPanel
              videos={videos}
              query={query}
              onVideosChange={setVideos}
              onFeedback={setFeedback}
            />
          )}

          {/* IMPORTANT QUESTIONS */}
          {tab === "important_questions" && (
            <AdminImportantQuestionsPanel
              items={importantQuestions}
              subjects={subjects}
              query={query}
              onItemsChange={setImportantQuestions}
              onFeedback={setFeedback}
            />
          )}

          {/* FORUM MODERATION */}
          {tab === "forum" && (
            <AdminForumPanel
              posts={forumPosts}
              query={query}
              onPostsChange={setForumPosts}
              onFeedback={setFeedback}
            />
          )}

          {/* CONTRIBUTIONS */}
          {tab === "contributions" && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {["all", "pending", "approved", "rejected"].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStatusFilter(s)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border capitalize cursor-pointer ${
                      statusFilter === s
                        ? "bg-indigo-600 text-white border-indigo-600"
                        : "bg-white dark:bg-[#141417] text-gray-600 dark:text-gray-400 border-gray-200 dark:border-zinc-800"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>

              <div className="space-y-3">
                {filteredContributions.length === 0 ? (
                  <p className="text-sm text-gray-500 py-10 text-center rounded-2xl border border-dashed border-gray-200 dark:border-zinc-800">
                    No contributions match this filter.
                  </p>
                ) : (
                  filteredContributions.map((item) => (
                    <div
                      key={item.submissionId}
                      className="p-4 sm:p-5 rounded-2xl border border-gray-200/80 dark:border-zinc-800 bg-white dark:bg-[#141417] flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-xs"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                            {item.subjectCode}
                          </span>
                          <span className="text-[11px] px-2 py-0.5 rounded-full bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-gray-300">
                            {item.department} · Sem {item.semester} · Reg {item.regulation}
                          </span>
                          <span
                            className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full border capitalize ${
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
            </div>
          )}

          {/* REPORTS */}
          {tab === "reports" && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {["all", "pending", "in_progress", "resolved", "closed"].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStatusFilter(s)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border capitalize cursor-pointer ${
                      statusFilter === s
                        ? "bg-indigo-600 text-white border-indigo-600"
                        : "bg-white dark:bg-[#141417] text-gray-600 dark:text-gray-400 border-gray-200 dark:border-zinc-800"
                    }`}
                  >
                    {s.replace("_", " ")}
                  </button>
                ))}
              </div>

              <div className="space-y-3">
                {filteredReports.length === 0 ? (
                  <p className="text-sm text-gray-500 py-10 text-center rounded-2xl border border-dashed border-gray-200 dark:border-zinc-800">
                    No reports match this filter.
                  </p>
                ) : (
                  filteredReports.map((rep) => (
                    <div
                      key={rep.ticketId}
                      className="p-4 sm:p-5 rounded-2xl border border-gray-200/80 dark:border-zinc-800 bg-white dark:bg-[#141417] flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-xs"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold text-rose-600 dark:text-rose-400">
                            {rep.ticketId}
                          </span>
                          <span className="text-[11px] px-2 py-0.5 rounded-full bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-gray-300 capitalize">
                            {rep.category.replace("_", " ")}
                          </span>
                          <span
                            className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full border capitalize ${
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
            </div>
          )}

          {/* LIVE UPDATES */}
          {tab === "updates" && (
            <div className="space-y-6">
              <form
                onSubmit={handlePublishUpdate}
                noValidate
                className="overflow-hidden rounded-2xl border border-gray-200/80 dark:border-zinc-800 bg-white dark:bg-[#141417] shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-gray-100 dark:border-zinc-800/80">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                      <Megaphone className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-gray-900 dark:text-white">
                        Publish Live Exam Update
                      </h3>
                      <p className="text-[11px] text-gray-500 dark:text-gray-400">
                        Appears immediately on /updates and triggers alert toasts.
                      </p>
                    </div>
                  </div>
                  <a
                    href="https://www.myarivon.in/updates"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-gray-200 dark:border-zinc-700 text-gray-700 dark:text-gray-200 hover:border-indigo-400 transition-colors"
                  >
                    Open /updates <ExternalLink className="h-3 w-3" />
                  </a>
                </div>

                <div className="p-5 space-y-4">
                  {updateError && (
                    <div className="px-3.5 py-2.5 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 text-xs font-medium text-red-700 dark:text-red-300">
                      {updateError}
                    </div>
                  )}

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
                      ).map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setUpType(cat.id)}
                          className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                            upType === cat.id
                              ? "bg-indigo-600 text-white border-indigo-600"
                              : "bg-gray-50 dark:bg-zinc-900 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-zinc-800 hover:border-indigo-400"
                          }`}
                        >
                          {cat.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label htmlFor="admin-update-title" className="text-xs font-semibold text-gray-700 dark:text-gray-300">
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
                      className="w-full h-11 px-3.5 rounded-xl text-sm bg-gray-50/70 dark:bg-zinc-900/70 border border-gray-200 dark:border-zinc-800 focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label htmlFor="admin-update-summary" className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                        Short Summary <span className="text-rose-500">*</span>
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
                      placeholder="Brief summary students will see in the live alert toast..."
                      className="w-full p-3.5 rounded-xl text-sm bg-gray-50/70 dark:bg-zinc-900/70 border border-gray-200 dark:border-zinc-800 focus:outline-none focus:border-indigo-500 resize-y"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor="admin-update-content" className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                        Full Message <span className="text-gray-400 font-normal">(optional)</span>
                      </label>
                      <textarea
                        id="admin-update-content"
                        rows={2}
                        value={upContent}
                        onChange={(e) => setUpContent(e.target.value)}
                        placeholder="Leave blank to reuse the summary above..."
                        className="w-full p-3 rounded-xl text-xs bg-gray-50/70 dark:bg-zinc-900/70 border border-gray-200 dark:border-zinc-800 focus:outline-none focus:border-indigo-500 resize-y"
                      />
                    </div>
                    <div className="space-y-3">
                      <div className="space-y-1.5">
                        <label htmlFor="admin-update-link" className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                          Official Circular Link <span className="text-gray-400 font-normal">(optional)</span>
                        </label>
                        <input
                          id="admin-update-link"
                          type="url"
                          value={upLink}
                          onChange={(e) => setUpLink(e.target.value)}
                          placeholder="https://coe1.annauniv.edu/..."
                          className="w-full h-10 px-3 rounded-xl text-xs bg-gray-50/70 dark:bg-zinc-900/70 border border-gray-200 dark:border-zinc-800 focus:outline-none focus:border-indigo-500"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => setUpImportant((v) => !v)}
                        className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                          upImportant
                            ? "bg-amber-50 dark:bg-amber-500/15 border-amber-300 dark:border-amber-500/40 text-amber-800 dark:text-amber-300"
                            : "bg-gray-50/70 dark:bg-zinc-900/70 border-gray-200 dark:border-zinc-800 text-gray-600 dark:text-gray-400"
                        }`}
                      >
                        <span className="inline-flex items-center gap-2">
                          <Star className={`h-4 w-4 ${upImportant ? "fill-amber-400 text-amber-500" : ""}`} />
                          Pin as Important Announcement
                        </span>
                        <span className="text-[10px] font-bold">{upImportant ? "ON" : "OFF"}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setUpSendPush((v) => !v)}
                        className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                          upSendPush
                            ? "bg-indigo-50 dark:bg-indigo-500/15 border-indigo-300 dark:border-indigo-500/40 text-indigo-800 dark:text-indigo-300"
                            : "bg-gray-50/70 dark:bg-zinc-900/70 border-gray-200 dark:border-zinc-800 text-gray-600 dark:text-gray-400"
                        }`}
                      >
                        <span className="inline-flex items-center gap-2">
                          <BellRing className="h-4 w-4" />
                          Send Mobile Push Notification
                        </span>
                        <span className="text-[10px] font-bold">{upSendPush ? "ON" : "OFF"}</span>
                      </button>
                    </div>
                  </div>
                </div>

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
                    className="px-3.5 py-2 rounded-xl text-xs font-semibold text-gray-500 hover:text-gray-800 dark:hover:text-gray-200 cursor-pointer"
                  >
                    Clear form
                  </button>
                  <button
                    type="submit"
                    disabled={publishing}
                    className="inline-flex items-center gap-2 h-10 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold disabled:opacity-50 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    {publishing ? "Publishing..." : "Publish Update"}
                  </button>
                </div>
              </form>

              <div className="space-y-3">
                {filteredUpdates.length === 0 ? (
                  <p className="text-sm text-gray-500 py-10 text-center rounded-2xl border border-dashed border-gray-200 dark:border-zinc-800">
                    {query.trim()
                      ? "No published updates match your search."
                      : "No live updates published yet."}
                  </p>
                ) : (
                  filteredUpdates.map((u) => {
                    const isEditing = editingUpdateId === u._id
                    return (
                      <div
                        key={u._id}
                        className="p-4 rounded-2xl border border-gray-200/80 dark:border-zinc-800 bg-white dark:bg-[#141417] shadow-xs space-y-3"
                      >
                        {isEditing ? (
                          <div className="space-y-3">
                            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                              <input
                                type="text"
                                value={editUpTitle}
                                onChange={(e) => setEditUpTitle(e.target.value)}
                                placeholder="Headline"
                                className="sm:col-span-3 h-9 px-3 rounded-xl text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800"
                              />
                              <select
                                value={editUpType}
                                onChange={(e) => setEditUpType(e.target.value as any)}
                                className="h-9 px-2.5 rounded-xl text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800"
                              >
                                <option value="exams">Exams</option>
                                <option value="results">Results</option>
                                <option value="news">News</option>
                                <option value="notes">Notes</option>
                                <option value="marks">Marks</option>
                              </select>
                            </div>
                            <textarea
                              rows={2}
                              value={editUpDescription}
                              onChange={(e) => setEditUpDescription(e.target.value)}
                              placeholder="Short summary"
                              className="w-full p-2.5 rounded-xl text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800"
                            />
                            <textarea
                              rows={3}
                              value={editUpContent}
                              onChange={(e) => setEditUpContent(e.target.value)}
                              placeholder="Full message content (optional — defaults to summary)"
                              className="w-full p-2.5 rounded-xl text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800"
                            />
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                              <input
                                type="url"
                                value={editUpLink}
                                onChange={(e) => setEditUpLink(e.target.value)}
                                placeholder="Circular link (optional)"
                                className="h-9 px-3 rounded-xl text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800"
                              />
                              <label className="inline-flex items-center gap-2 px-3 rounded-xl text-xs font-medium bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={editUpImportant}
                                  onChange={(e) => setEditUpImportant(e.target.checked)}
                                />
                                Pin as Important
                              </label>
                            </div>
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => setEditingUpdateId(null)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold border border-gray-200 dark:border-zinc-700 cursor-pointer"
                              >
                                <X className="h-3.5 w-3.5" /> Cancel
                              </button>
                              <button
                                type="button"
                                disabled={busyId === u._id}
                                onClick={() => handleSaveEditUpdate(u._id)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50 cursor-pointer"
                              >
                                <Check className="h-3.5 w-3.5" /> Save
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="space-y-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200/60 dark:border-indigo-500/30">
                                  {u.type}
                                </span>
                                {u.isImportant && (
                                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-200/60 dark:border-amber-500/30">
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
                            </div>
                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => startEditUpdate(u)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-gray-700 dark:text-gray-200 hover:border-indigo-400 cursor-pointer"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                                Edit
                              </button>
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
                                    className="px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-red-600 text-white hover:bg-red-700 cursor-pointer"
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
                                  disabled={busyId === u._id}
                                  onClick={() => setConfirmDeleteId(u._id)}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-red-50 dark:bg-red-500/15 text-red-600 dark:text-red-400 border border-red-200/70 dark:border-red-500/30 hover:bg-red-600 hover:text-white transition-colors cursor-pointer disabled:opacity-40"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                  Delete
                                </button>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    )
                  })
                )}
              </div>
            </div>
          )}

          {/* USERS */}
          {tab === "users" && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {["all", "active", "deactivated"].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStatusFilter(s)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border capitalize cursor-pointer ${
                      statusFilter === s
                        ? "bg-indigo-600 text-white border-indigo-600"
                        : "bg-white dark:bg-[#141417] text-gray-600 dark:text-gray-400 border-gray-200 dark:border-zinc-800"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>

              <div className="space-y-3">
                {filteredUsers.length === 0 ? (
                  <p className="text-sm text-gray-500 py-10 text-center rounded-2xl border border-dashed border-gray-200 dark:border-zinc-800">
                    No users match this filter.
                  </p>
                ) : (
                  filteredUsers.map((u) => {
                    const isSelf = u.email.toLowerCase() === adminEmail.toLowerCase()
                    const daysLeft = u.isDeleted ? getDaysRemaining(u.deletedAt) : null
                    return (
                      <div
                        key={u._id}
                        className="p-4 sm:p-5 rounded-2xl border border-gray-200/80 dark:border-zinc-800 bg-white dark:bg-[#141417] space-y-4 shadow-xs"
                      >
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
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
                              {u.isSuperAdmin ? (
                                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-200/70 dark:border-amber-500/30">
                                  Super Admin
                                </span>
                              ) : u.isAdmin ? (
                                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-500/30">
                                  Admin
                                </span>
                              ) : null}
                              {u.isDeleted ? (
                                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-red-50 dark:bg-red-500/15 text-red-700 dark:text-red-300 border border-red-200/70 dark:border-red-500/30">
                                  Deactivated · {daysLeft}d left
                                </span>
                              ) : (
                                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-500/30">
                                  Active
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                              {u.email}
                            </p>
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-gray-500 dark:text-gray-400">
                              <span>
                                {u.department || "No branch"}
                                {u.semester ? ` · Sem ${u.semester}` : ""}
                              </span>
                              {u.institute && (
                                <span className="truncate max-w-[200px]">
                                  {u.institute}
                                </span>
                              )}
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
                            {!u.isSuperAdmin && u.isAdmin && (
                              <div className="flex flex-wrap items-center gap-1 pt-1">
                                {(u.adminPermissions?.length || 0) === 0 ? (
                                  <span className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-300">
                                    No permissions selected yet
                                  </span>
                                ) : u.adminPermissions?.length === ALL_ADMIN_PERMISSIONS.length ? (
                                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300">
                                    All Admin Permissions
                                  </span>
                                ) : (
                                  ADMIN_PERMISSION_LIST.filter((p) =>
                                    u.adminPermissions?.includes(p.id)
                                  ).map((p) => (
                                    <span
                                      key={p.id}
                                      className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-indigo-50/80 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200/60 dark:border-indigo-500/25"
                                    >
                                      {p.label}
                                    </span>
                                  ))
                                )}
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {isSuperAdmin && !u.isSuperAdmin && !u.isDeleted && (
                            <button
                              type="button"
                              disabled={busyId === u._id}
                              onClick={() =>
                                editingPermUserId === u._id
                                  ? setEditingPermUserId(null)
                                  : openPermEditor(u)
                              }
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer disabled:opacity-40 ${
                                editingPermUserId === u._id
                                  ? "bg-indigo-600 text-white border-indigo-600"
                                  : "bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-200/70 dark:border-indigo-500/30 hover:bg-indigo-600 hover:text-white"
                              }`}
                            >
                              <ShieldCheck className="h-3.5 w-3.5" />
                              Permissions
                            </button>
                          )}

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
                                className="px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-red-600 text-white hover:bg-red-700 cursor-pointer"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeactivateUserId(null)}
                                className="px-2.5 py-1.5 rounded-xl text-xs font-semibold border border-gray-200 dark:border-zinc-700 cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              disabled={
                                isSelf ||
                                u.isSuperAdmin ||
                                (!isSuperAdmin && u.isAdmin) ||
                                busyId === u._id
                              }
                              onClick={() => setConfirmDeactivateUserId(u._id)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-red-50 dark:bg-red-500/15 text-red-600 dark:text-red-400 border border-red-200/70 dark:border-red-500/30 hover:bg-red-600 hover:text-white transition-colors disabled:opacity-40 cursor-pointer"
                            >
                              <UserX className="h-3.5 w-3.5" />
                              Deactivate
                            </button>
                          )}
                        </div>
                        </div>

                        {/* Granular Permission Editor (Super Admin only) */}
                        {isSuperAdmin && editingPermUserId === u._id && (
                          <div className="pt-4 border-t border-gray-100 dark:border-zinc-800 space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <p className="text-xs font-bold text-gray-900 dark:text-white">
                                  Choose Admin Permissions for {u.name}
                                </p>
                                <p className="text-[11px] text-gray-500 dark:text-gray-400">
                                  Unchecking all boxes revokes admin access and reverts this account to a regular student.
                                </p>
                              </div>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => setPermDraft([...ALL_ADMIN_PERMISSIONS])}
                                  className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                                >
                                  Select All
                                </button>
                                <span className="text-gray-300 dark:text-zinc-700">|</span>
                                <button
                                  type="button"
                                  onClick={() => setPermDraft([])}
                                  className="text-[11px] font-semibold text-gray-500 hover:text-gray-800 dark:hover:text-gray-200 hover:underline cursor-pointer"
                                >
                                  Clear All
                                </button>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                              {ADMIN_PERMISSION_LIST.map((perm) => {
                                const checked = permDraft.includes(perm.id)
                                return (
                                  <label
                                    key={perm.id}
                                    className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition-colors ${
                                      checked
                                        ? "bg-indigo-50/70 dark:bg-indigo-500/15 border-indigo-300 dark:border-indigo-500/40"
                                        : "bg-gray-50/60 dark:bg-zinc-900/60 border-gray-200/80 dark:border-zinc-800 hover:border-indigo-300"
                                    }`}
                                  >
                                    <input
                                      type="checkbox"
                                      checked={checked}
                                      onChange={() => togglePermDraft(perm.id)}
                                      className="mt-0.5 h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                                    />
                                    <div className="min-w-0">
                                      <p className="text-xs font-bold text-gray-900 dark:text-gray-100">
                                        {perm.label}
                                      </p>
                                      <p className="text-[10px] text-gray-500 dark:text-gray-400 leading-snug">
                                        {perm.description}
                                      </p>
                                    </div>
                                  </label>
                                )
                              })}
                            </div>

                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                disabled={busyId === u._id}
                                onClick={() => setEditingPermUserId(null)}
                                className="h-8 px-3 rounded-xl border border-gray-200 dark:border-zinc-700 text-xs font-semibold text-gray-600 dark:text-gray-300 cursor-pointer"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                disabled={busyId === u._id}
                                onClick={() => handleSavePermissions(u._id)}
                                className="inline-flex items-center gap-1.5 h-8 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                              >
                                <Check className="h-3.5 w-3.5" />
                                {busyId === u._id ? "Saving..." : "Save Permissions"}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )
                  })
                )}
              </div>
            </div>
          )}

          {/* AUDIT LOG (Super Admin only) */}
          {tab === "audit" && isSuperAdmin && (
            <div className="space-y-3">
              {auditLogs.filter((l) => {
                const q = query.trim().toLowerCase()
                if (!q) return true
                return (
                  l.actorEmail.toLowerCase().includes(q) ||
                  l.action.toLowerCase().includes(q) ||
                  l.section.toLowerCase().includes(q) ||
                  (l.target || "").toLowerCase().includes(q) ||
                  (l.details || "").toLowerCase().includes(q)
                )
              }).length === 0 ? (
                <div className="py-12 text-center rounded-2xl border border-dashed border-gray-200 dark:border-zinc-800 text-sm text-gray-500">
                  No admin audit logs recorded yet.
                </div>
              ) : (
                auditLogs
                  .filter((l) => {
                    const q = query.trim().toLowerCase()
                    if (!q) return true
                    return (
                      l.actorEmail.toLowerCase().includes(q) ||
                      l.action.toLowerCase().includes(q) ||
                      l.section.toLowerCase().includes(q) ||
                      (l.target || "").toLowerCase().includes(q) ||
                      (l.details || "").toLowerCase().includes(q)
                    )
                  })
                  .map((log) => (
                    <div
                      key={log._id}
                      className="p-4 rounded-2xl border border-gray-200/80 dark:border-zinc-800 bg-white dark:bg-[#141417] flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-xs"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200/60 dark:border-indigo-500/25">
                            {log.section}
                          </span>
                          <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-gray-100 dark:bg-zinc-800 text-gray-700 dark:text-gray-300">
                            {log.action}
                          </span>
                          {log.target && (
                            <span className="text-xs font-semibold text-gray-900 dark:text-gray-100 truncate">
                              {log.target}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-gray-500 dark:text-gray-400">
                          by <span className="font-mono text-gray-700 dark:text-gray-300">{log.actorEmail}</span>
                          {log.details ? ` · ${log.details}` : ""}
                        </p>
                      </div>
                      <span className="text-[11px] font-mono text-gray-400 shrink-0">
                        {log.createdAt
                          ? new Date(log.createdAt).toLocaleString("en-IN", {
                              dateStyle: "medium",
                              timeStyle: "short",
                            })
                          : ""}
                      </span>
                    </div>
                  ))
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
