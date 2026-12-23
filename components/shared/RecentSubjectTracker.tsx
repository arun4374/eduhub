'use client'

import { useEffect } from "react"

export interface RecentSubjectEntry {
  slug: string
  code: string
  name: string
  department?: string
  semester?: number | null
  viewedAt: string
}

export const RECENT_SUBJECTS_STORAGE_KEY = "arivon_recent_subjects"

export function RecentSubjectTracker({
  slug,
  code,
  name,
  department,
  semester,
}: {
  slug: string
  code: string
  name: string
  department?: string
  semester?: number
}) {
  useEffect(() => {
    const entry: RecentSubjectEntry = {
      slug,
      code,
      name,
      department: department || "",
      semester: typeof semester === "number" ? semester : null,
      viewedAt: new Date().toISOString(),
    }

    try {
      const raw = localStorage.getItem(RECENT_SUBJECTS_STORAGE_KEY)
      const parsed: RecentSubjectEntry[] = raw ? JSON.parse(raw) : []
      const filtered = Array.isArray(parsed)
        ? parsed.filter((item) => item.slug !== slug)
        : []
      const next = [entry, ...filtered].slice(0, 6)
      localStorage.setItem(RECENT_SUBJECTS_STORAGE_KEY, JSON.stringify(next))
    } catch {
      // ignore storage errors
    }

    fetch("/api/recent-subjects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(entry),
    }).catch(() => {})
  }, [slug, code, name, department, semester])

  return null
}
