"use client"

import { useState, useMemo } from "react"
import Link from "next/link"
import {
  Search,
  X,
  ArrowUpRight,
  Compass,
  Building2,
  BookOpen,
  FileText,
  Inbox,
} from "lucide-react"
import type { Document } from "@/lib/documents"
import type { SubjectSummary } from "@/lib/subjects"
import type { DepartmentConfig } from "@/config/departments"
import { Button } from "@/components/ui/button"

type QPDocument = Document & { code?: string; slug?: string }

interface SitemapClientProps {
  staticPages: { name: string; href: string }[]
  departments: DepartmentConfig[]
  subjects: SubjectSummary[]
  questionPapers: QPDocument[]
}

function SitemapSection({
  id,
  icon: Icon,
  title,
  count,
  children,
}: {
  id: string
  icon: React.ComponentType<{ className?: string }>
  title: string
  count: number
  children: React.ReactNode
}) {
  return (
    <section
      id={id}
      className="scroll-mt-24 p-6 sm:p-7 rounded-3xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618]"
    >
      <div className="flex items-center justify-between gap-3 pb-4 mb-5 border-b border-gray-100 dark:border-zinc-800/80">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 shrink-0">
            <Icon className="h-4 w-4" />
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-gray-50 tracking-tight">
            {title}
          </h2>
        </div>
        <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold font-mono bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-gray-400">
          {count}
        </span>
      </div>
      {children}
    </section>
  )
}

function SitemapLinkItem({
  href,
  label,
  meta,
}: {
  href: string
  label: string
  meta?: string
}) {
  return (
    <Link
      href={href}
      className="group flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-gray-50/70 dark:bg-zinc-900/50 border border-transparent hover:border-indigo-200 dark:hover:border-indigo-500/30 hover:bg-indigo-50/60 dark:hover:bg-indigo-500/10 transition-colors min-w-0"
    >
      <div className="min-w-0">
        <p className="text-sm font-medium text-gray-800 dark:text-gray-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 truncate transition-colors">
          {label}
        </p>
        {meta && (
          <p className="text-[11px] font-mono text-gray-500 dark:text-gray-400 truncate mt-0.5">
            {meta}
          </p>
        )}
      </div>
      <ArrowUpRight className="h-3.5 w-3.5 text-gray-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
    </Link>
  )
}

