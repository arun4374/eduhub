'use client'

import React, { useState, useMemo } from "react"
import Link from "next/link"
import { Search, X, ChevronDown, ArrowUpRight, Inbox } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

export interface ImportantQuestionTopic {
  unit: string
  twoMarks: string[]
  longMarks: string[]
}

export interface ImportantQuestionSubject {
  code: string
  name: string
  department: "CSE" | "ECE" | "EEE" | "MECH" | "CIVIL" | "IT" | "AIDS" | "CYBER"
  semester: string
  regulation: string
  topics: ImportantQuestionTopic[]
}

const DEPARTMENTS = ["All", "CSE", "ECE", "EEE", "MECH", "CIVIL", "IT", "AIDS", "CYBER"] as const

export function ImportantQuestionsClient({
  subjects,
}: {
  subjects: ImportantQuestionSubject[]
}) {
  const [selectedDept, setSelectedDept] =
    useState<(typeof DEPARTMENTS)[number]>("All")
  const [query, setQuery] = useState("")
  const [openCode, setOpenCode] = useState<string | null>(
    subjects[0]?.code ?? null
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return subjects.filter((s) => {
      const matchDept = selectedDept === "All" || s.department === selectedDept
      const matchQuery =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.code.toLowerCase().includes(q)
      return matchDept && matchQuery
    })
  }, [subjects, selectedDept, query])

  return (
    <div className="space-y-6">
      {/* Toolbar: Search + Department Pills */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 rounded-2xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] px-4 focus-within:border-indigo-500 dark:focus-within:border-indigo-400 focus-within:ring-4 focus-within:ring-indigo-500/10 transition-all shadow-sm">
          <Search className="h-4 w-4 text-gray-400 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by subject name or code (e.g. CS3401, EC3452)..."
            className="w-full h-11 bg-transparent text-sm text-gray-900 dark:text-gray-50 placeholder:text-gray-400 dark:placeholder:text-gray-500 outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5">
          {DEPARTMENTS.map((dept) => {
            const active = selectedDept === dept
            return (
              <button
                key={dept}
                type="button"
                onClick={() => setSelectedDept(dept)}
                className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                  active
                    ? "bg-indigo-600 text-white border-indigo-600 dark:bg-indigo-500 dark:border-indigo-500"
                    : "bg-white dark:bg-[#161618] text-gray-600 dark:text-gray-400 border-gray-200 dark:border-zinc-800 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400"
                }`}
              >
                {dept}
              </button>
            )
          })}
        </div>
      </div>

      {/* Subject Accordions */}
      {filtered.length > 0 ? (
        <div className="space-y-4">
          {filtered.map((subject) => {
            const isOpen = openCode === subject.code
            return (
              <div
                key={subject.code}
                className="rounded-3xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] overflow-hidden shadow-sm"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() =>
                    setOpenCode((prev) =>
                      prev === subject.code ? null : subject.code
                    )
                  }
                  className="w-full flex items-center justify-between gap-4 px-5 sm:px-6 py-4 text-left hover:bg-gray-50/70 dark:hover:bg-white/[0.025] transition-colors cursor-pointer"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300">
                        {subject.code}
                      </span>
                      <span className="text-[11px] font-semibold text-gray-500 dark:text-gray-400">
                        {subject.department} · Sem {subject.semester} · Reg{" "}
                        {subject.regulation}
                      </span>
                    </div>
                    <h2 className="text-base sm:text-lg font-bold text-gray-900 dark:text-gray-50 leading-snug">
                      {subject.name}
                    </h2>
                  </div>
                  <ChevronDown
                    className={`h-5 w-5 text-gray-400 shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-indigo-600 dark:text-indigo-400" : ""
                    }`}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden border-t border-gray-100 dark:border-zinc-800/80"
                    >
                      <div className="p-5 sm:p-6 space-y-5 bg-gray-50/40 dark:bg-zinc-900/30">
                        {subject.topics.map((topic) => (
                          <div key={topic.unit} className="space-y-3">
                            <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                              {topic.unit}
                            </h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                              <div className="p-4 rounded-2xl bg-white dark:bg-[#161618] border border-gray-200/80 dark:border-zinc-800">
                                <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2">
                                  Part A · 2 Marks
                                </p>
                                <ul className="space-y-1.5 text-sm text-gray-700 dark:text-gray-300 list-disc pl-4">
                                  {topic.twoMarks.map((q) => (
                                    <li key={q} className="leading-snug">
                                      {q}
                                    </li>
                                  ))}
                                </ul>
                              </div>

                              <div className="p-4 rounded-2xl bg-white dark:bg-[#161618] border border-gray-200/80 dark:border-zinc-800">
                                <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2">
                                  Part B / C · 13 &amp; 15 Marks
                                </p>
                                <ul className="space-y-1.5 text-sm text-gray-700 dark:text-gray-300 list-disc pl-4">
                                  {topic.longMarks.map((q) => (
                                    <li key={q} className="leading-snug">
                                      {q}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            </div>
                          </div>
                        ))}

                        <div className="pt-2 flex flex-wrap items-center justify-end gap-3">
                          <Link
                            href={`/question-papers?search=${encodeURIComponent(
                              subject.code
                            )}`}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                          >
                            <span>View {subject.code} past question papers</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="text-center py-14 px-6 rounded-3xl border border-dashed border-gray-300 dark:border-zinc-800 bg-gray-50/70 dark:bg-[#161618]">
          <Inbox className="h-8 w-8 text-gray-400 mx-auto mb-2.5" />
          <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
            No matching subjects found
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            Try another department filter or subject code.
          </p>
        </div>
      )}
    </div>
  )
}
