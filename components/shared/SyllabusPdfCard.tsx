import React from "react"
import Link from "next/link"
import { BookOpen, ArrowUpRight } from "lucide-react"

interface SyllabusPdfCardProps {
  regulation?: string
  compact?: boolean
}

const REGULATIONS = [
  { id: "2025", label: "R2025", href: "/syllabus/r2025" },
  { id: "2021", label: "R2021", href: "/syllabus/r2021" },
  { id: "2017", label: "R2017", href: "/syllabus/r2017" },
]

export function SyllabusPdfCard({
  regulation = "2025",
  compact = false,
}: SyllabusPdfCardProps) {
  const activeReg = REGULATIONS.find((r) => r.id === regulation) || REGULATIONS[0]

  if (compact) {
    return (
      <div className="p-4 sm:p-5 rounded-2xl border border-emerald-200/80 dark:border-emerald-500/30 bg-emerald-50/50 dark:bg-emerald-500/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-bold text-gray-900 dark:text-white">
              Official Anna University Syllabus PDFs
            </h2>
            <p className="text-xs text-gray-600 dark:text-gray-300">
              Download complete UG curriculum &amp; syllabus PDFs by regulation.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {REGULATIONS.map((reg) => (
            <Link
              key={reg.id}
              href={reg.href}
              className="inline-flex items-center gap-1 h-9 px-3.5 rounded-xl bg-white dark:bg-zinc-900 border border-emerald-200 dark:border-emerald-500/30 text-xs font-bold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-600 hover:text-white dark:hover:bg-emerald-600 dark:hover:text-white transition-colors"
            >
              <span>{reg.label}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="p-5 rounded-2xl border border-emerald-200/80 dark:border-emerald-500/30 bg-emerald-50/50 dark:bg-emerald-500/10 space-y-3.5">
      <div className="flex items-start gap-3">
        <div className="h-9 w-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 mt-0.5">
          <BookOpen className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <h3 className="text-sm font-bold text-gray-900 dark:text-white">
            Full {activeReg.label} Syllabus PDF
          </h3>
          <p className="text-xs text-gray-600 dark:text-gray-300 mt-0.5 leading-snug">
            Download the complete official curriculum &amp; syllabus PDF for your regulation.
          </p>
        </div>
      </div>

      <Link
        href={activeReg.href}
        className="w-full inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
      >
        <span>Open {activeReg.label} Syllabus Page</span>
        <ArrowUpRight className="h-3.5 w-3.5" />
      </Link>

      <div className="flex items-center justify-between gap-2 pt-2 border-t border-emerald-200/60 dark:border-emerald-500/20">
        <span className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
          Other regulations:
        </span>
        <div className="flex items-center gap-1.5">
          {REGULATIONS.filter((r) => r.id !== activeReg.id).map((reg) => (
            <Link
              key={reg.id}
              href={reg.href}
              className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 text-gray-700 dark:text-gray-200 hover:border-emerald-500 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
            >
              {reg.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
