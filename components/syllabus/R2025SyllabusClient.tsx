'use client'

import React, { useMemo, useState } from "react"
import Link from "next/link"
import { Search, Download, ExternalLink, ArrowUpRight, X } from "lucide-react"

export interface R2025Program {
  id: string
  degree: "B.E." | "B.Tech."
  shortCode: string
  name: string
  group: "computing" | "circuit" | "core"
  pdfUrl: string
  departmentSlug?: string
  iconName:
    | "Laptop"
    | "Globe"
    | "Cpu"
    | "Zap"
    | "Brain"
    | "Shield"
    | "Database"
    | "Settings"
    | "Building"
}

export function R2025SyllabusClient({
  programs,
  otherDegreesUrl,
  regulationLabel = "R2025",
}: {
  programs: R2025Program[]
  otherDegreesUrl: string
  regulationLabel?: string
}) {
  const [query, setQuery] = useState("")

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return programs
    return programs.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.shortCode.toLowerCase().includes(q) ||
        p.degree.toLowerCase().includes(q)
    )
  }, [programs, query])

  const regNumber = regulationLabel.replace(/\D/g, "") || "2025"

  return (
    <div className="max-w-4xl mx-auto rounded-2xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#141417] shadow-sm overflow-hidden">
      {/* Minimal Toolbar */}
      <div className="p-4 border-b border-gray-100 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
          <strong className="text-gray-900 dark:text-white font-semibold tabular-nums">
            {filtered.length}
          </strong>{" "}
          UG branches · Regulation {regNumber}
        </p>

        <div className="relative w-full sm:w-72">
          <Search className="h-4 w-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search branch..."
            className="w-full h-9 pl-9 pr-8 rounded-xl text-sm bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700/80 text-gray-900 dark:text-gray-50 placeholder:text-gray-400 focus:outline-none focus:border-indigo-500 transition-colors"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="p-1 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Clean Simple List */}
      {filtered.length === 0 ? (
        <div className="py-12 px-6 text-center text-sm text-gray-500 dark:text-gray-400">
          No matching branch found. Check{" "}
          <a
            href={otherDegreesUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-indigo-600 dark:text-indigo-400 font-semibold underline"
          >
            Other UG Degrees
          </a>{" "}
          below.
        </div>
      ) : (
        <div className="divide-y divide-gray-100 dark:divide-zinc-800/80">
          {filtered.map((prog) => (
            <div
              key={prog.id}
              className="px-4 sm:px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-gray-50/70 dark:hover:bg-white/[0.02] transition-colors"
            >
              <div className="min-w-0 flex items-center gap-3">
                <span className="shrink-0 w-20 text-center font-mono text-[11px] font-bold px-2 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300">
                  {prog.shortCode}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">
                    {prog.degree} {prog.name}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 sm:pl-2">
                {prog.departmentSlug && (
                  <Link
                    href={`/department/${prog.departmentSlug}?regulation=${regNumber}`}
                    className="inline-flex items-center gap-1 h-8 px-3 rounded-lg text-xs font-medium text-gray-600 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50/70 dark:hover:bg-indigo-500/10 transition-colors"
                  >
                    <span>Notes</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                )}
                <a
                  href={prog.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>PDF</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Simple Footer Link */}
      <div className="px-4 sm:px-6 py-3.5 border-t border-gray-100 dark:border-zinc-800 bg-gray-50/70 dark:bg-zinc-900/40 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-gray-500 dark:text-gray-400">
          Need another branch not listed above?
        </span>
        <a
          href={otherDegreesUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
        >
          <span>Other UG Degrees (Anna Univ Portal)</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </div>
  )
}
