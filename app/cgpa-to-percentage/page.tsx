import type { Metadata } from "next"
import Link from "next/link"
import { Calculator, BookOpen, CalendarCheck } from "lucide-react"
import { CgpaToPercentageConverter } from "@/components/tools/CgpaToPercentageConverter"

export const metadata: Metadata = {
  title: "Anna University CGPA to Percentage Calculator | Arivon",
  description:
    "Convert Anna University CGPA to percentage (and percentage to CGPA) instantly with the official formula and a quick reference table from 6.0 to 10.0.",
  alternates: {
    canonical: "https://www.myarivon.in/cgpa-to-percentage",
  },
}

const relatedTools = [
  { label: "CGPA Calculator", href: "/tools/cgpa-calculator", icon: Calculator },
  { label: "GPA Calculator", href: "/tools/gpa-calculator", icon: BookOpen },
  { label: "Attendance Tracker", href: "/tools/attendance", icon: CalendarCheck },
]

export default function CgpaToPercentagePage() {
  return (
    <main className="relative min-h-[70vh] bg-white dark:bg-[#0F0F0F] transition-colors duration-200 overflow-hidden">
      <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-72 w-[48rem] rounded-full bg-gradient-to-tr from-indigo-500/10 via-violet-500/10 to-emerald-500/5 dark:from-indigo-500/15 dark:via-violet-500/10 dark:to-emerald-500/5 blur-3xl" />

      <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16 sm:pt-32 sm:pb-20 space-y-10">
        {/* Centered Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-500/30">
            Converter
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-gray-50 tracking-tight">
            CGPA to Percentage Converter
          </h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 leading-relaxed">
            Instantly convert your Anna University CGPA into percentage (or
            percentage back to CGPA) for placements, scholarships, and higher
            studies.
          </p>
        </div>

        <CgpaToPercentageConverter />

        {/* Related Tools */}
        <div className="p-5 sm:p-6 rounded-3xl border border-gray-200 dark:border-zinc-800 bg-gray-50/70 dark:bg-[#141416] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <span className="text-sm font-bold text-gray-900 dark:text-gray-100">
            More student calculators
          </span>
          <div className="flex flex-wrap gap-2">
            {relatedTools.map((tool) => {
              const Icon = tool.icon
              return (
                <Link
                  key={tool.href}
                  href={tool.href}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 text-gray-700 dark:text-gray-300 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tool.label}</span>
                </Link>
              )
            })}
          </div>
        </div>
      </div>
    </main>
  )
}
