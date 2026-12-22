'use client'

import React from "react"
import { Download, Edit3, Calendar } from "lucide-react"
import type { Document } from "@/data/mock-documents"

interface NotesListProps {
  documents: Document[]
}

export function NotesList({ documents }: NotesListProps) {
  const notes = documents.filter((doc) => doc.type === "notes")

  if (notes.length === 0) {
    return (
      <div
        id="no-notes-box"
        className="text-center py-12 px-6 border border-dashed border-gray-300 dark:border-zinc-800 rounded-2xl bg-gray-50/60 dark:bg-[#161618] select-none text-xs sm:text-sm text-gray-500 dark:text-gray-400 flex flex-col items-center justify-center gap-2"
      >
        <Edit3 className="h-6 w-6 text-gray-400" />
        <span>
          Lecture notes coming soon. Our syllabus curators are compiling them!
        </span>
      </div>
    )
  }

  const cleanFilename = (filename: string) =>
    filename.replace(/_/g, " ").replace(/\.pdf$/i, "")

  return (
    <div id="subject-notes-grid" className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {notes.map((note) => (
        <div
          id={`notes-card-${note._id}`}
          key={note._id}
          className="group p-5 rounded-2xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] hover:border-emerald-400/70 dark:hover:border-emerald-500/50 hover:shadow-lg hover:shadow-gray-900/5 dark:hover:shadow-black/30 hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between"
        >
          <div>
            <div className="inline-flex items-center gap-2 text-emerald-700 dark:text-emerald-300 text-xs font-semibold mb-3 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/15">
              <Edit3 className="h-3.5 w-3.5" />
              <span>Lecture Note</span>
            </div>

            <h4 className="font-bold text-sm text-gray-900 dark:text-gray-50 leading-snug line-clamp-2 select-text">
              {cleanFilename(note.pdf_filename)}
            </h4>

            <div className="flex items-center gap-1.5 mt-2.5 text-xs text-gray-500 dark:text-gray-400 font-mono">
              <Calendar className="h-3 w-3" />
              <span>Added {note.addedDate || "N/A"}</span>
            </div>
          </div>

          <a
            id={`notes-download-link-${note._id}`}
            href={note.file_url}
            target="_blank"
            rel="noopener noreferrer"
            download={`Arivon-${note.pdf_filename}`}
            className="mt-5 inline-flex items-center justify-center gap-1.5 w-full h-9 rounded-xl border border-gray-200 dark:border-zinc-700 text-xs font-semibold text-gray-700 dark:text-gray-200 hover:border-emerald-400 hover:text-emerald-700 hover:bg-emerald-50/70 dark:hover:border-emerald-500/60 dark:hover:text-emerald-300 dark:hover:bg-emerald-500/10 transition-colors"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download Notes (PDF)</span>
          </a>
        </div>
      ))}
    </div>
  )
}
