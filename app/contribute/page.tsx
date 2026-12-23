import type { Metadata } from "next"
import { ShieldCheck, Heart, Award } from "lucide-react"
import { ContributeForm } from "@/components/contribute/ContributeForm"

export const metadata: Metadata = {
  title: "Contribute Study Material | Arivon",
  description:
    "Share Anna University question papers, lecture notes, syllabus copies, or important questions with fellow engineering students on Arivon.",
  alternates: {
    canonical: "https://www.myarivon.in/contribute",
  },
}

const highlights = [
  {
    icon: ShieldCheck,
    text: "Reviewed before publishing",
  },
  {
    icon: Award,
    text: "Optional credit to contributors",
  },
  {
    icon: Heart,
    text: "Helps fellow students prepare",
  },
]

export default function ContributePage() {
  return (
    <main className="relative min-h-[70vh] bg-white dark:bg-[#0F0F0F] transition-colors duration-200 overflow-hidden">
      {/* Subtle top radial glow */}
      <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-72 w-[48rem] rounded-full bg-gradient-to-tr from-indigo-500/10 via-violet-500/10 to-emerald-500/5 dark:from-indigo-500/15 dark:via-violet-500/10 dark:to-emerald-500/5 blur-3xl" />

      <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-12 sm:pt-32 sm:pb-16 space-y-8">
        {/* Centered Header */}
        <div className="text-center max-w-2xl mx-auto space-y-4">
          <div className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-500/30">
            Community
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-gray-50 tracking-tight">
            Contribute Study Material
          </h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 leading-relaxed">
            Have a missing question paper, clean handwritten notes, or important
            questions? Share it here so we can review and publish it for
            everyone.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            {highlights.map((item) => {
              const Icon = item.icon
              return (
                <span
                  key={item.text}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 text-gray-600 dark:text-gray-400"
                >
                  <Icon className="h-3.5 w-3.5 text-indigo-500" />
                  {item.text}
                </span>
              )
            })}
          </div>
        </div>

        {/* Form Card */}
        <div className="p-6 sm:p-8 rounded-3xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] shadow-sm">
          <ContributeForm />
        </div>
      </div>
    </main>
  )
}
