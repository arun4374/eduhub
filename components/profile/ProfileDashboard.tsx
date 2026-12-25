'use client'

import React, { useState, useMemo } from "react"
import Link from "next/link"
import {
  LayoutDashboard,
  History,
  Bookmark,
  FolderKanban,
  LogOut,
  ArrowUpRight,
  LogIn,
  UserCog,
  KeyRound,
  BookmarkPlus,
  BookmarkMinus,
  Bug,
  UploadCloud,
  GraduationCap,
  ShieldCheck,
  Trash2,
  Download,
  AlertTriangle,
  Calculator,
  Database,
} from "lucide-react"
import { ProfileForm } from "@/components/profile/ProfileForm"
import { resolveDepartmentConfig } from "@/config/departments"

export type DashboardTab = "dashboard" | "activity" | "saved" | "submissions" | "account"

export interface ActivityEntry {
  _id: string
  action:
    | "login"
    | "profile_update"
    | "password_change"
    | "bookmark_add"
    | "bookmark_remove"
    | "report_submit"
    | "contribution_submit"
    | "data_export"
    | "account_deactivate"
    | "study_sync"
    | "forum_post"
    | "forum_reply"
  title: string
  detail?: string
  href?: string
  createdAt: string
}

interface ProfileDashboardProps {
  initialUser: {
    name: string
    email: string
    picture?: string
    department?: string
    semester?: string
    institute?: string
  }
  isAdmin?: boolean
  bookmarks: {
    kind: string
    title: string
    code?: string
    href: string
  }[]
  reports: {
    ticketId: string
    category: string
    status: string
    createdAt: string
  }[]
  contributions: {
    submissionId: string
    subjectCode: string
    subjectName: string
    materialType: string
    status: string
    createdAt: string
  }[]
  activities: ActivityEntry[]
  studyData?: {
    cgpaValue?: number | null
    attendancePercentage?: number | null
    attendanceConducted?: string
    attendanceAttended?: string
    updatedAt?: string | null
  } | null
  recentSubjects?: {
    slug: string
    code: string
    name: string
    department?: string
    semester?: number | null
    viewedAt?: string
  }[]
}

const STATUS_PILL: Record<string, string> = {
  pending:
    "bg-amber-50 text-amber-700 border-amber-200/70 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30",
  in_progress:
    "bg-sky-50 text-sky-700 border-sky-200/70 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30",
  resolved:
    "bg-emerald-50 text-emerald-700 border-emerald-200/70 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30",
  approved:
    "bg-emerald-50 text-emerald-700 border-emerald-200/70 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30",
  closed:
    "bg-gray-100 text-gray-600 border-gray-200 dark:bg-zinc-800 dark:text-gray-400 dark:border-zinc-700",
  rejected:
    "bg-red-50 text-red-700 border-red-200/70 dark:bg-red-500/15 dark:text-red-300 dark:border-red-500/30",
}

const ACTION_META: Record<
  ActivityEntry["action"],
  {
    label: string
    icon: React.ComponentType<{ className?: string }>
    iconClass: string
    group: "security" | "saved" | "submissions"
  }
> = {
  login: {
    label: "Login",
    icon: LogIn,
    iconClass:
      "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400",
    group: "security",
  },
  profile_update: {
    label: "Profile",
    icon: UserCog,
    iconClass:
      "bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400",
    group: "security",
  },
  password_change: {
    label: "Security",
    icon: KeyRound,
    iconClass:
      "bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400",
    group: "security",
  },
  bookmark_add: {
    label: "Saved",
    icon: BookmarkPlus,
    iconClass:
      "bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400",
    group: "saved",
  },
  bookmark_remove: {
    label: "Removed",
    icon: BookmarkMinus,
    iconClass:
      "bg-gray-100 text-gray-600 dark:bg-zinc-800 dark:text-gray-400",
    group: "saved",
  },
  report_submit: {
    label: "Report",
    icon: Bug,
    iconClass:
      "bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400",
    group: "submissions",
  },
  contribution_submit: {
    label: "Contribution",
    icon: UploadCloud,
    iconClass:
      "bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400",
    group: "submissions",
  },
  data_export: {
    label: "Export",
    icon: Download,
    iconClass:
      "bg-teal-50 text-teal-600 dark:bg-teal-500/15 dark:text-teal-400",
    group: "security",
  },
  account_deactivate: {
    label: "Account",
    icon: AlertTriangle,
    iconClass:
      "bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-400",
    group: "security",
  },
  study_sync: {
    label: "Study Sync",
    icon: Calculator,
    iconClass:
      "bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400",
    group: "security",
  },
  forum_post: {
    label: "Forum",
    icon: FolderKanban,
    iconClass:
      "bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400",
    group: "submissions",
  },
  forum_reply: {
    label: "Reply",
    icon: FolderKanban,
    iconClass:
      "bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400",
    group: "submissions",
  },
}

