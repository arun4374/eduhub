import type { Metadata } from "next"
import { Suspense } from "react"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { ReportStatusForm } from "@/components/report/Reportstatusform"

export const metadata: Metadata = {
  title: "Check Report Status | Arivon",
  description:
    "Track the status of a bug report or suggestion you submitted using your ticket ID or email.",
  alternates: {
    canonical: "https://www.myarivon.in/report/status",
  },
}

export default function ReportStatusPage() {
  return (
    <main className="relative min-h-[70vh] bg-white dark:bg-[#0F0F0F] transition-colors duration-200 overflow-hidden">
      {/* Subtle top radial glow */}
      <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-72 w-[48rem] rounded-full bg-gradient-to-tr from-indigo-500/10 via-violet-500/10 to-sky-500/5 dark:from-indigo-500/15 dark:via-violet-500/10 dark:to-sky-500/5 blur-3xl" />

      <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-12 sm:pt-32 sm:pb-16 space-y-8">
        {/* Centered Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-500/30">
            Status Lookup
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-gray-50 tracking-tight">
            Check Report Status
          </h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 leading-relaxed">
            Enter your ticket ID for full details and progress, or look up by
            email if you lost your ticket ID.
          </p>
        </div>

        {/* Status Card */}
        <div className="p-6 sm:p-8 rounded-3xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] shadow-sm space-y-6">
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-gray-100 dark:border-zinc-800/80">
            <Link
              href="/report"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Submit a new report</span>
            </Link>
          </div>

          <Suspense
            fallback={
              <div className="animate-pulse h-40 bg-gray-100 dark:bg-zinc-900 rounded-2xl" />
            }
          >
            <ReportStatusForm />
          </Suspense>
        </div>
      </div>
    </main>
  )
}
