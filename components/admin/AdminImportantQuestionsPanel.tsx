'use client'

import React, { useMemo, useState } from "react"
import {
  Plus,
  Pencil,
  Trash2,
  ExternalLink,
  Loader2,
  Sparkles,
  Check,
  X,
} from "lucide-react"
import type { AdminSubjectOption } from "@/components/admin/AdminDocumentsPanel"

export interface AdminImportantUnit {
  unitNumber: number
  unitTitle: string
  partA: string[]
  partB: string[]
  rareTopics: string[]
}

export interface AdminImportantQuestionItem {
  _id: string
  title: string
  slug: string
  subjectCode: string
  subjectName: string
  department: string
  semester: string
  regulation: string
  examSession?: string
  authorName: string
  description?: string
  units: AdminImportantUnit[]
  partC: string[]
  syllabusMarkdown?: string
  tags: string[]
  views: number
  isPublished: boolean
  updatedAt?: string
}

const DEPARTMENTS = ["CSE", "IT", "AIDS", "CYBER", "ECE", "EEE", "MECH", "CIVIL"]
const REGULATIONS = ["2025", "2021", "2017"]
const SEMESTERS = ["", "1", "2", "3", "4", "5", "6", "7", "8"]

interface UnitDraft {
  unitNumber: number
  unitTitle: string
  partAText: string
  partBText: string
  rareText: string
}

function emptyUnits(): UnitDraft[] {
  return [1, 2, 3, 4, 5].map((n) => ({
    unitNumber: n,
    unitTitle: "",
    partAText: "",
    partBText: "",
    rareText: "",
  }))
}

function linesToArray(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
}

