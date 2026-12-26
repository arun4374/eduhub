'use client'

import React, { useMemo, useState } from "react"
import Link from "next/link"
import { GraduationCap, ChevronRight, Search, X } from "lucide-react"

export interface Subject {
  _id: string
  name: string
  code: string
  slug: string
  semester: "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8"
  regulation: string
  department: string
  [key: string]: any
}

interface SemesterSubjectListProps {
  subjects: Subject[]
  initialSemester?: string
}

const ALL_SEMESTERS: ("1" | "2" | "3" | "4" | "5" | "6" | "7" | "8")[] = [
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
]

export function SemesterSubjectList({
  subjects,
  initialSemester,
}: SemesterSubjectListProps) {
  const activeSemesters = useMemo(
    () =>
      ALL_SEMESTERS.filter((sem) =>
        subjects.some((s) => String(s.semester) === sem)
      ),
    [subjects]
  )

  const validInitialSem =
    initialSemester && activeSemesters.includes(initialSemester as any)
      ? initialSemester
      : "all"

  const [selectedSem, setSelectedSem] = useState<string>(validInitialSem)
  const [searchQuery, setSearchQuery] = useState("")

  const filteredSubjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return subjects.filter((s) => {
      if (selectedSem !== "all" && String(s.semester) !== selectedSem) {
        return false
      }
      if (!q) return true
      return (
        s.code.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q)
      )
    })
  }, [subjects, selectedSem, searchQuery])

  const groupedBySem = useMemo(() => {
    const groups: Record<string, Subject[]> = {}
    for (const sem of ALL_SEMESTERS) {
      const list = filteredSubjects.filter((s) => String(s.semester) === sem)
      if (list.length > 0) groups[sem] = list
    }
    return groups
  }, [filteredSubjects])

  const visibleSemesters = ALL_SEMESTERS.filter((sem) => groupedBySem[sem])

  if (subjects.length === 0) {
    return (
      <div
        id="no-subjects-view"
        className="text-center py-14 px-6 border border-dashed border-gray-300 dark:border-zinc-800 rounded-2xl bg-gray-50/70 dark:bg-[#161618]"
      >
        <GraduationCap className="h-9 w-9 text-gray-400 mx-auto mb-2.5" />
        <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">
          No subjects listed under this regulation yet.
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
          Our team is updating materials soon — or you can contribute them.
        </p>
      </div>
    )
  }

  return (
    <div id="semester-subject-list-container" className="space-y-5">
      {/* Clean Mobile-First Search & Semester Filter Bar */}
      <div className="p-3 sm:p-4 rounded-2xl border border-gray-200/90 dark:border-zinc-800 bg-gray-50/80 dark:bg-[#141417] space-y-3">
        {/* Search Input */}
        <div className="relative">
          <Search className="h-4 w-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search subject code or name (e.g. CS3401, Networks)..."
            className="w-full h-10 pl-10 pr-9 rounded-xl text-sm bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700/80 text-gray-900 dark:text-gray-50 placeholder:text-gray-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear subject search"
              className="p-1 rounded-md text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Single-Row Scrollable Semester Pills (no messy wrapping on mobile) */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
          <button
            type="button"
            onClick={() => setSelectedSem("all")}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
              selectedSem === "all"
                ? "bg-indigo-600 text-white border-indigo-600"
                : "bg-white dark:bg-zinc-900 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-zinc-800 hover:border-indigo-400"
            }`}
          >
            All ({subjects.length})
          </button>

          {activeSemesters.map((sem) => {
            const active = selectedSem === sem
            return (
              <button
                key={sem}
                type="button"
                onClick={() => setSelectedSem(sem)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                  active
                    ? "bg-indigo-600 text-white border-indigo-600"
                    : "bg-white dark:bg-zinc-900 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-zinc-800 hover:border-indigo-400"
                }`}
              >
                Sem {sem}
              </button>
            )
          })}
        </div>
      </div>

      {/* Results */}
      {visibleSemesters.length === 0 ? (
        <div className="text-center py-12 px-4 rounded-2xl border border-dashed border-gray-200 dark:border-zinc-800 bg-gray-50/50 dark:bg-[#141417]/50 space-y-2">
          <p className="text-sm font-semibold text-gray-700 dark:text-gray-200">
            No matching subjects found
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Try a different subject code, name, or switch semester to All.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("")
              setSelectedSem("all")
            }}
            className="mt-1 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/15 cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {visibleSemesters.map((sem) => {
            const semSubjects = groupedBySem[sem]
            return (
              <section
                id={`semester-group-${sem}`}
                key={sem}
                className="space-y-2.5"
              >
                {/* Clean Semester Header */}
                <div className="flex items-center justify-between gap-2 px-1">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center justify-center bg-indigo-600 dark:bg-indigo-500 text-white font-bold h-6 w-6 rounded-lg text-xs">
                      {sem}
                    </span>
                    <h3 className="font-bold text-base sm:text-lg text-gray-900 dark:text-gray-50 tracking-tight">
                      Semester {sem}
                    </h3>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-gray-100 dark:bg-zinc-800 text-[11px] font-mono font-semibold text-gray-500 dark:text-gray-400">
                    {semSubjects.length}{" "}
                    {semSubjects.length === 1 ? "subject" : "subjects"}
                  </span>
                </div>

                {/* Compact Thumb-Friendly Subject Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {semSubjects.map((subject) => (
                    <Link
                      id={`subject-item-${subject._id}`}
                      key={subject._id}
                      href={`/subject/${subject.slug}`}
                      className="group flex items-center justify-between gap-3 p-3.5 rounded-xl border border-gray-200/90 dark:border-zinc-800 bg-white dark:bg-[#161618] hover:border-indigo-400 dark:hover:border-indigo-500/60 hover:bg-indigo-50/30 dark:hover:bg-indigo-500/5 transition-all"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[11px] font-bold text-indigo-700 bg-indigo-50 dark:text-indigo-300 dark:bg-indigo-500/15 px-2 py-0.5 rounded-md">
                            {subject.code}
                          </span>
                          <span className="text-[10px] font-medium text-gray-400 dark:text-gray-500">
                            R{subject.regulation}
                          </span>
                        </div>
                        <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-50 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors leading-snug line-clamp-2">
                          {subject.name}
                        </h4>
                      </div>
                      <ChevronRight className="h-4 w-4 text-gray-300 dark:text-zinc-600 group-hover:text-indigo-500 group-hover:translate-x-0.5 transition-all shrink-0" />
                    </Link>
                  ))}
                </div>
              </section>
            )
          })}
        </div>
      )}
    </div>
  )
}
