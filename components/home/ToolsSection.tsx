import React from "react"
import Link from "next/link"
import {
  Calculator,
  BookOpen,
  CalendarCheck,
  ArrowUpRight,
  Video as VideoIcon,
} from "lucide-react"

const tools = [
  {
    id: "cgpa",
    name: "CGPA Calculator",
    description:
      "Combine multiple semesters to compute your cumulative CGPA using Anna University standards.",
    icon: Calculator,
    href: "/tools/cgpa-calculator",
    cta: "Open calculator",
    iconClassName:
      "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
  },
  {
    id: "gpa",
    name: "GPA Calculator",
    description:
      "Enter subject grades (O, A+, A, etc.) and credit weights for an instant semester GPA.",
    icon: BookOpen,
    href: "/tools/gpa-calculator",
    cta: "Open calculator",
    iconClassName:
      "bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400",
  },
  {
    id: "attendance",
    name: "Attendance Calculator",
    description:
      "Track your attendance percentage and see how many classes you can skip or need for 75%.",
    icon: CalendarCheck,
    href: "/tools/attendance",
    cta: "Open calculator",
    iconClassName:
      "bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400",
  },
  {
    id: "videos",
    name: "Study Videos",
    description:
      "Watch curated YouTube lectures and playlists organized by branch, subject code, and unit.",
    icon: VideoIcon,
    href: "/videos",
    cta: "Browse videos",
    iconClassName:
      "bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400",
  },
]

export function ToolsSection() {
  return (
    <section
      id="tools-section"
      className="py-16 md:py-20 bg-gray-50/70 dark:bg-[#0B0B0D] transition-colors duration-200 border-y border-gray-200/80 dark:border-zinc-800/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-gray-50 tracking-tight">
              Student Toolkit
            </h2>
            <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 mt-1.5 max-w-2xl">
              Quick calculators and utilities to keep your semester on track.
            </p>
          </div>

          <Link
            href="/tools"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors shrink-0 self-start sm:self-auto"
          >
            <span>All tools</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        {/* 4-Column Tool & Study Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {tools.map((tool) => {
            const Icon = tool.icon
            return (
              <Link
                id={`tool-link-${tool.id}`}
                key={tool.id}
                href={tool.href}
                className="group flex flex-col justify-between p-6 rounded-3xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] hover:border-indigo-300 dark:hover:border-indigo-500/50 hover:shadow-lg hover:shadow-gray-900/5 dark:hover:shadow-black/30 hover:-translate-y-0.5 transition-all duration-300"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div className={`p-3 rounded-2xl ${tool.iconClassName}`}>
                      <Icon className="h-6 w-6" />
                    </div>
                    <ArrowUpRight className="h-5 w-5 text-gray-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                  </div>

                  <h3 className="mt-5 font-bold text-lg text-gray-900 dark:text-gray-50 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {tool.name}
                  </h3>
                  <p className="mt-1.5 text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                    {tool.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-gray-100 dark:border-zinc-800/80 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  {tool.cta}
                </div>
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}
