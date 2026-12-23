'use client'

import React, { useEffect, useState } from "react"
import { X, Download, ExternalLink, Eye } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

interface PdfPreviewModalProps {
  open: boolean
  title: string
  fileUrl: string
  filename?: string
  onClose: () => void
}

export function PdfPreviewModal({
  open,
  title,
  fileUrl,
  filename,
  onClose,
}: PdfPreviewModalProps) {
  const [useGoogleViewer, setUseGoogleViewer] = useState(false)

  useEffect(() => {
    setUseGoogleViewer(false)
  }, [fileUrl])

  useEffect(() => {
    if (!open) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", handleKey)
    return () => window.removeEventListener("keydown", handleKey)
  }, [open, onClose])

  const iframeSrc = useGoogleViewer
    ? `https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(fileUrl)}`
    : fileUrl

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl h-[86vh] rounded-3xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Modal Header */}
            <div className="px-4 sm:px-6 py-3.5 border-b border-gray-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3 bg-gray-50/80 dark:bg-zinc-900/70">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 shrink-0">
                  <Eye className="h-4 w-4" />
                </span>
                <h3 className="text-sm sm:text-base font-bold text-gray-900 dark:text-gray-50 truncate">
                  {title}
                </h3>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setUseGoogleViewer((v) => !v)}
                  className="hidden sm:inline-flex items-center h-8 px-3 rounded-lg border border-gray-200 dark:border-zinc-700 text-xs font-medium text-gray-600 dark:text-gray-300 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
                >
                  {useGoogleViewer ? "Direct Viewer" : "Compat Viewer"}
                </button>

                <a
                  href={fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 h-8 px-3 rounded-lg border border-gray-200 dark:border-zinc-700 text-xs font-medium text-gray-700 dark:text-gray-200 hover:border-indigo-400 transition-colors"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Open Tab</span>
                </a>

                <a
                  href={fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  download={filename ? `Arivon-${filename}` : undefined}
                  className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white text-xs font-semibold transition-colors"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download</span>
                </a>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close preview"
                  className="h-8 w-8 rounded-lg flex items-center justify-center text-gray-500 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-gray-200/70 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* PDF Frame */}
            <div className="flex-1 bg-gray-100 dark:bg-zinc-950 relative">
              <iframe
                src={iframeSrc}
                title={title}
                className="w-full h-full border-0"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
