'use client'

import React, { useState, useEffect, useMemo } from "react"
import Markdown from "react-markdown"
import { BookOpen, CheckCircle2, Circle, RotateCcw } from "lucide-react"

interface SyllabusSectionProps {
  syllabusMarkdown?: string
  subjectSlug?: string
}

interface ParsedUnit {
  id: string
  title: string
}

function parseUnitHeadings(markdown: string): ParsedUnit[] {
  const lines = markdown.split(/\r?\n/)
  const units: ParsedUnit[] = []
  for (const line of lines) {
    const match = line.match(/^#{2,3}\s+(.+)$/)
    if (match) {
      const title = match[1].trim()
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
  const units = useMemo(
    () => (syllabusMarkdown ? parseUnitHeadings(syllabusMarkdown) : []),
    [syllabusMarkdown]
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

  if (!syllabusMarkdown || !syllabusMarkdown.trim()) {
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

  return (
    <div
      id="subject-syllabus-display"
      className="p-6 sm:p-7 rounded-2xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] shadow-sm transition-colors duration-200 space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 dark:border-zinc-800/80 pb-4">
        <div className="flex items-center gap-3">
          <span className="p-2 bg-indigo-50 dark:bg-indigo-500/15 rounded-xl text-indigo-600 dark:text-indigo-400">
            <BookOpen className="h-4 w-4" />
          </span>
          <h3 className="font-bold text-base sm:text-lg text-gray-900 dark:text-gray-50 tracking-tight">
            Syllabus Unit-Wise Breakdown
          </h3>
        </div>

        {units.length > 0 && (
          <div className="flex items-center gap-2.5">
            <span className="text-xs font-mono font-semibold text-indigo-600 dark:text-indigo-400">
              {completedCount}/{units.length} covered ({progressPct}%)
            </span>
            {completedCount > 0 && (
              <button
                type="button"
                onClick={resetProgress}
                title="Reset progress"
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Interactive Progress Checklist */}
      {units.length > 0 && (
        <div className="p-4 rounded-2xl bg-gray-50/80 dark:bg-zinc-900/50 border border-gray-200/70 dark:border-zinc-800/80 space-y-3">
          <div className="h-2 w-full rounded-full bg-gray-200 dark:bg-zinc-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {units.map((unit) => {
              const checked = completedIds.includes(unit.id)
              return (
                <button
                  key={unit.id}
                  type="button"
                  onClick={() => toggleUnit(unit.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer text-left ${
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
                  <span className="truncate max-w-[220px]">{unit.title}</span>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Markdown Body */}
      <div className="markdown-body select-text prose prose-indigo max-w-none dark:prose-invert text-sm text-gray-600 dark:text-gray-400 space-y-4 leading-relaxed">
        <Markdown
          components={{
            h2: ({ ...props }) => (
              <h2
                className="text-base font-bold text-indigo-600 dark:text-indigo-400 mt-6 mb-2 select-text"
                {...props}
              />
            ),
            h3: ({ ...props }) => (
              <h3
                className="text-sm font-semibold text-gray-900 dark:text-gray-100 mt-4 mb-2 select-text"
                {...props}
              />
            ),
            ul: ({ ...props }) => (
              <ul
                className="list-disc pl-5 space-y-1.5 mb-4 select-text text-sm"
                {...props}
              />
            ),
            li: ({ ...props }) => (
              <li className="select-text leading-relaxed" {...props} />
            ),
            p: ({ ...props }) => (
              <p className="mb-3 select-text leading-relaxed" {...props} />
            ),
          }}
        >
          {syllabusMarkdown}
        </Markdown>
      </div>
    </div>
  )
}
