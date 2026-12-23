'use client'

import React, { useEffect, useState } from "react"
import Link from "next/link"
import { History, ArrowUpRight, X } from "lucide-react"
import {
  RECENT_SUBJECTS_STORAGE_KEY,
  type RecentSubjectEntry,
} from "@/components/shared/RecentSubjectTracker"

export function ContinueStudyingSection() {
  const [items, setItems] = useState<RecentSubjectEntry[]>([])

  useEffect(() => {
    let localItems: RecentSubjectEntry[] = []
    try {
      const raw = localStorage.getItem(RECENT_SUBJECTS_STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw)
        if (Array.isArray(parsed)) {
          localItems = parsed
          setItems(parsed.slice(0, 5))
        }
      }
    } catch {
      // ignore
    }

    fetch("/api/recent-subjects", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data?.authenticated && Array.isArray(data.recentSubjects) && data.recentSubjects.length > 0) {
          const map = new Map<string, RecentSubjectEntry>()
          for (const entry of [...data.recentSubjects, ...localItems]) {
            if (!entry?.slug) continue
            const prev = map.get(entry.slug)
            if (
              !prev ||
              new Date(entry.viewedAt || 0).getTime() >
                new Date(prev.viewedAt || 0).getTime()
            ) {
              map.set(entry.slug, entry)
            }
          }
          const merged = Array.from(map.values())
            .sort(
              (a, b) =>
                new Date(b.viewedAt || 0).getTime() -
                new Date(a.viewedAt || 0).getTime()
            )
            .slice(0, 5)
          setItems(merged)
        }
      })
      .catch(() => {})
  }, [])

  const handleClear = () => {
    try {
      localStorage.removeItem(RECENT_SUBJECTS_STORAGE_KEY)
    } catch {
      // ignore
    }
    setItems([])
  }

  if (items.length === 0) return null

  return (
    <section
      aria-label="Continue Studying"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-2 w-full"
    >
      <div className="p-4 sm:p-5 rounded-3xl border border-gray-200/80 dark:border-zinc-800 bg-gray-50/70 dark:bg-[#141416]/70 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-gray-700 dark:text-gray-200">
              Continue Studying
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClear}
            aria-label="Clear recent subjects"
            className="inline-flex items-center gap-1 text-[11px] font-medium text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
            Clear
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          {items.map((sub) => (
            <Link
              key={sub.slug}
              href={`/subject/${sub.slug}`}
              className="group flex items-center justify-between gap-2.5 p-3 rounded-2xl bg-white dark:bg-[#18181B] border border-gray-200/80 dark:border-zinc-800 hover:border-indigo-400 dark:hover:border-indigo-500/60 transition-all"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300">
                    {sub.code}
                  </span>
                  {sub.department && (
                    <span className="text-[10px] text-gray-400 font-medium">
                      {sub.department}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs font-semibold text-gray-900 dark:text-gray-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 truncate">
                  {sub.name}
                </p>
              </div>
              <ArrowUpRight className="h-3.5 w-3.5 text-gray-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 shrink-0" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