export function AdminImportantQuestionsPanel({
  items,
  subjects,
  query,
  onItemsChange,
  onFeedback,
}: {
  items: AdminImportantQuestionItem[]
  subjects: AdminSubjectOption[]
  query: string
  onItemsChange: React.Dispatch<React.SetStateAction<AdminImportantQuestionItem[]>>
  onFeedback: (fb: { type: "success" | "error"; message: string } | null) => void
}) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  const [subjectCode, setSubjectCode] = useState("")
  const [subjectName, setSubjectName] = useState("")
  const [department, setDepartment] = useState("CSE")
  const [semester, setSemester] = useState("")
  const [regulation, setRegulation] = useState("2021")
  const [examSession, setExamSession] = useState("")
  const [description, setDescription] = useState("")
  const [partCText, setPartCText] = useState("")
  const [tagsText, setTagsText] = useState("")
  const [isPublished, setIsPublished] = useState(true)
  const [units, setUnits] = useState<UnitDraft[]>(emptyUnits())

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return items
    return items.filter(
      (i) =>
        i.subjectCode.toLowerCase().includes(q) ||
        i.subjectName.toLowerCase().includes(q) ||
        i.department.toLowerCase().includes(q) ||
        i.slug.toLowerCase().includes(q)
    )
  }, [items, query])

  const resetForm = () => {
    setEditingId(null)
    setSubjectCode("")
    setSubjectName("")
    setDepartment("CSE")
    setSemester("")
    setRegulation("2021")
    setExamSession("")
    setDescription("")
    setPartCText("")
    setTagsText("")
    setIsPublished(true)
    setUnits(emptyUnits())
    setShowForm(false)
  }

  const handlePrefillSubject = (id: string) => {
    const s = subjects.find((x) => x._id === id)
    if (!s) return
    setSubjectCode(s.code)
    setSubjectName(s.name)
    setDepartment(s.department || "CSE")
    setSemester(s.semester || "")
    setRegulation(s.regulation || "2021")
  }

  const startEdit = (item: AdminImportantQuestionItem) => {
    setEditingId(item._id)
    setShowForm(true)
    setSubjectCode(item.subjectCode)
    setSubjectName(item.subjectName)
    setDepartment(item.department)
    setSemester(item.semester || "")
    setRegulation(item.regulation || "2021")
    setExamSession(item.examSession || "")
    setDescription(item.description || "")
    setPartCText((item.partC || []).join("\n"))
    setTagsText((item.tags || []).join(", "))
    setIsPublished(item.isPublished !== false)

    const drafts = emptyUnits()
    for (const u of item.units || []) {
      const idx = (u.unitNumber || 1) - 1
      if (idx >= 0 && idx < drafts.length) {
        drafts[idx] = {
          unitNumber: u.unitNumber,
          unitTitle: u.unitTitle || "",
          partAText: (u.partA || []).join("\n"),
          partBText: (u.partB || []).join("\n"),
          rareText: (u.rareTopics || []).join("\n"),
        }
      }
    }
    setUnits(drafts)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const updateUnitField = (
    idx: number,
    field: keyof UnitDraft,
    value: string
  ) => {
    setUnits((prev) =>
      prev.map((u, i) => (i === idx ? { ...u, [field]: value } : u))
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!subjectCode.trim() || !subjectName.trim()) {
      onFeedback({
        type: "error",
        message: "Subject code and subject name are required.",
      })
      return
    }

    const payload = {
      ...(editingId ? { id: editingId } : {}),
      subjectCode: subjectCode.trim().toUpperCase(),
      subjectName: subjectName.trim(),
      department,
      semester,
      regulation,
      examSession: examSession.trim(),
      description: description.trim(),
      isPublished,
      partC: linesToArray(partCText),
      tags: tagsText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      units: units
        .map((u) => ({
          unitNumber: u.unitNumber,
          unitTitle: u.unitTitle.trim(),
          partA: linesToArray(u.partAText),
          partB: linesToArray(u.partBText),
          rareTopics: linesToArray(u.rareText),
        }))
        .filter(
          (u) =>
            u.unitTitle ||
            u.partA.length > 0 ||
            u.partB.length > 0 ||
            u.rareTopics.length > 0
        ),
    }

    setSubmitting(true)
    onFeedback(null)
    try {
      const res = await fetch("/api/admin/important-questions", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (!res.ok || !data?.success) {
        onFeedback({
          type: "error",
          message: data?.message || "Failed to save important questions.",
        })
        return
      }
      const saved: AdminImportantQuestionItem = {
        _id: String(data.item._id),
        title: data.item.title,
        slug: data.item.slug,
        subjectCode: data.item.subjectCode,
        subjectName: data.item.subjectName,
        department: data.item.department,
        semester: data.item.semester || "",
        regulation: data.item.regulation || "2021",
        examSession: data.item.examSession || "",
        authorName: data.item.authorName || "Arivon Team",
        description: data.item.description || "",
        units: Array.isArray(data.item.units) ? data.item.units : [],
        partC: Array.isArray(data.item.partC) ? data.item.partC : [],
        syllabusMarkdown: data.item.syllabusMarkdown || "",
        tags: Array.isArray(data.item.tags) ? data.item.tags : [],
        views: Number(data.item.views || 0),
        isPublished: data.item.isPublished !== false,
        updatedAt: data.item.updatedAt
          ? new Date(data.item.updatedAt).toISOString()
          : new Date().toISOString(),
      }
      onItemsChange((prev) =>
        editingId
          ? prev.map((x) => (x._id === editingId ? saved : x))
          : [saved, ...prev]
      )
      onFeedback({
        type: "success",
        message: editingId
          ? "Important questions updated."
          : "Published to /important-questions!",
      })
      resetForm()
    } catch {
      onFeedback({ type: "error", message: "Network error while saving." })
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id: string) => {
    setBusyId(id)
    onFeedback(null)
    try {
      const res = await fetch(
        `/api/admin/important-questions?id=${encodeURIComponent(id)}`,
        { method: "DELETE" }
      )
      const data = await res.json()
      if (!res.ok || !data?.success) {
        onFeedback({
          type: "error",
          message: data?.message || "Delete failed.",
        })
        return
      }
      onItemsChange((prev) => prev.filter((x) => x._id !== id))
      setConfirmDeleteId(null)
      onFeedback({ type: "success", message: "Important questions page deleted." })
    } catch {
      onFeedback({ type: "error", message: "Network error while deleting." })
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Add <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-zinc-800">***</code> at the end of a line for <strong>Most Important</strong> or <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-zinc-800">**</code> for <strong>High Priority</strong>.
        </p>
        <button
          type="button"
          onClick={() => (showForm ? resetForm() : setShowForm(true))}
          className="inline-flex items-center gap-1.5 h-9 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
        >
          {showForm ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
          {showForm ? "Close Form" : "New Subject Questions"}
        </button>
      </div>

      {/* Add / Edit Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="p-5 sm:p-6 rounded-2xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#141417] space-y-5 shadow-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-indigo-500" />
              {editingId ? "Edit Important Questions" : "Create Important Questions Page"}
            </h2>
            {!editingId && subjects.length > 0 && (
              <select
                defaultValue=""
                onChange={(e) => handlePrefillSubject(e.target.value)}
                className="h-8 px-2.5 rounded-lg text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800"
              >
                <option value="">Auto-fill from Subject...</option>
                {subjects.slice(0, 120).map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.code} — {s.name} ({s.department})
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            <input
              type="text"
              required
              value={subjectCode}
              onChange={(e) => setSubjectCode(e.target.value.toUpperCase())}
              placeholder="Subject Code * (e.g. CS3401)"
              className="h-9 px-3 rounded-xl text-xs font-mono uppercase bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 focus:outline-none focus:border-indigo-500"
            />
            <input
              type="text"
              required
              value={subjectName}
              onChange={(e) => setSubjectName(e.target.value)}
              placeholder="Subject Name * (e.g. Algorithms)"
              className="h-9 px-3 rounded-xl text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 focus:outline-none focus:border-indigo-500"
            />
            <input
              type="text"
              value={examSession}
              onChange={(e) => setExamSession(e.target.value)}
              placeholder="Exam Session (e.g. NOV/DEC 2025)"
              className="h-9 px-3 rounded-xl text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 focus:outline-none focus:border-indigo-500"
            />
            <div className="grid grid-cols-3 gap-2">
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="h-9 px-2 rounded-xl text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800"
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
              <select
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                className="h-9 px-2 rounded-xl text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800"
              >
                {SEMESTERS.map((s) => (
                  <option key={s || "any"} value={s}>{s ? `Sem ${s}` : "Sem"}</option>
                ))}
              </select>
              <select
                value={regulation}
                onChange={(e) => setRegulation(e.target.value)}
                className="h-9 px-2 rounded-xl text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800"
              >
                {REGULATIONS.map((r) => (
                  <option key={r} value={r}>R{r}</option>
                ))}
              </select>
            </div>
            <input
              type="text"
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              placeholder="Tags (comma-separated)"
              className="h-9 px-3 rounded-xl text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 focus:outline-none focus:border-indigo-500"
            />
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-gray-700 dark:text-gray-300 px-2">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-indigo-600"
              />
              Published (visible publicly)
            </label>
          </div>

          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional SEO short description (auto-generated if left blank)"
            className="w-full p-3 rounded-xl text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 focus:outline-none focus:border-indigo-500"
          />

          {/* Units 1–5 Builder */}
          <div className="space-y-3">
            {units.map((u, idx) => (
              <div
                key={u.unitNumber}
                className="p-4 rounded-xl border border-gray-200/80 dark:border-zinc-800 bg-gray-50/50 dark:bg-zinc-900/40 space-y-2.5"
              >
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-indigo-600 text-white text-[10px] font-bold uppercase shrink-0">
                    Unit {u.unitNumber}
                  </span>
                  <input
                    type="text"
                    value={u.unitTitle}
                    onChange={(e) => updateUnitField(idx, "unitTitle", e.target.value)}
                    placeholder={`Unit ${u.unitNumber} title (e.g. Introduction & Efficiency)`}
                    className="flex-1 h-8 px-2.5 rounded-lg text-xs bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                  <textarea
                    rows={3}
                    value={u.partAText}
                    onChange={(e) => updateUnitField(idx, "partAText", e.target.value)}
                    placeholder="Part A (2-Mark) — one question per line"
                    className="w-full p-2.5 rounded-lg text-xs bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 focus:outline-none focus:border-indigo-500"
                  />
                  <textarea
                    rows={3}
                    value={u.partBText}
                    onChange={(e) => updateUnitField(idx, "partBText", e.target.value)}
                    placeholder="Part B (13/16-Mark) — one question per line (end with *** for Most Important)"
                    className="w-full p-2.5 rounded-lg text-xs bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 focus:outline-none focus:border-indigo-500"
                  />
                  <textarea
                    rows={3}
                    value={u.rareText}
                    onChange={(e) => updateUnitField(idx, "rareText", e.target.value)}
                    placeholder="Rare / Additional topics — one per line (optional)"
                    className="w-full p-2.5 rounded-lg text-xs bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
              Part C — Compulsory / Case Study Questions (one per line)
            </label>
            <textarea
              rows={2}
              value={partCText}
              onChange={(e) => setPartCText(e.target.value)}
              placeholder="Optional Part C case study questions..."
              className="w-full p-3 rounded-xl text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={resetForm}
              className="h-9 px-4 rounded-xl border border-gray-200 dark:border-zinc-700 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 h-9 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
            >
              {submitting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Check className="h-3.5 w-3.5" />
              )}
              {editingId ? "Save Changes" : "Publish Page"}
            </button>
          </div>
        </form>
      )}

      {/* List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="py-12 text-center rounded-2xl border border-dashed border-gray-200 dark:border-zinc-800 text-sm text-gray-500">
            No important question pages yet. Click &ldquo;New Subject Questions&rdquo; to create your first one.
          </div>
        ) : (
          filtered.map((item) => (
            <div
              key={item._id}
              className="p-4 rounded-2xl border border-gray-200/80 dark:border-zinc-800 bg-white dark:bg-[#141417] flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                    {item.subjectCode}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-gray-300">
                    {item.department}
                  </span>
                  {item.semester && (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300">
                      Sem {item.semester}
                    </span>
                  )}
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                    R{item.regulation}
                  </span>
                  {!item.isPublished && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-300">
                      Draft
                    </span>
                  )}
                </div>
                <p className="text-sm font-bold text-gray-900 dark:text-white truncate">
                  {item.subjectName}
                </p>
                <p className="text-[11px] font-mono text-gray-400 truncate">
                  /important-questions/{item.slug} · {item.units.length} units
                </p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <a
                  href={`/important-questions/${item.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-gray-200 dark:border-zinc-700 text-xs font-medium text-gray-600 dark:text-gray-300 hover:border-indigo-400"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  View
                </a>
                <button
                  type="button"
                  onClick={() => startEdit(item)}
                  className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-gray-200 dark:border-zinc-700 text-xs font-medium text-gray-600 dark:text-gray-300 hover:border-indigo-400 cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </button>
                {confirmDeleteId === item._id ? (
                  <>
                    <button
                      type="button"
                      disabled={busyId === item._id}
                      onClick={() => handleDelete(item._id)}
                      className="h-8 px-2.5 rounded-lg bg-red-600 text-white text-xs font-semibold cursor-pointer"
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="h-8 px-2 rounded-lg border border-gray-200 dark:border-zinc-700 text-xs cursor-pointer"
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(item._id)}
                    aria-label="Delete"
                    className="h-8 w-8 rounded-lg border border-gray-200 dark:border-zinc-700 text-gray-400 hover:text-red-600 flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
