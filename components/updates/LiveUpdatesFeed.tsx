'use client'

import React, { useState, useMemo, useEffect, useCallback } from "react"
import {
  RefreshCw,
  ExternalLink,
  ChevronDown,
  AlertCircle,
  Inbox,
  Calendar,
} from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

export type UpdateType = "news" | "results" | "notes" | "exams" | "marks"

export interface LiveUpdateItem {
  _id: string
  title: string
  description?: string
  message?: string
  content?: string
  type: UpdateType | string
  imageUrl?: string
  link?: string
  isImportant?: boolean
  rawTimestamp?: string
  createdAt: string
}

const FILTER_TABS: { value: "all" | UpdateType; label: string }[] = [
  { value: "all", label: "All" },
  { value: "exams", label: "Exams" },
  { value: "results", label: "Results" },
  { value: "news", label: "News" },
  { value: "marks", label: "Marks" },
  { value: "notes", label: "Notes" },
]

const TYPE_BADGE_CLASSES: Record<UpdateType, string> = {
  exams:
    "bg-rose-50 text-rose-700 border-rose-200/70 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30",
  results:
    "bg-emerald-50 text-emerald-700 border-emerald-200/70 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30",
  news:
    "bg-indigo-50 text-indigo-700 border-indigo-200/70 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/30",
  marks:
    "bg-amber-50 text-amber-700 border-amber-200/70 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30",
  notes:
    "bg-sky-50 text-sky-700 border-sky-200/70 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30",
}

export function LiveUpdatesFeed({
  initialUpdates,
}: {
  initialUpdates: LiveUpdateItem[]
}) {
  const [updates, setUpdates] = useState<LiveUpdateItem[]>(initialUpdates)
  const [selectedType, setSelectedType] = useState<"all" | UpdateType>("all")
  const [openId, setOpenId] = useState<string | null>(
    initialUpdates[0]?._id ?? null
  )
  const [isRefreshing, setIsRefreshing] = useState(false)

  const fetchLatestUpdates = useCallback(async (showSpinner = false) => {
    if (showSpinner) setIsRefreshing(true)
    try {
      const res = await fetch("/api/updates?limit=30", { cache: "no-store" })
      const json = await res.json()
      if (res.ok && json.success && Array.isArray(json.data)) {
        const sorted = [...(json.data as LiveUpdateItem[])].sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        )
        setUpdates(sorted)
      }
    } catch (err) {
      console.error("Failed to refresh updates:", err)
    } finally {
      if (showSpinner) setIsRefreshing(false)
    }
  }, [])

  // Auto-refresh every 30 seconds while tab is visible (matches CDN s-maxage=30)
  useEffect(() => {
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") {
        fetchLatestUpdates(false)
      }
    }, 30000)

    return () => clearInterval(interval)
  }, [fetchLatestUpdates])

  const handleRefresh = () => {
    if (isRefreshing) return
    fetchLatestUpdates(true)
  }

  const filtered = useMemo(() => {
    if (selectedType === "all") return updates
    return updates.filter((u) => u.type === selectedType)
  }, [updates, selectedType])

  return (
    <div className="space-y-6">
      {/* Toolbar: Category Pills + Live Refresh */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {FILTER_TABS.map((tab) => {
            const active = selectedType === tab.value
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => setSelectedType(tab.value)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                  active
                    ? "bg-indigo-600 text-white border-indigo-600 dark:bg-indigo-500 dark:border-indigo-500"
                    : "bg-white dark:bg-[#161618] text-gray-600 dark:text-gray-400 border-gray-200 dark:border-zinc-800 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400"
                }`}
              >
                {tab.label}
              </button>
            )
          })}
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] text-gray-700 dark:text-gray-300 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer disabled:opacity-60"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`}
          />
          <span>{isRefreshing ? "Refreshing..." : "Refresh"}</span>
        </button>
      </div>

      {/* Updates List */}
      {filtered.length > 0 ? (
        <div className="space-y-3.5">
          {filtered.map((item) => {
            const isOpen = openId === item._id
            const badgeClass =
              TYPE_BADGE_CLASSES[item.type as UpdateType] || TYPE_BADGE_CLASSES.news
            const summaryText =
              item.description || item.message || item.content || ""
            const bodyText =
              item.content || item.message || item.description || ""
            const displayDate =
              item.rawTimestamp ||
              new Date(item.createdAt).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })

            return (
              <article
                key={item._id}
                className="rounded-3xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] overflow-hidden shadow-sm transition-colors"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() =>
                    setOpenId((prev) => (prev === item._id ? null : item._id))
                  }
                  className="w-full flex items-start justify-between gap-4 p-5 sm:p-6 text-left hover:bg-gray-50/70 dark:hover:bg-white/[0.025] transition-colors cursor-pointer"
                >
                  <div className="min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wide border ${badgeClass}`}
                      >
                        {item.type}
                      </span>

                      {item.isImportant && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200/80 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30">
                          <AlertCircle className="h-3 w-3" />
                          Important
                        </span>
                      )}

                      <span className="inline-flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                        <Calendar className="h-3 w-3" />
                        {displayDate}
                      </span>
                    </div>

                    <h2 className="text-base sm:text-lg font-bold text-gray-900 dark:text-gray-50 leading-snug">
                      {item.title}
                    </h2>
                    <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed line-clamp-2">
                      {summaryText}
                    </p>
                  </div>

                  <ChevronDown
                    className={`h-5 w-5 text-gray-400 shrink-0 mt-1 transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-indigo-600 dark:text-indigo-400" : ""
                    }`}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden border-t border-gray-100 dark:border-zinc-800/80"
                    >
                      <div className="p-5 sm:p-6 space-y-4 bg-gray-50/50 dark:bg-zinc-900/30">
                        {item.imageUrl && (
                          <div className="overflow-hidden rounded-2xl border border-gray-200 dark:border-zinc-800">
                            <img
                              src={item.imageUrl}
                              alt={item.title}
                              className="w-full max-h-72 object-cover"
                              loading="lazy"
                            />
                          </div>
                        )}

                        <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
                          {bodyText}
                        </p>

                        {item.link && (
                          <div>
                            <a
                              href={item.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white text-xs font-semibold transition-colors"
                            >
                              <span>Open Official Link</span>
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </article>
            )
          })}
        </div>
      ) : (
        <div className="text-center py-16 px-6 rounded-3xl border border-dashed border-gray-300 dark:border-zinc-800 bg-gray-50/70 dark:bg-[#161618]">
          <Inbox className="h-8 w-8 text-gray-400 mx-auto mb-3" />
          <h3 className="text-base font-bold text-gray-900 dark:text-gray-50">
            No live updates right now
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 max-w-sm mx-auto">
            {selectedType === "all"
              ? "Check back soon for Anna University exam schedules, results, and circular updates."
              : `No updates found under "${selectedType}". Try switching to All.`}
          </p>
        </div>
      )}
    </div>
  )
}
