'use client'

import React, { useState } from "react"
import { Download, FileText, Eye } from "lucide-react"
import type { Document } from "@/data/mock-documents"
import { PdfPreviewModal } from "@/components/shared/PdfPreviewModal"

interface QPTableProps {
  documents: Document[]
}

export function QPTable({ documents }: QPTableProps) {
  const qps = documents.filter((doc) => doc.type === "question_paper")
  const [previewDoc, setPreviewDoc] = useState<Document | null>(null)

  if (qps.length === 0) {
    return (
      <div
        id="no-qps-box"
        className="text-center py-12 px-6 border border-dashed border-gray-300 dark:border-zinc-800 rounded-2xl bg-gray-50/60 dark:bg-[#161618] select-none text-xs sm:text-sm text-gray-500 dark:text-gray-400 flex flex-col items-center justify-center gap-2"
      >
        <FileText className="h-6 w-6 text-gray-400" />
        <span>Question papers are being compiled. Check back soon!</span>
      </div>
    )
  }

  return (
    <>
      <div
        id="subject-qps-list"
        className="border border-gray-200 dark:border-zinc-800 rounded-2xl overflow-hidden bg-white dark:bg-[#161618] shadow-sm"
      >
        <div className="overflow-x-auto">
          <table id="subject-qp-tbl" className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-900/80 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                <th className="py-3 pl-5 pr-3 whitespace-nowrap">Exam Period</th>
                <th className="py-3 px-3 whitespace-nowrap">Regulation</th>
                <th className="py-3 px-3 text-center whitespace-nowrap">Sem</th>
                <th className="py-3 pl-3 pr-5 text-right whitespace-nowrap">Paper</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-zinc-800/80">
              {qps.map((qp) => (
                <tr
                  id={`row-qp-${qp._id}`}
                  key={qp._id}
                  className="hover:bg-gray-50/80 dark:hover:bg-white/[0.025] transition-colors"
                >
                  <td className="py-3.5 pl-5 pr-3 font-mono text-sm font-semibold text-gray-900 dark:text-gray-100 whitespace-nowrap">
                    {qp.exam_period}
                  </td>
                  <td className="py-3.5 px-3 whitespace-nowrap">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border border-indigo-200/80 dark:border-indigo-500/30 bg-indigo-50/70 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300">
                      Reg {qp.regulation}
                    </span>
                  </td>
                  <td className="py-3.5 px-3 text-center whitespace-nowrap">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-gray-100 dark:bg-zinc-800 text-[11px] font-bold text-gray-700 dark:text-gray-300">
                      {qp.semester}
                    </span>
                  </td>
                  <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setPreviewDoc(qp)}
                        className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-gray-200 dark:border-zinc-700 text-xs font-medium text-gray-700 dark:text-gray-200 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">Preview</span>
                      </button>
                      <a
                        id={`subject-download-link-${qp._id}`}
                        href={qp.file_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        download={`Arivon-${qp.pdf_filename}`}
                        className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white text-xs font-semibold transition-colors"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>PDF</span>
                      </a>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <PdfPreviewModal
        open={!!previewDoc}
        title={
          previewDoc
            ? `${previewDoc.subject_name} — ${previewDoc.exam_period}`
            : ""
        }
        fileUrl={previewDoc?.file_url || ""}
        filename={previewDoc?.pdf_filename}
        onClose={() => setPreviewDoc(null)}
      />
    </>
  )
}
