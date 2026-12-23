'use client'

import React, { useState, useEffect } from "react"
import { Bookmark } from "lucide-react"

const LOCAL_BOOKMARKS_KEY = "arivon_saved_bookmarks"

export interface LocalBookmark {
  kind: "subject" | "qp"
  title: string
  code?: string
  href: string
  savedAt: string
}

interface BookmarkButtonProps {
  kind: "subject" | "qp"
  title: string
  code?: string
  href: string
  compact?: boolean
}

function readLocalBookmarks(): LocalBookmark[] {
  try {
    const raw = localStorage.getItem(LOCAL_BOOKMARKS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeLocalBookmarks(items: LocalBookmark[]) {
  try {
    localStorage.setItem(LOCAL_BOOKMARKS_KEY, JSON.stringify(items.slice(0, 50)))
  } catch {
    // Ignore storage quota errors
  }
}

export function BookmarkButton({
  kind,
  title,
  code = "",
  href,
  compact = false,
}: BookmarkButtonProps) {
  const [saved, setSaved] = useState(false)
  const [isAuthed, setIsAuthed] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let active = true
    const local = readLocalBookmarks()
    if (local.some((b) => b.href === href)) {
      setSaved(true)
    }

    fetch("/api/bookmarks", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (!active) return
        if (data?.authenticated) {
          setIsAuthed(true)
          const serverBookmarks: LocalBookmark[] = data.bookmarks || []
          setSaved(serverBookmarks.some((b) => b.href === href))
        }
      })
      .catch(() => {})

    return () => {
      active = false
    }
  }, [href])

  const handleToggle = async () => {
    if (busy) return
    const nextSaved = !saved
    setSaved(nextSaved)

    // Always update localStorage so guest & offline state stays in sync
    const local = readLocalBookmarks().filter((b) => b.href !== href)
    if (nextSaved) {
      local.unshift({
        kind,
        title,
        code,
        href,
        savedAt: new Date().toISOString(),
      })
    }
    writeLocalBookmarks(local)

    if (!isAuthed) return

    setBusy(true)
    try {
      const res = await fetch("/api/bookmarks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, title, code, href }),
      })
      const data = await res.json()
      if (res.ok && typeof data.saved === "boolean") {
        setSaved(data.saved)
      }
    } catch {
      // Keep optimistic state
    } finally {
      setBusy(false)
    }
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${title} from saved` : `Save ${title}`}
      title={saved ? "Saved — click to remove" : "Save bookmark"}
      className={`inline-flex items-center gap-1.5 rounded-full border text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
        compact ? "h-8 px-2.5" : "h-8 px-3.5"
      } ${
        saved
          ? "border-amber-300 dark:border-amber-500/40 bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300"
          : "border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-900 text-gray-600 dark:text-gray-300 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400"
      }`}
    >
      <Bookmark className={`h-3.5 w-3.5 ${saved ? "fill-current" : ""}`} />
      {!compact && <span>{saved ? "Saved" : "Save"}</span>}
    </button>
  )
}
