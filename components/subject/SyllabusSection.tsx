'use client'

import React, { useState, useEffect, useMemo } from "react"
import Markdown from "react-markdown"
import remarkGfm from "remark-gfm"
import { BookOpen, CheckCircle2, Circle, RotateCcw, Printer } from "lucide-react"

interface SyllabusSectionProps {
  syllabusMarkdown?: string
  subjectSlug?: string
}

interface ParsedUnit {
  id: string
  title: string
}

function normalizeMarkdown(raw: string): string {
  // Handle escaped "\n" sequences if stored literally in MongoDB
  return raw.replace(/\\r\\n/g, "\n").replace(/\\n/g, "\n").trim()
}

function parseUnitHeadings(markdown: string): ParsedUnit[] {
  const lines = markdown.split(/\r?\n/)
  const units: ParsedUnit[] = []
  for (const rawLine of lines) {
    const line = rawLine.trim()
    const headingMatch = line.match(/^#{1,3}\s+(.+)$/)
    const boldUnitMatch = line.match(/^\*\*(UNIT\s+[IVX\d]+[^*]*)\*\*$/i)
    const matchedTitle = headingMatch?.[1] || boldUnitMatch?.[1]
    if (matchedTitle) {
      const title = matchedTitle.replace(/\*\*/g, "").trim()
      if (/unit\b/i.test(title) || units.length < 8) {
        units.push({
          id: `unit-${units.length + 1}`,
          title,
        })
      }
    }
  }
  return units.slice(0, 10)
}

export function SyllabusSection({
  syllabusMarkdown,
  subjectSlug = "default",
}: SyllabusSectionProps) {
  const normalized = useMemo(
    () => (syllabusMarkdown ? normalizeMarkdown(syllabusMarkdown) : ""),
    [syllabusMarkdown]
  )

  const units = useMemo(
    () => (normalized ? parseUnitHeadings(normalized) : []),
    [normalized]
  )

  const storageKey = `arivon_syllabus_progress_${subjectSlug}`
  const [completedIds, setCompletedIds] = useState<string[]>([])

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey)
      if (raw) {
        const parsed = JSON.parse(raw)
        if (Array.isArray(parsed)) setCompletedIds(parsed)
      }
    } catch {
      // Ignore storage errors
    }
  }, [storageKey])

  const toggleUnit = (id: string) => {
    setCompletedIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id]
      try {
        localStorage.setItem(storageKey, JSON.stringify(next))
      } catch {
        // Ignore storage errors
      }
      return next
    })
  }

  const resetProgress = () => {
    setCompletedIds([])
    try {
      localStorage.removeItem(storageKey)
    } catch {
      // Ignore
    }
  }

  const handlePrint = () => {
    if (typeof window === "undefined") return
    document.body.classList.add("printing-syllabus")
    const cleanup = () => {
      document.body.classList.remove("printing-syllabus")
      window.removeEventListener("afterprint", cleanup)
    }
    window.addEventListener("afterprint", cleanup)
    window.print()
    // Fallback cleanup for browsers where afterprint may not fire
    setTimeout(cleanup, 1500)
  }

  if (!normalized) {
    return (
      <div
        id="no-syllabus-box"
        className="text-center py-12 px-6 border border-dashed border-gray-300 dark:border-zinc-800 rounded-2xl bg-gray-50/60 dark:bg-[#161618] select-none text-xs sm:text-sm text-gray-500 dark:text-gray-400 flex flex-col items-center justify-center gap-2"
      >
        <BookOpen className="h-6 w-6 text-gray-400" />
        <span>
          Syllabus coming soon. Check back shortly for unit descriptions.
        </span>
      </div>
    )
  }

  const completedCount = units.filter((u) => completedIds.includes(u.id)).length
  const progressPct =
    units.length > 0 ? Math.round((completedCount / units.length) * 100) : 0

  const sourceUrl = `https://www.myarivon.in/subject/${subjectSlug}`

  return (
    <div
      id="subject-syllabus-display"
      className="relative p-5 sm:p-7 rounded-2xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] shadow-sm transition-colors duration-200 space-y-5"
    >
      {/* Subtle Repeating Diagonal Watermark (Print / PDF only) */}
      <div
        aria-hidden="true"
        className="print-watermark hidden select-none"
      >
        <span
          style={{
            transform: "rotate(-32deg)",
            fontSize: "48px",
            fontWeight: 800,
            letterSpacing: "0.08em",
            color: "rgba(79, 70, 229, 0.08)",
            whiteSpace: "nowrap",
          }}
        >
          Arivon · myarivon.in
        </span>
      </div>

      <div className="print-content-layer space-y-5">
        {/* Branded Print Header with Clickable Hyperlink (Print / PDF only) */}
        <div className="print-only-flex hidden items-center justify-between gap-4 border-b-2 border-indigo-600 pb-3 mb-2">
          <div>
            <p className="text-lg font-extrabold tracking-tight text-gray-900">
              Arivon — Anna University Syllabus
            </p>
            <a
              href={sourceUrl}
              className="text-xs font-medium text-indigo-700 underline"
            >
              {sourceUrl}
            </a>
          </div>
          <p className="text-[11px] font-mono text-gray-500">
            myarivon.in
          </p>
        </div>

        {/* Screen Header */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 dark:border-zinc-800/80 pb-4">
          <div className="flex items-center gap-3">
            <span className="p-2 bg-indigo-50 dark:bg-indigo-500/15 rounded-xl text-indigo-600 dark:text-indigo-400">
              <BookOpen className="h-4 w-4" />
            </span>
            <div>
              <h3 className="font-bold text-base sm:text-lg text-gray-900 dark:text-gray-50 tracking-tight">
                Syllabus Unit-Wise Breakdown
              </h3>
              {units.length > 0 && (
                <p className="text-[11px] font-mono font-semibold text-indigo-600 dark:text-indigo-400">
                  {completedCount}/{units.length} units revised ({progressPct}%)
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-900 text-xs font-medium text-gray-700 dark:text-gray-300 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              Print / PDF
            </button>

            {completedCount > 0 && (
              <button
                type="button"
                onClick={resetProgress}
                title="Reset checklist progress"
                className="h-8 w-8 rounded-lg border border-gray-200 dark:border-zinc-700 flex items-center justify-center text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Interactive Progress Checklist (hidden on print) */}
        {units.length > 0 && (
          <div className="no-print p-3.5 sm:p-4 rounded-2xl bg-gray-50/80 dark:bg-zinc-900/50 border border-gray-200/70 dark:border-zinc-800/80 space-y-3">
          <div className="h-2 w-full rounded-full bg-gray-200 dark:bg-zinc-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="flex flex-wrap gap-1.5 sm:gap-2">
            {units.map((unit) => {
              const checked = completedIds.includes(unit.id)
              return (
                <button
                  key={unit.id}
                  type="button"
                  onClick={() => toggleUnit(unit.id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full text-[11px] sm:text-xs font-medium border transition-colors cursor-pointer text-left ${
                    checked
                      ? "bg-emerald-50 dark:bg-emerald-500/15 border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300"
                      : "bg-white dark:bg-zinc-900 border-gray-200 dark:border-zinc-800 text-gray-700 dark:text-gray-300 hover:border-indigo-400"
                  }`}
                >
                  {checked ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                  ) : (
                    <Circle className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                  )}
                  <span className="truncate max-w-[200px] sm:max-w-[240px]">
                    {unit.title}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Enhanced GFM Markdown Renderer */}
      <div className="markdown-body text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
        <Markdown
          remarkPlugins={[remarkGfm]}
          components={{
            h1: ({ ...props }) => (
              <h2
                className="text-base sm:text-lg font-extrabold text-gray-900 dark:text-gray-50 mt-6 mb-3 pb-2 border-b border-gray-200/80 dark:border-zinc-800"
                {...props}
              />
            ),
            h2: ({ ...props }) => (
              <h3
                className="text-base sm:text-lg font-extrabold text-indigo-700 dark:text-indigo-300 bg-indigo-50/70 dark:bg-indigo-500/10 border-l-4 border-indigo-500 px-3.5 py-2.5 rounded-r-xl mt-6 mb-3 tracking-tight"
                {...props}
              />
            ),
            h3: ({ ...props }) => (
              <h4
                className="text-base sm:text-[17px] font-bold text-gray-900 dark:text-gray-100 mt-5 mb-2 flex items-center gap-2 tracking-tight"
                {...props}
              />
            ),
            h4: ({ ...props }) => (
              <h5
                className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mt-4 mb-1.5"
                {...props}
              />
            ),
            p: ({ ...props }) => (
              <p className="mb-3 leading-relaxed text-gray-700 dark:text-gray-300" {...props} />
            ),
            strong: ({ ...props }) => (
              <strong className="font-semibold text-gray-900 dark:text-gray-100" {...props} />
            ),
            ul: ({ ...props }) => (
              <ul className="list-disc pl-5 space-y-1.5 mb-4 marker:text-indigo-500" {...props} />
            ),
            ol: ({ ...props }) => (
              <ol className="list-decimal pl-5 space-y-1.5 mb-4 marker:text-indigo-500 marker:font-semibold" {...props} />
            ),
            li: ({ ...props }) => (
              <li className="leading-relaxed pl-0.5" {...props} />
            ),
            blockquote: ({ ...props }) => (
              <blockquote
                className="border-l-3 border-indigo-400 bg-gray-50 dark:bg-zinc-900/60 px-4 py-2.5 rounded-r-xl my-4 text-xs sm:text-sm italic text-gray-600 dark:text-gray-300"
                {...props}
              />
            ),
            hr: () => (
              <hr className="my-6 border-gray-200 dark:border-zinc-800" />
            ),
            table: ({ ...props }) => (
              <div className="my-4 overflow-x-auto rounded-xl border border-gray-200 dark:border-zinc-800">
                <table className="w-full text-left border-collapse text-xs sm:text-sm" {...props} />
              </div>
            ),
            thead: ({ ...props }) => (
              <thead className="bg-gray-50 dark:bg-zinc-900 text-gray-700 dark:text-gray-200 font-semibold border-b border-gray-200 dark:border-zinc-800" {...props} />
            ),
            th: ({ ...props }) => (
              <th className="px-3.5 py-2.5 whitespace-nowrap" {...props} />
            ),
            td: ({ ...props }) => (
              <td className="px-3.5 py-2.5 border-t border-gray-100 dark:border-zinc-800/80" {...props} />
            ),
            code: ({ ...props }) => (
              <code
                className="px-1.5 py-0.5 rounded bg-gray-100 dark:bg-zinc-800 text-indigo-600 dark:text-indigo-300 font-mono text-xs"
                {...props}
              />
            ),
            a: ({ ...props }) => (
              <a
                target="_blank"
                rel="noopener noreferrer"
                className="text-indigo-600 dark:text-indigo-400 underline underline-offset-2 hover:text-indigo-700"
                {...props}
              />
            ),
          }}
        >
          {normalized}
        </Markdown>
      </div>

      {/* Hyperlink Attribution Footer (Print / PDF only) */}
      <div className="print-only hidden border-t border-gray-300 pt-3 mt-6 text-center text-[11px] text-gray-600">
        Free Anna University Study Materials, Question Papers &amp; Notes —{" "}
        <a
          href="https://www.myarivon.in"
          className="font-semibold text-indigo-700 underline"
        >
          https://www.myarivon.in
        </a>
      </div>
      </div>
    </div>
  )
}
