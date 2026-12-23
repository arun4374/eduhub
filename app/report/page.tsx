import type { Metadata } from "next"
import { Suspense } from "react"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { ReportForm } from "@/components/report/ReportForm"

export const metadata: Metadata = {
  title: "Report an Issue | Arivon",
  description:
    "Found a bug, incorrect data, or have a suggestion? Let us know by filling out the report form. We appreciate your help in improving Arivon.",
  alternates: {
    canonical: "https://www.myarivon.in/report",
  },
}

export default function ReportPage() {
  return (
    <main className="relative min-h-[70vh] bg-white dark:bg-[#0F0F0F] transition-colors duration-200 overflow-hidden">
      {/* Subtle top radial glow */}
      <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-72 w-[48rem] rounded-full bg-gradient-to-tr from-indigo-500/10 via-violet-500/10 to-sky-500/5 dark:from-indigo-500/15 dark:via-violet-500/10 dark:to-sky-500/5 blur-3xl" />

      <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-12 sm:pt-32 sm:pb-16 space-y-8">
        {/* Centered Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-500/30">
            Issue Tracker
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-gray-50 tracking-tight">
            Report an Issue
          </h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 leading-relaxed">
            Found a broken link, incorrect syllabus data, or a bug? Share the
            details below and we&apos;ll look into it quickly.
          </p>
        </div>

        {/* Form Card */}
        <div className="p-6 sm:p-8 rounded-3xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-5 mb-6 border-b border-gray-100 dark:border-zinc-800/80">
            <div>
              <h2 className="text-base font-bold text-gray-900 dark:text-gray-50">
                Submit a report
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                You&apos;ll receive a ticket ID to track progress.
              </p>
            </div>
            <Link
              href="/report/status"
              className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-500/25 transition-colors"
            >
              <span>Check report status</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <Suspense
            fallback={
              <div className="animate-pulse h-96 bg-gray-100 dark:bg-zinc-900 rounded-2xl" />
            }
          >
            <ReportForm />
          </Suspense>
        </div>
      </div>
    </main>
  )
}
