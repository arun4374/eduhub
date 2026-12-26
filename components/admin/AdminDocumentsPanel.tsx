'use client'

import React, { useEffect, useMemo, useState } from "react"
import {
  FileText,
  Plus,
  ExternalLink,
  Pencil,
  Trash2,
  Check,
  X,
  Search,
} from "lucide-react"

export interface AdminSubjectOption {
  _id: string
  code: string
  name: string
  department: string
  semester: string
  regulation: string
  slug: string
}

export interface AdminDocumentItem {
  _id: string
  subjectId: string
  type: "question_paper" | "notes" | "syllabus" | "reference"
  slug?: string
  subject_name: string
  code: string
  file_url: string
  pdf_filename: string
  exam_period?: string
  regulation: string
  department: string
  semester: string
  addedDate?: string
  createdAt?: string
}

const TYPE_OPTIONS: { id: AdminDocumentItem["type"]; label: string }[] = [
  { id: "question_paper", label: "Question Paper" },
  { id: "notes", label: "Notes" },
  { id: "syllabus", label: "Syllabus" },
  { id: "reference", label: "Reference" },
]

const TYPE_BADGE: Record<string, string> = {
  question_paper:
    "bg-indigo-50 text-indigo-700 border-indigo-200/70 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/30",
  notes:
    "bg-emerald-50 text-emerald-700 border-emerald-200/70 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30",
  syllabus:
    "bg-amber-50 text-amber-700 border-amber-200/70 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30",
  reference:
    "bg-sky-50 text-sky-700 border-sky-200/70 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30",
}