export function SitemapClient({
  staticPages,
  departments,
  subjects,
  questionPapers,
}: SitemapClientProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const term = searchTerm.toLowerCase().trim()

  // Filter out incomplete records once before searching so empty sections never render
  const validSubjects = useMemo(
    () => subjects.filter((s) => Boolean(s.slug)),
    [subjects]
  )
  const validQuestionPapers = useMemo(
    () =>
      questionPapers.filter(
        (d) => d.type === "question_paper" && Boolean(d.slug)
      ),
    [questionPapers]
  )

  const filteredStaticPages = useMemo(() => {
    if (!term) return staticPages
    return staticPages.filter(
      (page) =>
        page.name.toLowerCase().includes(term) ||
        page.href.toLowerCase().includes(term)
    )
  }, [term, staticPages])

  const filteredDepartments = useMemo(() => {
    if (!term) return departments
    return departments.filter(
      (dept) =>
        dept.fullName.toLowerCase().includes(term) ||
        dept.shortName.toLowerCase().includes(term)
    )
  }, [term, departments])

  const filteredSubjects = useMemo(() => {
    if (!term) return validSubjects
    return validSubjects.filter(
      (subject) =>
        subject.name.toLowerCase().includes(term) ||
        subject.code.toLowerCase().includes(term)
    )
  }, [term, validSubjects])

  const filteredQuestionPapers = useMemo(() => {
    if (!term) return validQuestionPapers
    return validQuestionPapers.filter(
      (doc) =>
        doc.subject_name.toLowerCase().includes(term) ||
        (doc.code || "").toLowerCase().includes(term) ||
        doc.exam_period.toLowerCase().includes(term)
    )
  }, [term, validQuestionPapers])

  const noResults =
    filteredStaticPages.length === 0 &&
    filteredDepartments.length === 0 &&
    filteredSubjects.length === 0 &&
    filteredQuestionPapers.length === 0

  const jumpLinks = [
    { id: "sitemap-pages", label: "Main Pages", count: filteredStaticPages.length },
    { id: "sitemap-departments", label: "Departments", count: filteredDepartments.length },
    { id: "sitemap-subjects", label: "Subjects", count: filteredSubjects.length },
    { id: "sitemap-qps", label: "Question Papers", count: filteredQuestionPapers.length },
  ].filter((item) => item.count > 0)

  return (
    <div className="space-y-6">
      {/* Search Bar */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 rounded-2xl border border-gray-200 dark:border-zinc-800 bg-white/90 dark:bg-[#161618]/90 backdrop-blur-md p-1.5 pl-4 shadow-lg shadow-indigo-500/5 focus-within:border-indigo-500 dark:focus-within:border-indigo-400 focus-within:ring-4 focus-within:ring-indigo-500/10 transition-all">
          <Search className="h-5 w-5 text-gray-400 shrink-0" />
          <input
            id="sitemap-search-input"
            type="text"
            placeholder="Filter sitemap (e.g., 'CSE', 'CS3401', 'Privacy')..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full h-11 bg-transparent text-sm sm:text-base text-gray-900 dark:text-gray-50 placeholder:text-gray-400 dark:placeholder:text-gray-500 outline-none px-2"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm("")}
              aria-label="Clear filter"
              className="p-2 rounded-xl text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer shrink-0"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Section Jump Pills */}
        {jumpLinks.length > 0 && (
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 px-1">
            {jumpLinks.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 text-gray-700 dark:text-gray-300 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
              >
                <span>{item.label}</span>
                <span className="font-mono text-[10px] text-gray-400 dark:text-gray-500">
                  {item.count}
                </span>
              </a>
            ))}
          </div>
        )}
      </div>

      {/* Sections */}
      <div className="space-y-5">
        {filteredStaticPages.length > 0 && (
          <SitemapSection
            id="sitemap-pages"
            icon={Compass}
            title="Main Pages"
            count={filteredStaticPages.length}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {filteredStaticPages.map((page) => (
                <SitemapLinkItem
                  key={page.href}
                  href={page.href}
                  label={page.name}
                  meta={page.href}
                />
              ))}
            </div>
          </SitemapSection>
        )}

        {filteredDepartments.length > 0 && (
          <SitemapSection
            id="sitemap-departments"
            icon={Building2}
            title="Departments"
            count={filteredDepartments.length}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {filteredDepartments.map((dept) => (
                <SitemapLinkItem
                  key={dept.slug}
                  href={`/department/${dept.slug}`}
                  label={dept.fullName}
                  meta={dept.shortName}
                />
              ))}
            </div>
          </SitemapSection>
        )}

        {filteredSubjects.length > 0 && (
          <SitemapSection
            id="sitemap-subjects"
            icon={BookOpen}
            title="Subjects & Syllabus"
            count={filteredSubjects.length}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {filteredSubjects.map((s) => (
                <SitemapLinkItem
                  key={s.slug}
                  href={`/subject/${s.slug}`}
                  label={s.name}
                  meta={s.code}
                />
              ))}
            </div>
          </SitemapSection>
        )}

        {filteredQuestionPapers.length > 0 && (
          <SitemapSection
            id="sitemap-qps"
            icon={FileText}
            title="Question Papers"
            count={filteredQuestionPapers.length}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {filteredQuestionPapers.map((d) => (
                <SitemapLinkItem
                  key={d._id}
                  href={`/question-papers/${d.slug}`}
                  label={d.subject_name}
                  meta={[d.code, d.exam_period].filter(Boolean).join(" • ")}
                />
              ))}
            </div>
          </SitemapSection>
        )}
      </div>

      {/* Empty State */}
      {noResults && (
        <div className="text-center py-16 px-6 border border-dashed border-gray-300 dark:border-zinc-800 rounded-3xl bg-gray-50/70 dark:bg-[#161618]">
          <div className="w-12 h-12 rounded-2xl bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 flex items-center justify-center mx-auto mb-4">
            <Inbox className="h-6 w-6 text-gray-400" />
          </div>
          <p className="text-base font-bold text-gray-900 dark:text-gray-50">
            No matching pages found
          </p>
          <p className="mt-1.5 text-sm text-gray-500 dark:text-gray-400">
            Try a different keyword or clear your search filter.
          </p>
          <Button
            type="button"
            size="sm"
            onClick={() => setSearchTerm("")}
            className="mt-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white cursor-pointer"
          >
            Clear search
          </Button>
        </div>
      )}
    </div>
  )
}
