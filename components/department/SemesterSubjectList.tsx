import React from "react"
import Link from "next/link"
import { GraduationCap, ArrowUpRight } from "lucide-react"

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
}

export function SemesterSubjectList({ subjects }: SemesterSubjectListProps) {
  const semesters: ("1" | "2" | "3" | "4" | "5" | "6" | "7" | "8")[] = [
    "1",
    "2",
    "3",
    "4",
    "5",
    "6",
    "7",
    "8",
  ]

  const subjectsBySemester = semesters.reduce((acc, sem) => {
    const semSubjects = subjects.filter((s) => s.semester === sem)
    if (semSubjects.length > 0) {
      acc[sem] = semSubjects
    }
    return acc
  }, {} as Record<string, Subject[]>)

  const activeSemesters = semesters.filter((sem) => subjectsBySemester[sem])

  if (subjects.length === 0) {
    return (
      <div
        id="no-subjects-view"
        className="text-center py-16 px-6 border border-dashed border-gray-300 dark:border-zinc-800 rounded-3xl bg-gray-50/70 dark:bg-[#161618]"
      >
        <GraduationCap className="h-10 w-10 text-gray-400 mx-auto mb-3" />
        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
          No subjects listed under this regulation yet.
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
          Our team is updating materials soon — or you can contribute them.
        </p>
      </div>
    )
  }

  return (
    <div id="semester-subject-list-container" className="space-y-8">
      {/* Quick Semester Jump Pills */}
      {activeSemesters.length > 1 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-gray-400 dark:text-gray-500 mr-1">
            Jump to:
          </span>
          {activeSemesters.map((sem) => (
            <a
              key={sem}
              href={`#semester-group-${sem}`}
              className="px-3 py-1 rounded-full text-xs font-semibold bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 text-gray-700 dark:text-gray-300 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
            >
              Sem {sem}
            </a>
          ))}
        </div>
      )}

      {/* Semester Groups */}
      <div className="space-y-10">
        {activeSemesters.map((sem) => {
          const semSubjects = subjectsBySemester[sem]
          return (
            <div
              id={`semester-group-${sem}`}
              key={sem}
              className="scroll-mt-24 space-y-4"
            >
              {/* Semester Heading */}
              <div className="flex items-center gap-3 border-b border-gray-200/80 dark:border-zinc-800 pb-3">
                <span className="flex items-center justify-center bg-indigo-600 dark:bg-indigo-500 text-white font-bold h-7 w-7 rounded-lg text-xs leading-none shadow-sm">
                  {sem}
                </span>
                <h3 className="font-bold text-lg text-gray-900 dark:text-gray-50 tracking-tight">
                  Semester {sem}
                </h3>
                <span className="ml-auto px-2.5 py-0.5 rounded-full bg-gray-100 dark:bg-zinc-800 text-[11px] font-mono font-semibold text-gray-600 dark:text-gray-400">
                  {semSubjects.length}{" "}
                  {semSubjects.length === 1 ? "subject" : "subjects"}
                </span>
              </div>

              {/* Subject Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {semSubjects.map((subject) => (
                  <Link
                    id={`subject-item-${subject._id}`}
                    key={subject._id}
                    href={`/subject/${subject.slug}`}
                    className="group flex flex-col justify-between p-4 rounded-2xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] hover:border-indigo-300 dark:hover:border-indigo-500/50 hover:shadow-lg hover:shadow-gray-900/5 dark:hover:shadow-black/30 hover:-translate-y-0.5 transition-all duration-200"
                  >
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span className="font-mono text-xs font-bold text-indigo-700 bg-indigo-50 dark:text-indigo-300 dark:bg-indigo-500/15 px-2 py-0.5 rounded-md">
                        {subject.code}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full border border-gray-200 dark:border-zinc-700 text-gray-500 dark:text-gray-400">
                          Reg {subject.regulation}
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-gray-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                      </div>
                    </div>

                    <h4 className="text-sm sm:text-base font-semibold text-gray-900 dark:text-gray-50 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors leading-snug">
                      {subject.name}
                    </h4>
                  </Link>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
