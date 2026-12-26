import React from "react"
import Link from "next/link"
import Image from "next/image"
import type { Metadata } from "next"
import { DEPARTMENTS, type DepartmentConfig } from "@/config/departments"
import { SyllabusPdfCard } from "@/components/shared/SyllabusPdfCard"
import { getSubjectCountsByDepartment } from "@/lib/subjects"
import { getQuestionPaperCountsByDepartment } from "@/lib/documents"
import {
  Laptop,
  Cpu,
  Zap,
  Settings,
  Building,
  Globe,
  Brain,
  Shield,
  ArrowUpRight,
  GraduationCap,
  FileText,
  type LucideProps,
} from "lucide-react"

export const metadata: Metadata = {
  title: "Engineering Departments — Arivon Anna University",
  description:
    "Choose your engineering discipline to view syllabus, lecture notes, textbook solutions and semester question papers for CSE, ECE, EEE, MECH, CIVIL, IT, AI & DS, and Cyber Security branches.",
  alternates: {
    canonical: "https://www.myarivon.in/department",
  },
}

const iconMap: Record<
  DepartmentConfig["iconName"],
  React.ComponentType<LucideProps>
> = {
  Laptop,
  Cpu,
  Zap,
  Settings,
  Building,
  Globe,
  Brain,
  Shield,
}

export default async function DepartmentsPage() {
  let subjectCounts: Record<string, number> = {}
  let qpCounts: Record<string, number> = {}

  try {
    ;[subjectCounts, qpCounts] = await Promise.all([
      getSubjectCountsByDepartment(),
      getQuestionPaperCountsByDepartment(),
    ])
  } catch (error) {
    console.error("Failed to fetch department counts:", error)
  }

  const getSubjectCount = (shortName: string) =>
    subjectCounts[shortName.toUpperCase()] ?? 0
  const getQPCount = (shortName: string) =>
    qpCounts[shortName.toUpperCase()] ?? 0

  return (
    <main
      id="departments-directory-page"
      className="relative min-h-[70vh] bg-white dark:bg-[#0F0F0F] transition-colors duration-200 overflow-hidden"
    >
      {/* Subtle top radial glow */}
      <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-72 w-[48rem] rounded-full bg-gradient-to-tr from-indigo-500/10 via-violet-500/10 to-sky-500/5 dark:from-indigo-500/15 dark:via-violet-500/10 dark:to-sky-500/5 blur-3xl" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-12 sm:pt-32 sm:pb-16 space-y-12">
        {/* Centered Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3 select-text">
          <div className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-500/30">
            Departments
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-gray-900 dark:text-gray-50 tracking-tight">
            Engineering Branches
          </h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 leading-relaxed">
            Select your department below to explore curated syllabus checklists,
            unit-wise lecture notes, and previous semester question papers.
          </p>
        </div>

        {/* Branches Grid */}
        <div
          id="dept-directory-grid"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {DEPARTMENTS.map((dept) => {
            const Icon = iconMap[dept.iconName] || Laptop
            const subjectCount = getSubjectCount(dept.shortName)
            const qpCount = getQPCount(dept.shortName)

            return (
              <Link
                id={`directory-card-${dept.slug}`}
                key={dept.slug}
                href={`/department/${dept.slug}`}
                className="group flex flex-col overflow-hidden rounded-3xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] hover:border-indigo-300 dark:hover:border-indigo-500/50 hover:shadow-xl hover:shadow-gray-900/5 dark:hover:shadow-black/40 hover:-translate-y-0.5 transition-all duration-300"
              >
                {/* Cover Image */}
                <div className="relative h-40 w-full overflow-hidden bg-gray-100 dark:bg-zinc-900">
                  <Image
                    src={dept.bannerImage}
                    alt={`${dept.fullName} Engineering`}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/20 to-transparent" />

                  <div className="absolute top-3.5 left-3.5 p-2.5 rounded-xl bg-white/90 dark:bg-zinc-900/85 backdrop-blur-md text-indigo-600 dark:text-indigo-400 shadow-sm ring-1 ring-black/5 dark:ring-white/10">
                    <Icon className="h-5 w-5" />
                  </div>

                  <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold tracking-wide bg-white/90 dark:bg-zinc-900/85 backdrop-blur-md text-gray-900 dark:text-gray-100">
                      {dept.shortName}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-black/55 backdrop-blur-md text-white">
                        <GraduationCap className="h-3 w-3" />
                        {subjectCount}{" "}
                        {subjectCount === 1 ? "Subject" : "Subjects"}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-black/55 backdrop-blur-md text-white">
                        <FileText className="h-3 w-3" />
                        {qpCount} {qpCount === 1 ? "QP" : "QPs"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card Body */}
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <h2 className="text-lg font-bold text-gray-900 dark:text-gray-50 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                      {dept.fullName}
                    </h2>
                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-400 leading-relaxed line-clamp-3">
                      {dept.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-gray-100 dark:border-zinc-800/80 flex items-center justify-between text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                    <span>Browse branch materials</span>
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </div>
              </Link>
            )
          })}
        </div>

        <SyllabusPdfCard compact />
      </div>
    </main>
  )
}
