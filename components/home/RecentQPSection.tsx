'use client'

import React from "react"
import Link from "next/link"
import { ArrowRight, Download, FileText } from "lucide-react"
import { MOCK_DOCUMENTS, Document } from "@/data/mock-documents"
import { MOCK_SUBJECTS } from "@/data/mock-subjects"

export function RecentQPSection() {
  // Sort question papers newest first and keep one entry per subject (up to 5)
  const allQPs = MOCK_DOCUMENTS.filter(
    (doc) => doc.type === "question_paper"
  ).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )

  const recentUniqueQPs: Document[] = []
  const seenSubjectIds = new Set<string>()

  for (const qp of allQPs) {
    if (!seenSubjectIds.has(qp.subjectId)) {
      recentUniqueQPs.push(qp)
      seenSubjectIds.add(qp.subjectId)
    }
    if (recentUniqueQPs.length >= 5) break
  }

  const getSubject = (subjectId: string) =>
    MOCK_SUBJECTS.find((sub) => sub._id === subjectId)

  return (
    <section
      id="recent-qp-section"
      className="py-16 md:py-20 bg-white dark:bg-[#0F0F0F] transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-gray-50 tracking-tight">
              Recently Added Question Papers
            </h2>
            <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 mt-1.5">
              Latest semester exam papers ready for quick download.
            </p>
          </div>

          <Link
            id="view-all-qps-top-link"
            href="/question-papers"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors shrink-0 self-start sm:self-auto"
          >
            <span>Browse all</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Clean Unified List */}
        <div
          id="recent-qp-list"
          className="rounded-3xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] divide-y divide-gray-200/80 dark:divide-zinc-800/80 overflow-hidden"
        >
          {recentUniqueQPs.map((qp) => {
            const subject = getSubject(qp.subjectId)
            const code = subject ? subject.code : "N/A"
            const slug = subject ? subject.slug : ""

            return (
              <div
                id={`recent-qp-row-${qp._id}`}
                key={qp._id}
                className="group flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-5 sm:px-6 py-4 hover:bg-gray-50/80 dark:hover:bg-white/[0.025] transition-colors"
              >
                {/* Left: Icon + Subject Info */}
                <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                  <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 shrink-0">
                    <FileText className="h-4 w-4" />
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      {slug ? (
                        <Link
                          id={`subject-link-${qp._id}`}
                          href={`/subject/${slug}`}
                          className="font-semibold text-sm sm:text-base text-gray-900 dark:text-gray-50 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors truncate"
                        >
                          {qp.subject_name}
                        </Link>
                      ) : (
                        <span className="font-semibold text-sm sm:text-base text-gray-900 dark:text-gray-50 truncate">
                          {qp.subject_name}
                        </span>
                      )}
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md font-mono text-[11px] font-semibold bg-gray-100 dark:bg-zinc-800 text-gray-700 dark:text-gray-300 shrink-0">
                        {code}
                      </span>
                    </div>

                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-gray-500 dark:text-gray-400">
                      <span>{qp.department}</span>
                      <span className="text-gray-300 dark:text-zinc-700">•</span>
                      <span>Reg {qp.regulation}</span>
                      <span className="text-gray-300 dark:text-zinc-700">•</span>
                      <span className="font-mono">{qp.exam_period}</span>
                    </div>
                  </div>
                </div>

                {/* Right: Download Action */}
                <a
                  id={`download-link-${qp._id}`}
                  href={qp.file_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  download={`Arivon-${qp.pdf_filename}`}
                  className="inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-xl border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-900/70 text-xs font-semibold text-gray-700 dark:text-gray-200 hover:border-indigo-400 hover:text-indigo-600 hover:bg-indigo-50/60 dark:hover:border-indigo-500/60 dark:hover:text-indigo-300 dark:hover:bg-indigo-500/10 transition-colors shrink-0 sm:ml-4"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download</span>
                </a>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
