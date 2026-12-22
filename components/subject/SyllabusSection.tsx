'use client'

import React from "react"
import Markdown from "react-markdown"
import { BookOpen } from "lucide-react"

interface SyllabusSectionProps {
  syllabusMarkdown?: string
}

export function SyllabusSection({ syllabusMarkdown }: SyllabusSectionProps) {
  if (!syllabusMarkdown || !syllabusMarkdown.trim()) {
    return (
      <div
        id="no-syllabus-box"
        className="text-center py-12 px-6 border border-dashed border-gray-300 dark:border-zinc-800 rounded-2xl bg-gray-50/60 dark:bg-[#161618] select-none text-xs sm:text-sm text-gray-500 dark:text-gray-400 flex flex-col items-center justify-center gap-2"
      >
        <BookOpen className="h-6 w-6 text-gray-400" />
        <span>
          Syllabus coming soon. Check back shortly for unit descriptions.
        </span>
      </div>
    )
  }

  return (
    <div
      id="subject-syllabus-display"
      className="p-6 sm:p-7 rounded-2xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] shadow-sm transition-colors duration-200"
    >
      <div className="flex items-center gap-3 mb-5 border-b border-gray-100 dark:border-zinc-800/80 pb-4">
        <span className="p-2 bg-indigo-50 dark:bg-indigo-500/15 rounded-xl text-indigo-600 dark:text-indigo-400">
          <BookOpen className="h-4 w-4" />
        </span>
        <h3 className="font-bold text-base sm:text-lg text-gray-900 dark:text-gray-50 tracking-tight">
          Syllabus Unit-Wise Breakdown
        </h3>
      </div>

      <div className="markdown-body select-text prose prose-indigo max-w-none dark:prose-invert text-sm text-gray-600 dark:text-gray-400 space-y-4 leading-relaxed">
        <Markdown
          components={{
            h2: ({ ...props }) => (
              <h2
                className="text-base font-bold text-indigo-600 dark:text-indigo-400 mt-6 mb-2 select-text"
                {...props}
              />
            ),
            h3: ({ ...props }) => (
              <h3
                className="text-sm font-semibold text-gray-900 dark:text-gray-100 mt-4 mb-2 select-text"
                {...props}
              />
            ),
            ul: ({ ...props }) => (
              <ul
                className="list-disc pl-5 space-y-1.5 mb-4 select-text text-sm"
                {...props}
              />
            ),
            li: ({ ...props }) => (
              <li className="select-text leading-relaxed" {...props} />
            ),
            p: ({ ...props }) => (
              <p className="mb-3 select-text leading-relaxed" {...props} />
            ),
          }}
        >
          {syllabusMarkdown}
        </Markdown>
      </div>
    </div>
  )
}
