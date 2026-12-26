'use client'

import React, { useMemo, useState } from "react"
import Link from "next/link"
import {
  Search,
  ExternalLink,
  Download,
  FileText,
  Laptop,
  Globe,
  Cpu,
  Zap,
  Brain,
  Shield,
  Database,
  Settings,
  Building,
  ArrowUpRight,
  X,
} from "lucide-react"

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

const ICONS: Record<R2025Program["iconName"], React.ComponentType<{ className?: string }>> = {
  Laptop,
  Globe,
  Cpu,
  Zap,
  Brain,
  Shield,
  Database,
  Settings,
  Building,
}

const GROUPS = [
  { id: "all", label: "All Branches" },
  { id: "computing", label: "Computer & AI" },
  { id: "circuit", label: "Circuit" },
  { id: "core", label: "Core" },
] as const

export function R2025SyllabusClient({
  programs,
  otherDegreesUrl,
  regulationLabel = "R2025",
}: {
  programs: R2025Program[]
  otherDegreesUrl: string
  regulationLabel?: string
}) {
  const [group, setGroup] = useState<string>("all")
  const [query, setQuery] = useState("")

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return programs.filter((p) => {
      if (group !== "all" && p.group !== group) return false
      if (!q) return true
      return (
        p.name.toLowerCase().includes(q) ||
        p.shortCode.toLowerCase().includes(q) ||
        p.degree.toLowerCase().includes(q)
      )
    })
  }, [programs, group, query])

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="p-4 rounded-2xl border border-gray-200/90 dark:border-zinc-800 bg-white dark:bg-[#141417] shadow-lg shadow-slate-900/5 dark:shadow-black/40 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 md:pb-0">
          {GROUPS.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setGroup(g.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                group === g.id
                  ? "bg-slate-900 text-white border-slate-900 dark:bg-indigo-500 dark:border-indigo-500"
                  : "bg-gray-50 dark:bg-zinc-900 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-zinc-800 hover:border-indigo-400"
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72 shrink-0">
          <Search className="h-4 w-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search branch (e.g. CSE, AI, Mech)..."
            className="w-full h-10 pl-9 pr-8 rounded-xl text-sm bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 text-gray-900 dark:text-gray-50 placeholder:text-gray-400 focus:outline-none focus:border-indigo-500"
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

      {/* Program Grid */}
      {filtered.length === 0 ? (
        <div className="p-12 text-center rounded-2xl border border-dashed border-gray-300 dark:border-zinc-800 bg-white dark:bg-[#141417]">
          <FileText className="h-8 w-8 text-gray-400 mx-auto mb-2" />
          <p className="text-sm font-semibold text-gray-700 dark:text-gray-200">
            No matching degree found
          </p>
          <p className="text-xs text-gray-500 mt-1">
            Check the &ldquo;Other UG Degrees&rdquo; link below for all Anna University branches.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((prog) => {
            const Icon = ICONS[prog.iconName]
            return (
              <div
                key={prog.id}
                className="group p-5 rounded-2xl border border-gray-200/90 dark:border-zinc-800 bg-white dark:bg-[#141417] hover:border-indigo-400/70 dark:hover:border-indigo-500/50 shadow-xs hover:shadow-md transition-all flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="h-10 w-10 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-gray-300">
                        {prog.degree}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-500/30">
                        {regulationLabel}
                      </span>
                    </div>
                  </div>

                  <div>
                    <p className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                      {prog.shortCode}
                    </p>
                    <h2 className="mt-0.5 text-base font-bold text-gray-900 dark:text-gray-50 leading-snug">
                      {prog.name}
                    </h2>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-gray-100 dark:border-zinc-800/80">
                  <a
                    href={prog.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Syllabus PDF
                  </a>

                  {prog.departmentSlug && (
                    <Link
                      href={`/department/${prog.departmentSlug}?regulation=${regulationLabel.replace(/\D/g, "")}`}
                      title={`View ${prog.shortCode} notes & question papers`}
                      className="inline-flex items-center gap-1 h-9 px-3 rounded-xl border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-900 text-xs font-semibold text-gray-700 dark:text-gray-200 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                    >
                      <span>Notes</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Other UG Degrees Official Portal Card */}
      <div className="p-5 sm:p-6 rounded-2xl border border-indigo-200/80 dark:border-indigo-500/30 bg-indigo-50/50 dark:bg-indigo-500/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="text-base font-bold text-gray-900 dark:text-white">
            Looking for another UG degree?
          </h3>
          <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300">
            Browse the complete official Anna University Regulation {regulationLabel.replace(/\D/g, "")} curriculum &amp; syllabus list on the Centre for Academic Courses portal.
          </p>
        </div>
        <a
          href={otherDegreesUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 h-10 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold shrink-0 transition-colors"
        >
          <span>Other UG Degrees</span>
          <ExternalLink className="h-4 w-4" />
        </a>
      </div>
    </div>
  )
}