export function AdminDocumentsPanel({
  subjects,
  documents,
  query,
  onDocumentsChange,
  onFeedback,
}: {
  subjects: AdminSubjectOption[]
  documents: AdminDocumentItem[]
  query: string
  onDocumentsChange: React.Dispatch<React.SetStateAction<AdminDocumentItem[]>>
  onFeedback: (fb: { type: "success" | "error"; message: string } | null) => void
}) {
  const [typeFilter, setTypeFilter] = useState<string>("all")

  // Add form state
  const [subjectSearch, setSubjectSearch] = useState("")
  const [selectedSubjectId, setSelectedSubjectId] = useState(
    subjects[0]?._id || ""
  )
  const [docType, setDocType] =
    useState<AdminDocumentItem["type"]>("question_paper")
  const [fileUrl, setFileUrl] = useState("")
  const [pdfFilename, setPdfFilename] = useState("")
  const [examPeriod, setExamPeriod] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  // Edit / Delete state
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editSubjectName, setEditSubjectName] = useState("")
  const [editCode, setEditCode] = useState("")
  const [editUrl, setEditUrl] = useState("")
  const [editFilename, setEditFilename] = useState("")
  const [editExamPeriod, setEditExamPeriod] = useState("")
  const [editType, setEditType] =
    useState<AdminDocumentItem["type"]>("question_paper")
  const [busyId, setBusyId] = useState<string | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [visibleCount, setVisibleCount] = useState(25)

  const matchingSubjects = useMemo(() => {
    const q = subjectSearch.trim().toLowerCase()
    if (!q) return subjects.slice(0, 60)
    return subjects
      .filter(
        (s) =>
          s.code.toLowerCase().includes(q) ||
          s.name.toLowerCase().includes(q) ||
          s.department.toLowerCase().includes(q)
      )
      .slice(0, 60)
  }, [subjects, subjectSearch])

  useEffect(() => {
    if (
      matchingSubjects.length === 0 ||
      !matchingSubjects.some((s) => s._id === selectedSubjectId)
    ) {
      setSelectedSubjectId(matchingSubjects[0]?._id || "")
    }
  }, [matchingSubjects, selectedSubjectId])

  const filteredDocs = useMemo(() => {
    const q = query.trim().toLowerCase()
    return documents.filter((d) => {
      if (typeFilter !== "all" && d.type !== typeFilter) return false
      if (!q) return true
      return (
        d.code.toLowerCase().includes(q) ||
        d.subject_name.toLowerCase().includes(q) ||
        d.department.toLowerCase().includes(q) ||
        (d.exam_period || "").toLowerCase().includes(q) ||
        d.pdf_filename.toLowerCase().includes(q)
      )
    })
  }, [documents, typeFilter, query])

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError(null)
    onFeedback(null)

    if (!selectedSubjectId) {
      setFormError("Please select a subject.")
      return
    }
    if (!fileUrl.trim() || !/^https?:\/\//i.test(fileUrl.trim())) {
      setFormError("Please enter a valid PDF URL starting with http:// or https://.")
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch("/api/admin/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subjectId: selectedSubjectId,
          type: docType,
          file_url: fileUrl.trim(),
          pdf_filename: pdfFilename.trim(),
          exam_period: examPeriod.trim(),
        }),
      })
      const data = await res.json()
      if (!res.ok || !data?.success) {
        setFormError(data?.message || "Failed to add document.")
        return
      }
      const d = data.document
      onDocumentsChange((prev) => [
        {
          _id: String(d._id),
          subjectId: String(d.subjectId),
          type: d.type,
          slug: d.slug || "",
          subject_name: d.subject_name,
          code: d.code,
          file_url: d.file_url,
          pdf_filename: d.pdf_filename,
          exam_period: d.exam_period || "",
          regulation: d.regulation,
          department: d.department,
          semester: d.semester,
          addedDate: d.addedDate || "",
          createdAt: d.createdAt || new Date().toISOString(),
        },
        ...prev,
      ])
      setFileUrl("")
      setPdfFilename("")
      setExamPeriod("")
      onFeedback({
        type: "success",
        message: `Added ${d.code} (${d.type.replace("_", " ")}) successfully.`,
      })
    } catch {
      setFormError("Network error while adding document.")
    } finally {
      setSubmitting(false)
    }
  }

  const startEdit = (doc: AdminDocumentItem) => {
    setEditingId(doc._id)
    setEditSubjectName(doc.subject_name)
    setEditCode(doc.code)
    setEditUrl(doc.file_url)
    setEditFilename(doc.pdf_filename)
    setEditExamPeriod(doc.exam_period || "")
    setEditType(doc.type)
  }

  const handleSaveEdit = async (id: string) => {
    setBusyId(id)
    onFeedback(null)
    try {
      const res = await fetch("/api/admin/documents", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          type: editType,
          subject_name: editSubjectName.trim(),
          code: editCode.trim(),
          file_url: editUrl.trim(),
          pdf_filename: editFilename.trim(),
          exam_period: editExamPeriod.trim(),
        }),
      })
      const data = await res.json()
      if (!res.ok || !data?.success) {
        onFeedback({
          type: "error",
          message: data?.message || "Failed to update document.",
        })
        return
      }
      onDocumentsChange((prev) =>
        prev.map((d) =>
          d._id === id
            ? {
                ...d,
                type: data.document.type,
                subject_name: data.document.subject_name,
                code: data.document.code,
                file_url: data.document.file_url,
                pdf_filename: data.document.pdf_filename,
                exam_period: data.document.exam_period || "",
              }
            : d
        )
      )
      setEditingId(null)
      onFeedback({ type: "success", message: "Document updated." })
    } catch {
      onFeedback({
        type: "error",
        message: "Network error while updating document.",
      })
    } finally {
      setBusyId(null)
    }
  }

  const handleDelete = async (id: string) => {
    setBusyId(id)
    onFeedback(null)
    try {
      const res = await fetch(`/api/admin/documents?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      })
      const data = await res.json()
      if (!res.ok || !data?.success) {
        onFeedback({
          type: "error",
          message: data?.message || "Failed to delete document.",
        })
        return
      }
      onDocumentsChange((prev) => prev.filter((d) => d._id !== id))
      setConfirmDeleteId(null)
      onFeedback({ type: "success", message: "Document deleted." })
    } catch {
      onFeedback({
        type: "error",
        message: "Network error while deleting document.",
      })
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-6">
      {/* Add Document Form */}
      <form
        onSubmit={handleAdd}
        noValidate
        className="overflow-hidden rounded-2xl border border-gray-200/80 dark:border-zinc-800 bg-white dark:bg-[#141417] shadow-xs"
      >
        <div className="px-5 py-4 border-b border-gray-100 dark:border-zinc-800/80 flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
            <FileText className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-gray-900 dark:text-white">
              Add Question Paper or Note
            </h3>
            <p className="text-[11px] text-gray-500 dark:text-gray-400">
              Automatically links metadata (department, semester, regulation) from the selected subject.
            </p>
          </div>
        </div>

        <div className="p-5 space-y-4">
          {formError && (
            <div className="px-3.5 py-2.5 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 text-xs font-medium text-red-700 dark:text-red-300">
              {formError}
            </div>
          )}

          {/* Type Selector */}
          <div className="flex flex-wrap gap-2">
            {TYPE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setDocType(opt.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
                  docType === opt.id
                    ? "bg-indigo-600 text-white border-indigo-600"
                    : "bg-gray-50 dark:bg-zinc-900 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-zinc-800"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Subject Search + Select */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="relative">
              <Search className="h-3.5 w-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={subjectSearch}
                onChange={(e) => setSubjectSearch(e.target.value)}
                placeholder="Filter subjects by code or name..."
                className="w-full h-10 pl-8 pr-3 rounded-xl text-xs bg-gray-50/70 dark:bg-zinc-900/70 border border-gray-200 dark:border-zinc-800 focus:outline-none focus:border-indigo-500"
              />
            </div>
            <select
              value={selectedSubjectId}
              onChange={(e) => setSelectedSubjectId(e.target.value)}
              className="w-full h-10 px-3 rounded-xl text-xs bg-gray-50/70 dark:bg-zinc-900/70 border border-gray-200 dark:border-zinc-800 focus:outline-none focus:border-indigo-500"
            >
              {matchingSubjects.length === 0 ? (
                <option value="">No matching subjects</option>
              ) : (
                matchingSubjects.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.code} — {s.name} ({s.department} · S{s.semester} · R{s.regulation})
                  </option>
                ))
              )}
            </select>
          </div>

          {/* PDF URL + Filename + Exam Period */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <input
              type="url"
              required
              value={fileUrl}
              onChange={(e) => setFileUrl(e.target.value)}
              placeholder="PDF URL (https://...)"
              className="md:col-span-6 h-10 px-3.5 rounded-xl text-xs bg-gray-50/70 dark:bg-zinc-900/70 border border-gray-200 dark:border-zinc-800 focus:outline-none focus:border-indigo-500"
            />
            <input
              type="text"
              value={pdfFilename}
              onChange={(e) => setPdfFilename(e.target.value)}
              placeholder="Filename (optional)"
              className="md:col-span-3 h-10 px-3 rounded-xl text-xs bg-gray-50/70 dark:bg-zinc-900/70 border border-gray-200 dark:border-zinc-800 focus:outline-none focus:border-indigo-500"
            />
            <input
              type="text"
              value={examPeriod}
              onChange={(e) => setExamPeriod(e.target.value)}
              placeholder="Exam (e.g. ND-2025)"
              className="md:col-span-3 h-10 px-3 rounded-xl text-xs bg-gray-50/70 dark:bg-zinc-900/70 border border-gray-200 dark:border-zinc-800 focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <div className="px-5 py-3.5 border-t border-gray-100 dark:border-zinc-800/80 bg-gray-50/50 dark:bg-zinc-900/40 flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            {submitting ? "Adding..." : "Add Document"}
          </button>
        </div>
      </form>

      {/* Filter Pills + Total Count */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {["all", ...TYPE_OPTIONS.map((t) => t.id)].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                setTypeFilter(t)
                setVisibleCount(25)
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border capitalize cursor-pointer ${
                typeFilter === t
                  ? "bg-indigo-600 text-white border-indigo-600"
                  : "bg-white dark:bg-[#141417] text-gray-600 dark:text-gray-400 border-gray-200 dark:border-zinc-800"
              }`}
            >
              {t.replace("_", " ")}
            </button>
          ))}
        </div>
        <span className="text-xs font-mono text-gray-500 dark:text-gray-400">
          Showing {Math.min(visibleCount, filteredDocs.length)} of {filteredDocs.length}
        </span>
      </div>

      {/* Document List */}
      <div className="space-y-3">
        {filteredDocs.length === 0 ? (
          <p className="text-sm text-gray-500 py-10 text-center rounded-2xl border border-dashed border-gray-200 dark:border-zinc-800">
            No documents match this filter.
          </p>
        ) : (
          filteredDocs.slice(0, visibleCount).map((doc) => {
            const isEditing = editingId === doc._id
            return (
              <div
                key={doc._id}
                className="p-4 rounded-2xl border border-gray-200/80 dark:border-zinc-800 bg-white dark:bg-[#141417] shadow-xs space-y-3"
              >
                {isEditing ? (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
                      <input
                        type="text"
                        value={editCode}
                        onChange={(e) => setEditCode(e.target.value)}
                        placeholder="Subject code"
                        className="md:col-span-3 h-9 px-3 rounded-xl text-xs font-mono bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800"
                      />
                      <input
                        type="text"
                        value={editSubjectName}
                        onChange={(e) => setEditSubjectName(e.target.value)}
                        placeholder="Subject name"
                        className="md:col-span-9 h-9 px-3 rounded-xl text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800"
                      />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
                      <select
                        value={editType}
                        onChange={(e) =>
                          setEditType(e.target.value as AdminDocumentItem["type"])
                        }
                        className="md:col-span-3 h-9 px-2.5 rounded-xl text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800"
                      >
                        {TYPE_OPTIONS.map((o) => (
                          <option key={o.id} value={o.id}>
                            {o.label}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={editFilename}
                        onChange={(e) => setEditFilename(e.target.value)}
                        placeholder="Filename"
                        className="md:col-span-5 h-9 px-3 rounded-xl text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800"
                      />
                      <input
                        type="text"
                        value={editExamPeriod}
                        onChange={(e) => setEditExamPeriod(e.target.value)}
                        placeholder="Exam period"
                        className="md:col-span-4 h-9 px-3 rounded-xl text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800"
                      />
                    </div>
                    <input
                      type="url"
                      value={editUrl}
                      onChange={(e) => setEditUrl(e.target.value)}
                      placeholder="PDF URL"
                      className="w-full h-9 px-3 rounded-xl text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800"
                    />
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold border border-gray-200 dark:border-zinc-700 cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" /> Cancel
                      </button>
                      <button
                        type="button"
                        disabled={busyId === doc._id}
                        onClick={() => handleSaveEdit(doc._id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50 cursor-pointer"
                      >
                        <Check className="h-3.5 w-3.5" /> Save
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                          {doc.code}
                        </span>
                        <span
                          className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${
                            TYPE_BADGE[doc.type] || TYPE_BADGE.question_paper
                          }`}
                        >
                          {doc.type.replace("_", " ")}
                        </span>
                        {doc.exam_period && (
                          <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-gray-300">
                            {doc.exam_period}
                          </span>
                        )}
                        <span className="text-[11px] text-gray-400">
                          {doc.department} · Sem {doc.semester} · Reg {doc.regulation}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">
                        {doc.subject_name}
                      </p>
                      <a
                        href={doc.file_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-indigo-600 dark:text-indigo-400 hover:underline truncate max-w-full"
                      >
                        <span className="truncate">{doc.pdf_filename}</span>
                        <ExternalLink className="h-3 w-3 shrink-0" />
                      </a>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEdit(doc)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-gray-700 dark:text-gray-200 hover:border-indigo-400 cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </button>

                      {confirmDeleteId === doc._id ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={busyId === doc._id}
                            onClick={() => handleDelete(doc._id)}
                            className="px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-red-600 text-white hover:bg-red-700 cursor-pointer"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2.5 py-1.5 rounded-xl text-xs font-semibold border border-gray-200 dark:border-zinc-700 cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={busyId === doc._id}
                          onClick={() => setConfirmDeleteId(doc._id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-red-50 dark:bg-red-500/15 text-red-600 dark:text-red-400 border border-red-200/70 dark:border-red-500/30 hover:bg-red-600 hover:text-white transition-colors cursor-pointer disabled:opacity-40"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )
          })
        )}

        {filteredDocs.length > visibleCount && (
          <div className="flex justify-center pt-2">
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev + 50)}
              className="px-5 py-2.5 rounded-xl text-xs font-semibold border border-gray-200 dark:border-zinc-700 bg-white dark:bg-[#141417] text-gray-700 dark:text-gray-200 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
            >
              Load more ({filteredDocs.length - visibleCount} remaining)
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
