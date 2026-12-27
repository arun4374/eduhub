'use client'

import React, { useMemo, useState } from "react"
import Link from "next/link"
import {
  Search,
  X,
  BookOpen,
  Flame,
  Tag,
  Calendar,
  ArrowRight,
  Layers,
} from "lucide-react"

export interface ImportantQuestionCardItem {
  _id: string
  title: string
  slug: string
  subjectCode: string
  subjectName: string
  department: string
  semester: string
  regulation: string
  examSession?: string
  authorName: string
  description?: string
  unitCount: number
  questionCount: number
  tags: string[]
  views: number
  updatedAt: string
}

const DEPARTMENTS = ["ALL", "CSE", "IT", "AIDS", "CYBER", "ECE", "EEE", "MECH", "CIVIL"]
const REGULATIONS = ["ALL", "2025", "2021", "2017"]
const SEMESTERS = ["ALL", "1", "2", "3", "4", "5", "6", "7", "8"]

export function ImportantQuestionsListClient({
  items,
}: {
  items: ImportantQuestionCardItem[]
}) {
  const [query, setQuery] = useState("")
  const [dept, setDept] = useState("ALL")
  const [reg, setReg] = useState("ALL")
  const [sem, setSem] = useState("ALL")

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return items.filter((item) => {
      if (dept !== "ALL" && item.department !== dept) return false
      if (reg !== "ALL" && item.regulation !== reg) return false
      if (sem !== "ALL" && item.semester !== sem) return false
      if (!q) return true
      return (
        item.subjectCode.toLowerCase().includes(q) ||
        item.subjectName.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.department.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q))
      )
    })
  }, [items, query, dept, reg, sem])

  const popular = useMemo(
    () => [...items].sort((a, b) => b.views - a.views).slice(0, 5),
    [items]
  )

  const handleResetFilters = () => {
    setQuery("")
    setDept("ALL")
    setReg("ALL")
    setSem("ALL")
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
      {/* MAIN COLUMN (~70%) */}
      <div className="lg:col-span-8 space-y-5">
        {/* Search & Structured Filter Bar */}
        <div className="p-4 sm:p-5 rounded-2xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#141417] shadow-xs space-y-3.5">
          <div className="relative">
            <Search className="h-4 w-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search subject code (e.g. CS3401), name, or tag..."
              className="w-full h-10 pl-10 pr-9 rounded-xl text-sm bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700/80 text-gray-900 dark:text-gray-50 placeholder:text-gray-400 focus:outline-none focus:border-indigo-500"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="p-1 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={dept}
              onChange={(e) => setDept(e.target.value)}
              aria-label="Filter by department"
              className="h-9 px-3 rounded-xl text-xs font-semibold bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700/80 text-gray-700 dark:text-gray-200 focus:outline-none focus:border-indigo-500"
            >
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>
                  {d === "ALL" ? "All Branches" : d}
                </option>
              ))}
            </select>

            <select
              value={reg}
              onChange={(e) => setReg(e.target.value)}
              aria-label="Filter by regulation"
              className="h-9 px-3 rounded-xl text-xs font-semibold bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700/80 text-gray-700 dark:text-gray-200 focus:outline-none focus:border-indigo-500"
            >
              {REGULATIONS.map((r) => (
                <option key={r} value={r}>
                  {r === "ALL" ? "All Regulations" : `Reg ${r}`}
                </option>
              ))}
            </select>

            <select
              value={sem}
              onChange={(e) => setSem(e.target.value)}
              aria-label="Filter by semester"
              className="h-9 px-3 rounded-xl text-xs font-semibold bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700/80 text-gray-700 dark:text-gray-200 focus:outline-none focus:border-indigo-500"
            >
              {SEMESTERS.map((s) => (
                <option key={s} value={s}>
                  {s === "ALL" ? "All Semesters" : `Sem ${s}`}
                </option>
              ))}
            </select>

            {(query || dept !== "ALL" || reg !== "ALL" || sem !== "ALL") && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline px-2 cursor-pointer"
              >
                Reset
              </button>
            )}

            <span className="ml-auto text-xs font-mono text-gray-400">
              {filtered.length} {filtered.length === 1 ? "subject" : "subjects"}
            </span>
          </div>
        </div>

        {/* 2-Column Subject Cards (StuffSector-inspired) */}
        {filtered.length === 0 ? (
          <div className="p-14 text-center rounded-2xl border border-dashed border-gray-300 dark:border-zinc-800 bg-white dark:bg-[#141417] space-y-2">
            <BookOpen className="h-8 w-8 text-gray-400 mx-auto" />
            <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">
              No important questions found
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Try adjusting your branch, semester, or search filter.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filtered.map((item) => (
              <Link
                key={item._id}
                href={`/important-questions/${item.slug}`}
                className="group p-5 rounded-2xl border border-gray-200/90 dark:border-zinc-800 bg-white dark:bg-[#141417] hover:border-indigo-400 dark:hover:border-indigo-500/50 hover:shadow-md transition-all flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  {/* Uppercase Tag Pills (like StuffSector cards) */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 text-[10px] font-bold uppercase tracking-wider">
                      #{item.department}
                    </span>
                    {item.semester && (
                      <span className="px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[10px] font-bold uppercase tracking-wider">
                        #SEM {item.semester}
                      </span>
                    )}
                    <span className="px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold uppercase tracking-wider">
                      #REG {item.regulation}
                    </span>
                    {item.examSession && (
                      <span className="px-2 py-0.5 rounded bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 text-[10px] font-bold uppercase tracking-wider">
                        {item.examSession}
                      </span>
                    )}
                  </div>

                  {/* Subject Code & Title */}
                  <div>
                    <span className="inline-block font-mono text-xs font-extrabold text-indigo-600 dark:text-indigo-400 mb-1">
                      {item.subjectCode}
                    </span>
                    <h2 className="text-base font-bold text-gray-900 dark:text-gray-50 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 leading-snug line-clamp-2 transition-colors">
                      {item.subjectName} — Important Questions
                    </h2>
                  </div>

                  {/* Short Excerpt */}
                  <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed line-clamp-2">
                    {item.description ||
                      `Unit-wise Part A (2-mark), Part B (13/16-mark), and Part C repeated exam questions for ${item.subjectName}.`}
                  </p>
                </div>

                {/* Footer Meta */}
                <div className="pt-3 border-t border-gray-100 dark:border-zinc-800/80 flex items-center justify-between gap-2 text-[11px] text-gray-500 dark:text-gray-400">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1">
                      <Layers className="h-3 w-3 text-indigo-500" />
                      {item.unitCount} {item.unitCount === 1 ? "Unit" : "Units"}
                    </span>
                    {item.updatedAt && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(item.updatedAt).toLocaleDateString("en-IN", {
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1 font-semibold text-indigo-600 dark:text-indigo-400 group-hover:translate-x-0.5 transition-transform">
                    View
                    <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* RIGHT STICKY SIDEBAR (~30%) */}
      <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
        {/* Popular Subjects */}
        {popular.length > 0 && (
          <div className="rounded-2xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#141417] overflow-hidden shadow-xs">
            <div className="px-5 py-3.5 border-b border-gray-100 dark:border-zinc-800 flex items-center gap-2">
              <Flame className="h-4 w-4 text-orange-500" />
              <h3 className="text-sm font-bold text-gray-900 dark:text-gray-50">
                Popular Subjects
              </h3>
            </div>
            <div className="divide-y divide-gray-100 dark:divide-zinc-800/70">
              {popular.map((p, idx) => (
                <Link
                  key={p._id}
                  href={`/important-questions/${p.slug}`}
                  className="flex items-start gap-3 px-5 py-3 hover:bg-gray-50 dark:hover:bg-zinc-900/60 transition-colors"
                >
                  <span className="h-6 w-6 rounded-lg bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-gray-900 dark:text-gray-100 line-clamp-2 leading-snug">
                      {p.subjectCode} — {p.subjectName}
                    </p>
                    <p className="text-[11px] text-gray-400 mt-0.5">
                      {p.department}
                      {p.semester ? ` · Sem ${p.semester}` : ""} · R{p.regulation}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Quick Tags Cloud (Main Tags style) */}
        <div className="rounded-2xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#141417] p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <Tag className="h-4 w-4 text-indigo-500" />
            <h3 className="text-sm font-bold text-gray-900 dark:text-gray-50">
              Quick Filters
            </h3>
          </div>

          <div className="space-y-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                Departments
              </p>
              <div className="flex flex-wrap gap-1.5">
                {DEPARTMENTS.filter((d) => d !== "ALL").map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDept(dept === d ? "ALL" : d)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer transition-colors ${
                      dept === d
                        ? "bg-indigo-600 text-white border-indigo-600"
                        : "bg-gray-50 dark:bg-zinc-900 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-zinc-800 hover:border-indigo-400"
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                Semesters
              </p>
              <div className="flex flex-wrap gap-1.5">
                {SEMESTERS.filter((s) => s !== "ALL").map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSem(sem === s ? "ALL" : s)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer transition-colors ${
                      sem === s
                        ? "bg-amber-500 text-white border-amber-500"
                        : "bg-gray-50 dark:bg-zinc-900 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-zinc-800 hover:border-amber-400"
                    }`}
                  >
                    Sem {s}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                Regulations
              </p>
              <div className="flex flex-wrap gap-1.5">
                {REGULATIONS.filter((r) => r !== "ALL").map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setReg(reg === r ? "ALL" : r)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer transition-colors ${
                      reg === r
                        ? "bg-emerald-600 text-white border-emerald-600"
                        : "bg-gray-50 dark:bg-zinc-900 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-zinc-800 hover:border-emerald-400"
                    }`}
                  >
                    Reg {r}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Contribute Card */}
        <div className="rounded-2xl border border-indigo-200/70 dark:border-indigo-500/30 bg-indigo-50/50 dark:bg-indigo-500/10 p-5 space-y-2.5">
          <h3 className="text-sm font-bold text-gray-900 dark:text-white">
            Missing your subject?
          </h3>
          <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
            Share important questions or unit-wise PDFs and help thousands of Anna University students.
          </p>
          <Link
            href="/contribute"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700 dark:text-indigo-300 hover:underline"
          >
            Contribute material
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </aside>
    </div>
  )
}
