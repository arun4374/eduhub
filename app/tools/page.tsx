import React from "react"
import Link from "next/link"
import type { Metadata } from "next"
import {
  Calculator,
  BookOpen,
  CalendarCheck,
  ArrowUpRight,
  FileText,
  GraduationCap,
  Newspaper,
} from "lucide-react"

export const metadata: Metadata = {
  title: "Student Tools & Calculators — Arivon",
  description:
    "Free calculators built for Anna University students: compute cumulative CGPA, calculate semester GPA, and track your 75% attendance requirement.",
  alternates: {
    canonical: "https://www.myarivon.in/tools",
  },
}

const tools = [
  {
    id: "cgpa",
    name: "CGPA Calculator",
    tag: "Cumulative",
    description:
      "Combine multiple semesters with credit weights to compute your cumulative CGPA and classification tier.",
    icon: Calculator,
    href: "/tools/cgpa-calculator",
    iconClassName:
      "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
  },
  {
    id: "gpa",
    name: "GPA Calculator",
    tag: "Regulation 2021",
    description:
      "Select letter grades (O, A+, A, etc.) and credit weights for an instant single-semester GPA readout.",
    icon: BookOpen,
    href: "/tools/gpa-calculator",
    iconClassName:
      "bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400",
  },
  {
    id: "attendance",
    name: "Attendance Tracker",
    tag: "75% Target",
    description:
      "Monitor your attendance percentage with a live progress bar and see how many classes you can skip or need.",
    icon: CalendarCheck,
    href: "/tools/attendance",
    iconClassName:
      "bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400",
  },
]

const relatedLinks = [
  {
    label: "Question Papers",
    href: "/question-papers",
    icon: FileText,
  },
  {
    label: "Departments",
    href: "/department",
    icon: GraduationCap,
  },
  {
    label: "Articles & Circulars",
    href: "/articles",
    icon: Newspaper,
  },
]

export default function ToolsIndexPage() {
  return (
    <main
      id="tools-page-wrapper"
      className="relative min-h-[70vh] bg-white dark:bg-[#0F0F0F] transition-colors duration-200 overflow-hidden"
    >
      {/* Subtle top radial glow */}
      <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-72 w-[48rem] rounded-full bg-gradient-to-tr from-indigo-500/10 via-violet-500/10 to-sky-500/5 dark:from-indigo-500/15 dark:via-violet-500/10 dark:to-sky-500/5 blur-3xl" />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-12 sm:pt-32 sm:pb-16 space-y-12">
        {/* Centered Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-500/30">
            Student Toolkit
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-gray-900 dark:text-gray-50 tracking-tight">
            Academic Tools &amp; Calculators
          </h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 leading-relaxed">
            Fast, browser-based utilities built for Anna University students —
            no sign-in required and nothing stored on our servers.
          </p>
        </div>

        {/* 3-Column Tool Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {tools.map((tool) => {
            const Icon = tool.icon
            return (
              <Link
                id={`tools-page-card-${tool.id}`}
                key={tool.id}
                href={tool.href}
                className="group flex flex-col justify-between p-6 rounded-3xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] hover:border-indigo-300 dark:hover:border-indigo-500/50 hover:shadow-xl hover:shadow-gray-900/5 dark:hover:shadow-black/40 hover:-translate-y-0.5 transition-all duration-300"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div className={`p-3 rounded-2xl ${tool.iconClassName}`}>
                      <Icon className="h-6 w-6" />
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-gray-400">
                      {tool.tag}
                    </span>
                  </div>

                  <h2 className="mt-5 font-bold text-xl text-gray-900 dark:text-gray-50 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {tool.name}
                  </h2>
                  <p className="mt-2 text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                    {tool.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-gray-100 dark:border-zinc-800/80 flex items-center justify-between text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  <span>Open tool</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </Link>
            )
          })}
        </div>

        {/* Related Resources Strip */}
        <div className="p-6 rounded-3xl border border-gray-200 dark:border-zinc-800 bg-gray-50/70 dark:bg-[#141416] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-bold text-gray-900 dark:text-gray-100">
              Looking for study materials?
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              Jump straight to notes, syllabus, and past question papers.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {relatedLinks.map((item) => {
              const Icon = item.icon
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 text-gray-700 dark:text-gray-300 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                </Link>
              )
            })}
          </div>
        </div>
      </div>
    </main>
  )
}

export const dynamic = "force-dynamic"
export const dynamicParams = true
