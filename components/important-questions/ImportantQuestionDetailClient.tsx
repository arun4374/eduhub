'use client'

import React, { useState } from "react"
import {
  List,
  ChevronDown,
  ChevronUp,
  Printer,
  Share2,
  Copy,
  Check,
  Sparkles,
} from "lucide-react"

export function TableOfContents({
  entries,
}: {
  entries: { id: string; label: string }[]
}) {
  const [open, setOpen] = useState(true)
  if (entries.length === 0) return null

  return (
    <div className="rounded-xl border border-amber-200/80 dark:border-amber-500/30 bg-[#FEF6EC] dark:bg-amber-950/20 overflow-hidden print:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full px-4 py-3 flex items-center justify-between gap-2 text-left cursor-pointer"
      >
        <span className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-gray-900 dark:text-amber-100">
          <List className="h-4 w-4 text-amber-600 dark:text-amber-400" />
          <span>Contents</span>
        </span>
        {open ? (
          <ChevronUp className="h-4 w-4 text-amber-700 dark:text-amber-400" />
        ) : (
          <ChevronDown className="h-4 w-4 text-amber-700 dark:text-amber-400" />
        )}
      </button>

      {open && (
        <ul className="px-4 pb-3.5 pt-1 border-t border-amber-200/60 dark:border-amber-500/20 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5">
          {entries.map((entry, idx) => (
            <li key={entry.id}>
              <a
                href={`#${entry.id}`}
                className="text-xs sm:text-[13px] font-medium text-[#0077B6] dark:text-sky-400 hover:underline flex items-center gap-1.5"
              >
                <span className="font-mono text-[11px] text-amber-700/80 dark:text-amber-400/80">
                  {idx + 1}.
                </span>
                <span className="truncate">{entry.label}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export function QuestionText({ text }: { text: string }) {
  const trimmed = text.trim()
  const isVeryHigh = trimmed.endsWith("***")
  const isHigh = !isVeryHigh && trimmed.endsWith("**")
  const cleanText = isVeryHigh
    ? trimmed.slice(0, -3).trim()
    : isHigh
      ? trimmed.slice(0, -2).trim()
      : trimmed

  return (
    <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
      <span
        className={
          isVeryHigh || isHigh
            ? "font-semibold text-[#0A7E71] dark:text-teal-300"
            : "text-gray-800 dark:text-gray-200"
        }
      >
        {cleanText}
      </span>
      {(isVeryHigh || isHigh) && (
        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-teal-50 dark:bg-teal-500/15 text-teal-700 dark:text-teal-300 border border-teal-200/70 dark:border-teal-500/30">
          <Sparkles className="h-2.5 w-2.5" />
          {isVeryHigh ? "Most Important" : "High Priority"}
        </span>
      )}
    </span>
  )
}

export function ImportantActionBar({
  title,
  url,
}: {
  title: string
  url: string
}) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // ignore clipboard errors
    }
  }

  const handleShare = async () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title, url })
      } catch {
        // user cancelled
      }
    } else {
      handleCopy()
    }
  }

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`${title}\n${url}`)}`

  return (
    <div className="flex flex-wrap items-center gap-2 print:hidden">
      <button
        type="button"
        onClick={() => window.print()}
        className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-semibold text-gray-700 dark:text-gray-200 hover:border-indigo-400 cursor-pointer"
      >
        <Printer className="h-3.5 w-3.5" />
        <span>Print / PDF</span>
      </button>

      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
      >
        <span>WhatsApp</span>
      </a>

      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-semibold text-gray-700 dark:text-gray-200 hover:border-indigo-400 cursor-pointer"
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-emerald-500" />
            <span>Copied!</span>
          </>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5" />
            <span>Copy Link</span>
          </>
        )}
      </button>

      <button
        type="button"
        onClick={handleShare}
        className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-semibold text-gray-700 dark:text-gray-200 hover:border-indigo-400 cursor-pointer"
      >
        <Share2 className="h-3.5 w-3.5" />
        <span>Share</span>
      </button>
    </div>
  )
}