export function ProfileDashboard({
  initialUser,
  isAdmin = false,
  bookmarks,
  reports,
  contributions,
  activities,
  studyData,
  recentSubjects = [],
}: ProfileDashboardProps) {
  const [activeTab, setActiveTab] = useState<DashboardTab>("dashboard")
  const [activityFilter, setActivityFilter] = useState<
    "all" | "security" | "saved" | "submissions"
  >("all")
  const [savedBookmarks, setSavedBookmarks] = useState(bookmarks)
  const [removingHref, setRemovingHref] = useState<string | null>(null)
  const [activityList, setActivityList] = useState(activities)
  const [signingOut, setSigningOut] = useState(false)
  const [confirmDeactivate, setConfirmDeactivate] = useState(false)
  const [deactivating, setDeactivating] = useState(false)

  const handleLogout = async () => {
    setSigningOut(true)
    try {
      await fetch("/api/auth/logout", { method: "POST" })
      window.location.href = "/"
    } catch {
      setSigningOut(false)
    }
  }

  const handleRemoveBookmark = async (item: {
    kind: string
    title: string
    code?: string
    href: string
  }) => {
    setRemovingHref(item.href)
    try {
      const res = await fetch("/api/bookmarks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item),
      })
      const data = await res.json()
      if (res.ok && data?.success && data.saved === false) {
        setSavedBookmarks((prev) => prev.filter((b) => b.href !== item.href))
        setActivityList((prev) => [
          {
            _id: `rem-${Date.now()}`,
            action: "bookmark_remove",
            title: `Removed ${item.code ? `${item.code} · ` : ""}${item.title}`,
            detail: item.kind === "subject" ? "Subject bookmark" : "Question paper bookmark",
            href: item.href,
            createdAt: new Date().toISOString(),
          },
          ...prev,
        ])
      }
    } catch {
      // ignore transient error
    } finally {
      setRemovingHref(null)
    }
  }

  const handleDeactivate = async () => {
    setDeactivating(true)
    try {
      const res = await fetch("/api/profile", { method: "DELETE" })
      if (res.ok) {
        window.location.href = "/"
        return
      }
    } catch {
      // ignore
    }
    setDeactivating(false)
  }

  const filteredActivities = useMemo(() => {
    if (activityFilter === "all") return activityList
    return activityList.filter(
      (a) => ACTION_META[a.action]?.group === activityFilter
    )
  }, [activityList, activityFilter])

  const navItems: {
    id: DashboardTab
    label: string
    icon: React.ComponentType<{ className?: string }>
    count?: number
  }[] = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    {
      id: "activity",
      label: "Activity",
      icon: History,
      count: activityList.length,
    },
    {
      id: "saved",
      label: "Saved",
      icon: Bookmark,
      count: savedBookmarks.length,
    },
    {
      id: "submissions",
      label: "Submissions",
      icon: FolderKanban,
      count: contributions.length + reports.length,
    },
    {
      id: "account",
      label: "Account & Data",
      icon: Database,
    },
  ]

  const renderActivityRow = (entry: ActivityEntry) => {
    const meta = ACTION_META[entry.action] || ACTION_META.profile_update
    const Icon = meta.icon
    return (
      <div
        key={entry._id}
        className="flex items-start justify-between gap-3 p-4 rounded-2xl bg-gray-50/70 dark:bg-zinc-900/50 border border-gray-200/70 dark:border-zinc-800/80"
      >
        <div className="flex items-start gap-3 min-w-0">
          <span className={`p-2 rounded-xl shrink-0 mt-0.5 ${meta.iconClass}`}>
            <Icon className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white dark:bg-zinc-800 border border-gray-200/80 dark:border-zinc-700 text-gray-600 dark:text-gray-300">
                {meta.label}
              </span>
              <span className="text-[11px] text-gray-400 dark:text-gray-500">
                {new Date(entry.createdAt).toLocaleString("en-US", {
                  month: "short",
                  day: "numeric",
                  hour: "numeric",
                  minute: "2-digit",
                })}
              </span>
            </div>
            <p className="mt-1 text-sm font-semibold text-gray-900 dark:text-gray-100">
              {entry.title}
            </p>
            {entry.detail && (
              <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400 break-all">
                {entry.detail}
              </p>
            )}
          </div>
        </div>

        {entry.href && (
          <Link
            href={entry.href}
            aria-label={`Open ${entry.title}`}
            className="p-2 rounded-xl text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-white dark:hover:bg-zinc-800 transition-colors shrink-0"
          >
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        )}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Sidebar */}
      <aside className="lg:col-span-4 xl:col-span-3 lg:sticky lg:top-24">
        <div className="p-4 sm:p-5 rounded-3xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] shadow-sm space-y-5">
          {/* Mini User Header */}
          <div className="flex items-center gap-3 pb-4 border-b border-gray-100 dark:border-zinc-800/80">
            {initialUser.picture ? (
              <img
                src={initialUser.picture}
                alt={initialUser.name}
                className="h-11 w-11 rounded-2xl object-cover border border-gray-200 dark:border-zinc-700 shrink-0"
              />
            ) : (
              <div className="h-11 w-11 rounded-2xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold shrink-0">
                {(initialUser.name || initialUser.email)
                  .charAt(0)
                  .toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <p className="text-sm font-bold text-gray-900 dark:text-gray-50 truncate">
                {initialUser.name || "Student"}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                {initialUser.email}
              </p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav
            aria-label="Profile navigation"
            className="flex lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0"
          >
            {navItems.map((item) => {
              const Icon = item.icon
              const active = activeTab === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer shrink-0 lg:w-full ${
                    active
                      ? "bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400"
                      : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-zinc-900/60 hover:text-gray-900 dark:hover:text-gray-100"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {typeof item.count === "number" && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-mono ${
                        active
                          ? "bg-indigo-100 dark:bg-indigo-500/25 text-indigo-700 dark:text-indigo-300"
                          : "bg-gray-100 dark:bg-zinc-800 text-gray-500 dark:text-gray-400"
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              )
            })}
          </nav>

          {/* Department Shortcut + Admin + Sign Out */}
          <div className="pt-3 border-t border-gray-100 dark:border-zinc-800/80 flex lg:flex-col gap-2">
            {isAdmin && (
              <Link
                href="/admin"
                className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl text-xs font-semibold bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-500/30 hover:bg-indigo-100 dark:hover:bg-indigo-500/25 transition-colors"
              >
                <span className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4" />
                  <span>Admin Panel</span>
                </span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            )}

            {(() => {
              const deptConfig = resolveDepartmentConfig(initialUser.department)
              if (!deptConfig) return null
              return (
                <Link
                  href={`/department/${deptConfig.slug}`}
                  className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl text-xs font-semibold bg-gray-50 dark:bg-zinc-900/60 text-gray-700 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <GraduationCap className="h-4 w-4 text-indigo-500" />
                    <span>
                      My {deptConfig.fullName} ({deptConfig.shortName})
                    </span>
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              )
            })()}

            <button
              type="button"
              onClick={handleLogout}
              disabled={signingOut}
              className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50/70 dark:hover:bg-red-500/10 transition-colors cursor-pointer"
            >
              <LogOut className="h-4 w-4 shrink-0" />
              <span>{signingOut ? "Signing out..." : "Sign out"}</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="lg:col-span-8 xl:col-span-9 space-y-6">
        {activeTab === "dashboard" && (
          <>
            {/* Quick Stat Pills */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              {[
                {
                  label: "Saved",
                  value: savedBookmarks.length,
                  tab: "saved" as DashboardTab,
                },
                {
                  label: "Contributions",
                  value: contributions.length,
                  tab: "submissions" as DashboardTab,
                },
                {
                  label: "Reports",
                  value: reports.length,
                  tab: "submissions" as DashboardTab,
                },
                {
                  label: "Activities",
                  value: activityList.length,
                  tab: "activity" as DashboardTab,
                },
              ].map((stat) => (
                <button
                  key={stat.label}
                  type="button"
                  onClick={() => setActiveTab(stat.tab)}
                  className="p-4 rounded-2xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] hover:border-indigo-300 dark:hover:border-indigo-500/50 text-left transition-colors cursor-pointer"
                >
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                    {stat.label}
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-gray-900 dark:text-gray-50 tabular-nums">
                    {stat.value}
                  </p>
                </button>
              ))}
            </div>

            {/* Profile Preferences Form */}
            <ProfileForm initialUser={initialUser} />

            {/* Cloud Study Stats */}
            <section className="p-6 rounded-3xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-zinc-800/80">
                <h2 className="text-base font-bold text-gray-900 dark:text-gray-50">
                  Synced Study Tools
                </h2>
                <span className="text-[11px] text-gray-400">
                  {studyData?.updatedAt
                    ? `Synced ${new Date(studyData.updatedAt).toLocaleDateString()}`
                    : "Sync from calculators"}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Link
                  href="/tools/cgpa-calculator"
                  className="p-4 rounded-2xl bg-gray-50/70 dark:bg-zinc-900/50 border border-gray-200/70 dark:border-zinc-800 hover:border-indigo-400 transition-colors flex items-center justify-between"
                >
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Saved CGPA
                    </p>
                    <p className="text-xl font-extrabold text-gray-900 dark:text-gray-50 mt-0.5">
                      {typeof studyData?.cgpaValue === "number"
                        ? studyData.cgpaValue.toFixed(2)
                        : "—"}
                    </p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-gray-400" />
                </Link>
                <Link
                  href="/tools/attendance"
                  className="p-4 rounded-2xl bg-gray-50/70 dark:bg-zinc-900/50 border border-gray-200/70 dark:border-zinc-800 hover:border-indigo-400 transition-colors flex items-center justify-between"
                >
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Saved Attendance
                    </p>
                    <p className="text-xl font-extrabold text-gray-900 dark:text-gray-50 mt-0.5">
                      {typeof studyData?.attendancePercentage === "number"
                        ? `${studyData.attendancePercentage.toFixed(1)}%`
                        : "—"}
                    </p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-gray-400" />
                </Link>
              </div>
            </section>

            {/* Recently Viewed Subjects */}
            {recentSubjects.length > 0 && (
              <section className="p-6 rounded-3xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] shadow-sm space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-zinc-800/80">
                  <h2 className="text-base font-bold text-gray-900 dark:text-gray-50">
                    Continue Studying
                  </h2>
                  <span className="text-[11px] text-gray-400">
                    Recently viewed subjects
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {recentSubjects.slice(0, 4).map((sub) => (
                    <Link
                      key={sub.slug}
                      href={`/subject/${sub.slug}`}
                      className="group flex items-center justify-between gap-2.5 p-3.5 rounded-2xl bg-gray-50/70 dark:bg-zinc-900/50 border border-gray-200/70 dark:border-zinc-800 hover:border-indigo-400 transition-colors"
                    >
                      <div className="min-w-0">
                        <span className="inline-block font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 mb-1">
                          {sub.code}
                        </span>
                        <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 truncate">
                          {sub.name}
                        </p>
                      </div>
                      <ArrowUpRight className="h-4 w-4 text-gray-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 shrink-0" />
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* Recent Activity Preview */}
            <section className="p-6 rounded-3xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-zinc-800/80">
                <h2 className="text-base font-bold text-gray-900 dark:text-gray-50">
                  Recent Account Activity
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab("activity")}
                  className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                >
                  View all →
                </button>
              </div>
              {activityList.length > 0 ? (
                <div className="space-y-2.5">
                  {activityList.slice(0, 3).map(renderActivityRow)}
                </div>
              ) : (
                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                  No activity recorded yet.
                </p>
              )}
            </section>
          </>
        )}

        {activeTab === "activity" && (
          <section className="p-6 sm:p-7 rounded-3xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] shadow-sm space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-gray-100 dark:border-zinc-800/80">
              <div>
                <h2 className="text-lg font-bold text-gray-900 dark:text-gray-50">
                  Account Activity Log
                </h2>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  Logins, profile updates, saved bookmarks, and submissions.
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: "all", label: "All" },
                  { id: "security", label: "Logins & Profile" },
                  { id: "saved", label: "Saved" },
                  { id: "submissions", label: "Submissions" },
                ].map((f) => {
                  const active = activityFilter === f.id
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setActivityFilter(f.id as any)}
                      className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                        active
                          ? "bg-indigo-600 text-white border-indigo-600 dark:bg-indigo-500 dark:border-indigo-500"
                          : "bg-gray-50 dark:bg-zinc-900 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-zinc-800 hover:border-indigo-400"
                      }`}
                    >
                      {f.label}
                    </button>
                  )
                })}
              </div>
            </div>

            {filteredActivities.length > 0 ? (
              <div className="space-y-2.5">
                {filteredActivities.map(renderActivityRow)}
              </div>
            ) : (
              <p className="text-sm text-gray-500 dark:text-gray-400 py-6 text-center">
                No activity in this category yet.
              </p>
            )}
          </section>
        )}

        {activeTab === "saved" && (
          <section className="p-6 sm:p-7 rounded-3xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-zinc-800/80">
              <h2 className="text-lg font-bold text-gray-900 dark:text-gray-50">
                Saved Subjects &amp; Papers
              </h2>
              <span className="text-xs font-mono text-gray-500 dark:text-gray-400">
                {savedBookmarks.length} saved
              </span>
            </div>

            {savedBookmarks.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {savedBookmarks.map((item) => (
                  <div
                    key={item.href}
                    className="group flex items-center justify-between gap-2 p-4 rounded-2xl bg-gray-50/70 dark:bg-zinc-900/50 border border-gray-200/70 dark:border-zinc-800 hover:border-indigo-400 transition-colors"
                  >
                    <Link href={item.href} className="min-w-0 flex-1">
                      {item.code && (
                        <span className="inline-block font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 mb-1">
                          {item.code}
                        </span>
                      )}
                      <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 truncate">
                        {item.title}
                      </p>
                    </Link>
                    <div className="flex items-center gap-1 shrink-0">
                      <Link
                        href={item.href}
                        aria-label={`Open ${item.title}`}
                        className="p-2 rounded-xl text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-white dark:hover:bg-zinc-800 transition-colors"
                      >
                        <ArrowUpRight className="h-4 w-4" />
                      </Link>
                      <button
                        type="button"
                        disabled={removingHref === item.href}
                        onClick={() => handleRemoveBookmark(item)}
                        aria-label={`Remove ${item.title}`}
                        className="p-2 rounded-xl text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors cursor-pointer disabled:opacity-40"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500 dark:text-gray-400 py-6 text-center">
                No saved items yet. Click <strong>Save</strong> on any subject
                page to bookmark it here.
              </p>
            )}
          </section>
        )}

        {activeTab === "submissions" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <section className="p-6 rounded-3xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-zinc-800/80">
                <h2 className="text-base font-bold text-gray-900 dark:text-gray-50">
                  My Contributions
                </h2>
                <Link
                  href="/contribute"
                  className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  + New
                </Link>
              </div>

              {contributions.length > 0 ? (
                <div className="space-y-2.5">
                  {contributions.map((c) => (
                    <div
                      key={c.submissionId}
                      className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-gray-50/70 dark:bg-zinc-900/50 border border-gray-200/60 dark:border-zinc-800"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-mono font-bold text-gray-800 dark:text-gray-200 truncate">
                          {c.subjectCode} · {c.subjectName}
                        </p>
                        <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">
                          {c.submissionId}
                        </p>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border capitalize shrink-0 ${
                          STATUS_PILL[c.status] || STATUS_PILL.pending
                        }`}
                      >
                        {c.status}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  No study material submissions yet.
                </p>
              )}
            </section>

            <section className="p-6 rounded-3xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-zinc-800/80">
                <h2 className="text-base font-bold text-gray-900 dark:text-gray-50">
                  My Issue Reports
                </h2>
                <Link
                  href="/report"
                  className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  + Report
                </Link>
              </div>

              {reports.length > 0 ? (
                <div className="space-y-2.5">
                  {reports.map((r) => (
                    <Link
                      key={r.ticketId}
                      href={`/report/status?ticketId=${r.ticketId}`}
                      className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-gray-50/70 dark:bg-zinc-900/50 border border-gray-200/60 dark:border-zinc-800 hover:border-indigo-400 transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-mono font-bold text-gray-800 dark:text-gray-200">
                          {r.ticketId}
                        </p>
                        <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5 capitalize">
                          {r.category.replace("_", " ")} ·{" "}
                          {new Date(r.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border capitalize shrink-0 ${
                          STATUS_PILL[r.status] || STATUS_PILL.pending
                        }`}
                      >
                        {r.status.replace("_", " ")}
                      </span>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  No issue reports submitted with this email.
                </p>
              )}
            </section>
          </div>
        )}

        {activeTab === "account" && (
          <div className="space-y-6">
            <section className="p-6 sm:p-7 rounded-3xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] shadow-sm space-y-4">
              <h2 className="text-lg font-bold text-gray-900 dark:text-gray-50">
                Sign-In Method
              </h2>
              <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                Your Arivon account uses <strong>Google Sign-In only</strong>—no separate password is stored on our servers.
              </p>
              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200/70 dark:border-emerald-500/30 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                <ShieldCheck className="h-4 w-4" />
                Connected via Google ({initialUser.email})
              </div>
            </section>

            <section className="p-6 sm:p-7 rounded-3xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] shadow-sm space-y-4">
              <h2 className="text-lg font-bold text-gray-900 dark:text-gray-50">
                Export Your Data
              </h2>
              <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                Download a JSON copy of your profile preferences, saved bookmarks, study stats, reports, contributions, and activity log.
              </p>
              <a
                href="/api/profile/export"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold transition-colors"
              >
                <Download className="h-4 w-4" />
                Download Account JSON
              </a>
            </section>

            <section className="p-6 sm:p-7 rounded-3xl border border-red-200/80 dark:border-red-500/30 bg-red-50/40 dark:bg-red-500/5 shadow-sm space-y-4">
              <h2 className="text-lg font-bold text-red-700 dark:text-red-400">
                Deactivate Account
              </h2>
              <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                Deactivating signs you out and schedules your account for permanent deletion after 30 days. Signing back in with Google within 30 days automatically reactivates your account.
              </p>

              {!confirmDeactivate ? (
                <button
                  type="button"
                  onClick={() => setConfirmDeactivate(true)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-red-300 dark:border-red-500/40 text-red-700 dark:text-red-300 hover:bg-red-100/70 dark:hover:bg-red-500/15 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                >
                  <AlertTriangle className="h-4 w-4" />
                  Deactivate My Account
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={deactivating}
                    onClick={handleDeactivate}
                    className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
                  >
                    {deactivating ? "Deactivating..." : "Confirm Deactivation"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeactivate(false)}
                    className="px-4 py-2 rounded-xl border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-semibold text-gray-700 dark:text-gray-300 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  )
}
