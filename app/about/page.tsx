import type { Metadata } from "next"
import Link from "next/link"
import {
  GraduationCap,
  Heart,
  Layers,
  FileText,
  BookOpen,
  Calculator,
  Newspaper,
  ArrowRight,
  ShieldCheck,
} from "lucide-react"

export const metadata: Metadata = {
  title: "About Us | Arivon",
  description:
    "Learn about Arivon — an independent educational resource hub helping Anna University engineering students access question papers, notes, syllabus checklists, and calculators for free.",
  alternates: {
    canonical: "https://www.myarivon.in/about",
  },
}

const pillars = [
  {
    icon: Heart,
    title: "Free & Accessible",
    description:
      "Every question paper, syllabus breakdown, and academic calculator on Arivon is free to use without mandatory sign-ups.",
    iconClass:
      "bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400",
  },
  {
    icon: Layers,
    title: "Cleanly Organized",
    description:
      "Resources are sorted by department, regulation, and semester so you spend time studying instead of hunting across dead links.",
    iconClass:
      "bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400",
  },
  {
    icon: GraduationCap,
    title: "Student-Focused",
    description:
      "Built specifically around Anna University engineering workflows — from internal exams and attendance tracking to final-year projects.",
    iconClass:
      "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
  },
]

const offerings = [
  {
    icon: FileText,
    title: "Question Paper Bank",
    description:
      "Fast, searchable archive of previous semester exam papers with direct PDF downloads.",
    href: "/question-papers",
  },
  {
    icon: BookOpen,
    title: "Departments & Syllabus",
    description:
      "Subject-wise hubs covering CSE, ECE, EEE, MECH, and CIVIL with unit-wise syllabus breakdowns.",
    href: "/department",
  },
  {
    icon: Calculator,
    title: "Student Toolkit",
    description:
      "Browser-based GPA, CGPA, and Attendance calculators tailored to Anna University regulations.",
    href: "/tools",
  },
  {
    icon: Newspaper,
    title: "Articles & Exam Guides",
    description:
      "Practical guides on exam preparation, revaluation, attendance rules, results, and college transfers.",
    href: "/articles",
  },
]

export default function AboutPage() {
  return (
    <main className="relative min-h-[70vh] bg-white dark:bg-[#0F0F0F] transition-colors duration-200 overflow-hidden">
      {/* Subtle top radial glow */}
      <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-72 w-[48rem] rounded-full bg-gradient-to-tr from-indigo-500/10 via-violet-500/10 to-sky-500/5 dark:from-indigo-500/15 dark:via-violet-500/10 dark:to-sky-500/5 blur-3xl" />

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16 sm:pt-32 sm:pb-20 space-y-12">
        {/* Centered Header */}
        <div className="text-center max-w-2xl mx-auto space-y-4">
          <div className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-500/30">
            About Arivon
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-gray-900 dark:text-gray-50 tracking-tight leading-[1.12]">
            Making engineering study resources{" "}
            <span className="bg-gradient-to-r from-indigo-600 to-violet-600 dark:from-indigo-400 dark:to-violet-400 bg-clip-text text-transparent">
              simple &amp; reliable.
            </span>
          </h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 leading-relaxed">
            Arivon (<strong>myarivon.in</strong>) was created to solve a
            problem every Anna University student faces: scattered notes,
            broken PDF links, and outdated calculators across dozens of websites.
          </p>
        </div>

        {/* 3 Value Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {pillars.map((item) => {
            const Icon = item.icon
            return (
              <div
                key={item.title}
                className="p-6 rounded-3xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] space-y-4"
              >
                <div className={`p-3 rounded-2xl w-fit ${item.iconClass}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-gray-900 dark:text-gray-50">
                    {item.title}
                  </h2>
                  <p className="mt-1.5 text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            )
          })}
        </div>

        {/* What You'll Find */}
        <section className="space-y-5">
          <div className="text-center sm:text-left">
            <h2 className="text-2xl font-extrabold text-gray-900 dark:text-gray-50 tracking-tight">
              What You&apos;ll Find Here
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Everything you need for a semester in one fast, distraction-free hub.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {offerings.map((item) => {
              const Icon = item.icon
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group p-6 rounded-3xl border border-gray-200 dark:border-zinc-800 bg-gray-50/70 dark:bg-[#161618] hover:border-indigo-300 dark:hover:border-indigo-500/50 hover:bg-white dark:hover:bg-[#1A1A1F] transition-all duration-200 flex items-start gap-4"
                >
                  <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 shrink-0">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-gray-900 dark:text-gray-50 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </Link>
              )
            })}
          </div>
        </section>

        {/* Disclaimer Note */}
        <div className="p-5 sm:p-6 rounded-3xl border border-gray-200 dark:border-zinc-800 bg-gray-50/70 dark:bg-[#141416] flex items-start gap-3.5">
          <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 shrink-0">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
            <p className="font-semibold text-gray-900 dark:text-gray-100 mb-0.5">
              Independent Student Resource
            </p>
            Arivon is an independent platform built for educational reference
            and is <strong>not officially affiliated with Anna University</strong>.
            For official exam timetables, circulars, and results, always confirm
            with official university portals.
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="p-7 sm:p-9 rounded-3xl border border-indigo-200/80 dark:border-indigo-500/25 bg-gradient-to-br from-indigo-50 via-white to-violet-50/70 dark:from-indigo-950/40 dark:via-[#16161B] dark:to-violet-950/25 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <h2 className="text-xl font-extrabold text-gray-900 dark:text-gray-50">
              Want to help Arivon grow?
            </h2>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
              Share missing question papers or lecture notes, or reach out with feedback.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/contribute"
              className="inline-flex items-center gap-1.5 h-10 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white text-sm font-semibold transition-colors"
            >
              <span>Contribute</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center h-10 px-5 rounded-xl border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-gray-800 dark:text-gray-200 hover:border-indigo-400 text-sm font-semibold transition-colors"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </div>
    </main>
  )
}
