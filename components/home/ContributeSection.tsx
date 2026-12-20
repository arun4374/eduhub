import React from "react"
import Link from "next/link"
import { UploadCloud, ArrowRight } from "lucide-react"

export function ContributeSection() {
  return (
    <section
      id="contribute-section"
      className="pb-16 md:pb-20 bg-white dark:bg-[#0F0F0F] transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-gray-200 dark:border-zinc-800 bg-gray-50/80 dark:bg-[#161618] p-7 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          {/* Subtle ambient glow */}
          <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-indigo-500/10 dark:bg-indigo-500/15 blur-3xl" />

          <div className="relative z-10 flex items-start gap-4 max-w-2xl">
            <div className="p-3 rounded-2xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 shrink-0">
              <UploadCloud className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900 dark:text-gray-50 tracking-tight">
                Have notes or a missing question paper?
              </h2>
              <p className="mt-1.5 text-sm sm:text-base text-gray-600 dark:text-gray-400 leading-relaxed">
                Share PDFs or Drive links with fellow Anna University students.
                Every submission is reviewed before publishing.
              </p>
            </div>
          </div>

          <Link
            id="home-contribute-cta"
            href="/contribute"
            className="relative z-10 inline-flex items-center justify-center gap-2 h-11 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white text-sm font-semibold transition-colors shrink-0"
          >
            <span>Contribute Material</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  )
}
