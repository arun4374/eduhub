'use client'

import React, { useEffect, useMemo, useState } from "react"
import {
  BookOpen,
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
  ExternalLink,
  Sparkles,
  RefreshCw,
  Shuffle,
  Eye,
  Download,
  Tag,
} from "lucide-react"
import {
  generateRandomCounts,
  generateSubjectDescription,
  generateTrendingKeywords,
  generateTrendingTags,
  ordinalSemester,
  yearFromSemester,
} from "@/lib/subjectSeo"

export interface AdminSubjectItem {
  _id: string
  code: string
  name: string
  department: string
  semester: string
  regulation: string
  slug: string
  description?: string
  syllabus_markdown?: string
  keywords?: string[]
  tags?: string[]
  views?: number
  downloads?: number
}

const DEPARTMENTS = ["CSE", "ECE", "EEE", "MECH", "CIVIL", "IT", "AIDS", "CYBER"]
const SEMESTERS = ["1", "2", "3", "4", "5", "6", "7", "8"]

function slugifyPreview(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
}

export function AdminSubjectsPanel({
  subjects,
  query,
  onSubjectsChange,
  onFeedback,
}: {
  subjects: AdminSubjectItem[]
  query: string
  onSubjectsChange: React.Dispatch<React.SetStateAction<AdminSubjectItem[]>>
  onFeedback: (fb: { type: "success" | "error"; message: string } | null) => void
}) {
  const [deptFilter, setDeptFilter] = useState("all")
  const [visibleCount, setVisibleCount] = useState(25)

  // Add form state
  const [code, setCode] = useState("")
  const [name, setName] = useState("")
  const [department, setDepartment] = useState("EEE")
  const [semester, setSemester] = useState("6")
  const [regulation, setRegulation] = useState("2017")
  const [description, setDescription] = useState("")
  const [descManuallyEdited, setDescManuallyEdited] = useState(false)
  const [syllabus, setSyllabus] = useState("")
  const [keywordsText, setKeywordsText] = useState("")
  const [tagsText, setTagsText] = useState("")
  const [seoManuallyEdited, setSeoManuallyEdited] = useState(false)
  const [views, setViews] = useState(640)
  const [downloads, setDownloads] = useState(280)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  // Initialize random acceptable views/downloads on mount
  useEffect(() => {
    const c = generateRandomCounts()
    setViews(c.views)
    setDownloads(c.downloads)
  }, [])

  // Auto-generate description using the global template whenever subject details change
  useEffect(() => {
    if (descManuallyEdited) return
    setDescription(
      generateSubjectDescription({
        name,
        code,
        department,
        semester,
        regulation,
      })
    )
  }, [name, code, department, semester, regulation, descManuallyEdited])

  // Auto-generate trending SEO keywords & tags
  useEffect(() => {
    if (seoManuallyEdited) return
    setKeywordsText(
      generateTrendingKeywords({
        name,
        code,
        department,
        semester,
        regulation,
      }).join(", ")
    )
    setTagsText(
      generateTrendingTags({
        name,
        code,
        department,
        semester,
        regulation,
      }).join(", ")
    )
  }, [name, code, department, semester, regulation, seoManuallyEdited])

  // Edit / Delete state
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editCode, setEditCode] = useState("")
  const [editName, setEditName] = useState("")
  const [editDept, setEditDept] = useState("CSE")
  const [editSem, setEditSem] = useState("1")
  const [editReg, setEditReg] = useState("2021")
  const [editDesc, setEditDesc] = useState("")
  const [editSyllabus, setEditSyllabus] = useState("")
  const [busyId, setBusyId] = useState<string | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  const previewSlug = slugifyPreview(`${name || "subject-name"}-${code || "code"}`)
  const previewTags = useMemo(
    () =>
      tagsText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
        .slice(0, 14),
    [tagsText]
  )

  const filteredSubjects = useMemo(() => {
    const q = query.trim().toLowerCase()
    return subjects.filter((s) => {
      if (deptFilter !== "all" && s.department !== deptFilter) return false
      if (!q) return true
      return (
        s.code.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.department.toLowerCase().includes(q) ||
        s.slug.toLowerCase().includes(q)
      )
    })
  }, [subjects, deptFilter, query])

  const handleRegenerateDescription = () => {
    setDescManuallyEdited(false)
    setDescription(
      generateSubjectDescription({ name, code, department, semester, regulation })
    )
  }

  const handleRegenerateSeo = () => {
    setSeoManuallyEdited(false)
    setKeywordsText(
      generateTrendingKeywords({
        name,
        code,
        department,
        semester,
        regulation,
      }).join(", ")
    )
    setTagsText(
      generateTrendingTags({
        name,
        code,
        department,
        semester,
        regulation,
      }).join(", ")
    )
  }

  const handleShuffleCounts = () => {
    const c = generateRandomCounts()
    setViews(c.views)
    setDownloads(c.downloads)
  }

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError(null)
    onFeedback(null)

    if (!code.trim() || !name.trim()) {
      setFormError("Please enter both Subject Code and Subject Name.")
      return
    }

    const finalDesc =
      description.trim() ||
      generateSubjectDescription({ name, code, department, semester, regulation })

    setSubmitting(true)
    try {
      const res = await fetch("/api/admin/subjects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: code.trim(),
          name: name.trim(),
          department,
          semester,
          regulation: regulation.trim() || "2021",
          description: finalDesc,
          syllabus_markdown: syllabus.trim(),
          keywords: keywordsText,
          tags: tagsText,
          views,
          downloads,
        }),
      })
      const data = await res.json()
      if (!res.ok || !data?.success) {
        setFormError(data?.message || "Failed to add subject.")
        return
      }
      const s = data.subject
      onSubjectsChange((prev) => [
        {
          _id: String(s._id),
          code: s.code,
          name: s.name,
          department: s.department,
          semester: s.semester,
          regulation: s.regulation,
          slug: s.slug,
          description: s.description || "",
          syllabus_markdown: s.syllabus_markdown || "",
          keywords: s.keywords || [],
          tags: s.tags || [],
          views: s.views,
          downloads: s.downloads,
        },
        ...prev,
      ])
      setCode("")
      setName("")
      setSyllabus("")
      setDescManuallyEdited(false)
      setSeoManuallyEdited(false)
      handleShuffleCounts()
      onFeedback({
        type: "success",
        message: `Added ${s.code} — ${s.name} with auto-generated description, SEO keywords & ${s.views} views.`,
      })
    } catch {
      setFormError("Network error while adding subject.")
    } finally {
      setSubmitting(false)
    }
  }

  const startEdit = (s: AdminSubjectItem) => {
    setEditingId(s._id)
    setEditCode(s.code)
    setEditName(s.name)
    setEditDept(s.department)
    setEditSem(s.semester)
    setEditReg(s.regulation)
    setEditDesc(s.description || "")
    setEditSyllabus(s.syllabus_markdown || "")
  }

  const handleSaveEdit = async (s: AdminSubjectItem) => {
    setBusyId(s._id)
    onFeedback(null)
    try {
      const res = await fetch("/api/admin/subjects", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: s._id,
          code: editCode.trim(),
          name: editName.trim(),
          currentCode: s.code,
          currentName: s.name,
          department: editDept,
          semester: editSem,
          regulation: editReg.trim(),
          description: editDesc.trim(),
          syllabus_markdown: editSyllabus,
        }),
      })
      const data = await res.json()
      if (!res.ok || !data?.success) {
        onFeedback({
          type: "error",
          message: data?.message || "Failed to update subject.",
        })
        return
      }
      const u = data.subject
      onSubjectsChange((prev) =>
        prev.map((item) =>
          item._id === s._id
            ? {
                ...item,
                code: u.code,
                name: u.name,
                department: u.department,
                semester: u.semester,
                regulation: u.regulation,
                description: u.description || "",
                syllabus_markdown: u.syllabus_markdown || "",
              }
            : item
        )
      )
      setEditingId(null)
      onFeedback({ type: "success", message: `Updated ${u.code} — ${u.name}.` })
    } catch {
      onFeedback({ type: "error", message: "Network error while updating subject." })
    } finally {
      setBusyId(null)
    }
  }

  const handleDelete = async (id: string) => {
    setBusyId(id)
    onFeedback(null)
    try {
      const res = await fetch(`/api/admin/subjects?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      })
      const data = await res.json()
      if (!res.ok || !data?.success) {
        onFeedback({ type: "error", message: data?.message || "Failed to delete subject." })
        return
      }
      onSubjectsChange((prev) => prev.filter((item) => item._id !== id))
      setConfirmDeleteId(null)
      onFeedback({ type: "success", message: "Subject deleted." })
    } catch {
      onFeedback({ type: "error", message: "Network error while deleting subject." })
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-6">
      {/* Redesigned Subject Upload Form */}
      <form
        onSubmit={handleAdd}
        noValidate
        className="overflow-hidden rounded-3xl border border-gray-200/80 dark:border-zinc-800 bg-white dark:bg-[#141417] shadow-sm"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 dark:border-zinc-800/80 bg-gray-50/70 dark:bg-zinc-900/50 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-emerald-500/10 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-900 dark:text-white">
                Add New Subject
              </h3>
              <p className="text-[11px] text-gray-500 dark:text-gray-400">
                Description, trending SEO keywords, tags, and starter counts are generated automatically.
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 text-gray-500 dark:text-gray-400">
            /subject/{previewSlug}
          </span>
        </div>

        <div className="p-6 space-y-6">
          {formError && (
            <div className="px-4 py-3 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 text-xs font-medium text-red-700 dark:text-red-300">
              {formError}
            </div>
          )}

          {/* Section 1: Basic Details */}
          <div className="space-y-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              1. Basic Subject Details
            </p>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              <div className="md:col-span-4 space-y-1.5">
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                  Subject Code <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="e.g. EE8691"
                  className="w-full h-11 px-3.5 rounded-xl text-sm font-mono bg-gray-50/70 dark:bg-zinc-900/70 border border-gray-200 dark:border-zinc-800 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="md:col-span-8 space-y-1.5">
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                  Subject Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Embedded Systems"
                  className="w-full h-11 px-3.5 rounded-xl text-sm bg-gray-50/70 dark:bg-zinc-900/70 border border-gray-200 dark:border-zinc-800 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
              <div className="md:col-span-6 space-y-1.5">
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                  Department
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {DEPARTMENTS.map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDepartment(d)}
                      className={`h-10 px-3.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                        department === d
                          ? "bg-indigo-600 text-white border-indigo-600"
                          : "bg-gray-50/70 dark:bg-zinc-900/70 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-zinc-800 hover:border-indigo-400"
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              <div className="md:col-span-3 space-y-1.5">
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                  Semester ({yearFromSemester(semester)} Year)
                </label>
                <select
                  value={semester}
                  onChange={(e) => setSemester(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl text-xs font-medium bg-gray-50/70 dark:bg-zinc-900/70 border border-gray-200 dark:border-zinc-800"
                >
                  {SEMESTERS.map((s) => (
                    <option key={s} value={s}>
                      {ordinalSemester(s)} Semester
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-3 space-y-1.5">
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                  Regulation
                </label>
                <select
                  value={regulation}
                  onChange={(e) => setRegulation(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl text-xs font-medium bg-gray-50/70 dark:bg-zinc-900/70 border border-gray-200 dark:border-zinc-800"
                >
                  <option value="2025">2025 (2025–2028)</option>
                  <option value="2021">2021 (2021–2024)</option>
                  <option value="2017">2017 (2017–2020)</option>
                  <option value="2013">2013 (2013–2016)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 2: Auto-Generated Description */}
          <div className="pt-5 border-t border-gray-100 dark:border-zinc-800/80 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
                <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  2. Auto-Generated Description
                </p>
              </div>
              <button
                type="button"
                onClick={handleRegenerateDescription}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-900 text-gray-600 dark:text-gray-300 hover:border-indigo-400 cursor-pointer"
              >
                <RefreshCw className="h-3 w-3" />
                Reset to Template
              </button>
            </div>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => {
                setDescManuallyEdited(true)
                setDescription(e.target.value)
              }}
              className="w-full p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed bg-indigo-50/30 dark:bg-indigo-500/5 border border-indigo-200/70 dark:border-indigo-500/20 focus:outline-none focus:border-indigo-500 resize-y"
            />
          </div>

          {/* Section 3: Trending SEO Keywords & Tags */}
          <div className="pt-5 border-t border-gray-100 dark:border-zinc-800/80 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Tag className="h-3.5 w-3.5 text-emerald-500" />
                <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  3. Trending SEO Keywords &amp; Tags
                </p>
              </div>
              <button
                type="button"
                onClick={handleRegenerateSeo}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-900 text-gray-600 dark:text-gray-300 hover:border-indigo-400 cursor-pointer"
              >
                <RefreshCw className="h-3 w-3" />
                Regenerate SEO
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                  SEO Keywords (comma-separated)
                </label>
                <textarea
                  rows={3}
                  value={keywordsText}
                  onChange={(e) => {
                    setSeoManuallyEdited(true)
                    setKeywordsText(e.target.value)
                  }}
                  className="w-full p-3 rounded-xl text-xs bg-gray-50/70 dark:bg-zinc-900/70 border border-gray-200 dark:border-zinc-800 focus:outline-none focus:border-indigo-500 resize-y"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                  Display Tags (comma-separated)
                </label>
                <textarea
                  rows={3}
                  value={tagsText}
                  onChange={(e) => {
                    setSeoManuallyEdited(true)
                    setTagsText(e.target.value)
                  }}
                  className="w-full p-3 rounded-xl text-xs bg-gray-50/70 dark:bg-zinc-900/70 border border-gray-200 dark:border-zinc-800 focus:outline-none focus:border-indigo-500 resize-y"
                />
              </div>
            </div>

            {previewTags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {previewTags.map((t) => (
                  <span
                    key={t}
                    className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-gray-300"
                  >
                    #{t}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Section 4: Starter Views/Downloads + Syllabus */}
          <div className="pt-5 border-t border-gray-100 dark:border-zinc-800/80 grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-5 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  4. Starting Counts
                </p>
                <button
                  type="button"
                  onClick={handleShuffleCounts}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-900 text-gray-600 dark:text-gray-300 hover:border-indigo-400 cursor-pointer"
                >
                  <Shuffle className="h-3 w-3" />
                  Randomize
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-gray-50/70 dark:bg-zinc-900/70 border border-gray-200 dark:border-zinc-800 space-y-1">
                  <span className="inline-flex items-center gap-1 text-[11px] text-gray-500">
                    <Eye className="h-3 w-3" /> Views
                  </span>
                  <input
                    type="number"
                    min={0}
                    value={views}
                    onChange={(e) => setViews(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full bg-transparent text-base font-bold text-gray-900 dark:text-white focus:outline-none tabular-nums"
                  />
                </div>
                <div className="p-3 rounded-xl bg-gray-50/70 dark:bg-zinc-900/70 border border-gray-200 dark:border-zinc-800 space-y-1">
                  <span className="inline-flex items-center gap-1 text-[11px] text-gray-500">
                    <Download className="h-3 w-3" /> Downloads
                  </span>
                  <input
                    type="number"
                    min={0}
                    value={downloads}
                    onChange={(e) =>
                      setDownloads(Math.max(0, Number(e.target.value) || 0))
                    }
                    className="w-full bg-transparent text-base font-bold text-gray-900 dark:text-white focus:outline-none tabular-nums"
                  />
                </div>
              </div>
            </div>

            <div className="md:col-span-7 space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Syllabus Markdown (optional)
              </label>
              <textarea
                rows={4}
                value={syllabus}
                onChange={(e) => setSyllabus(e.target.value)}
                placeholder={"### UNIT I – INTRODUCTION\nTopics covered in Unit 1..."}
                className="w-full p-3 rounded-xl text-xs font-mono bg-gray-50/70 dark:bg-zinc-900/70 border border-gray-200 dark:border-zinc-800 focus:outline-none focus:border-indigo-500 resize-y"
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 dark:border-zinc-800/80 bg-gray-50/50 dark:bg-zinc-900/40 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Creates <span className="font-mono font-semibold text-gray-700 dark:text-gray-200">/subject/{previewSlug}</span> instantly
          </p>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 h-10 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold shadow-sm disabled:opacity-50 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            {submitting ? "Creating Subject..." : "Create Subject"}
          </button>
        </div>
      </form>

      {/* Filter Pills + Counter */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {["all", ...DEPARTMENTS].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => {
                setDeptFilter(d)
                setVisibleCount(25)
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border cursor-pointer ${
                deptFilter === d
                  ? "bg-indigo-600 text-white border-indigo-600"
                  : "bg-white dark:bg-[#141417] text-gray-600 dark:text-gray-400 border-gray-200 dark:border-zinc-800"
              }`}
            >
              {d === "all" ? "All Branches" : d}
            </button>
          ))}
        </div>
        <span className="text-xs font-mono text-gray-500 dark:text-gray-400">
          Showing {Math.min(visibleCount, filteredSubjects.length)} of {filteredSubjects.length}
        </span>
      </div>

      {/* Subjects List */}
      <div className="space-y-3">
        {filteredSubjects.length === 0 ? (
          <p className="text-sm text-gray-500 py-10 text-center rounded-2xl border border-dashed border-gray-200 dark:border-zinc-800">
            No subjects match this filter.
          </p>
        ) : (
          filteredSubjects.slice(0, visibleCount).map((s) => {
            const isEditing = editingId === s._id
            return (
              <div
                key={s._id}
                className="p-4 rounded-2xl border border-gray-200/80 dark:border-zinc-800 bg-white dark:bg-[#141417] shadow-xs space-y-3"
              >
                {isEditing ? (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
                      <input
                        type="text"
                        value={editCode}
                        onChange={(e) => setEditCode(e.target.value.toUpperCase())}
                        className="md:col-span-3 h-9 px-3 rounded-xl text-xs font-mono bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800"
                      />
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="md:col-span-5 h-9 px-3 rounded-xl text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800"
                      />
                      <select
                        value={editDept}
                        onChange={(e) => setEditDept(e.target.value)}
                        className="md:col-span-2 h-9 px-2 rounded-xl text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800"
                      >
                        {DEPARTMENTS.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                      <select
                        value={editSem}
                        onChange={(e) => setEditSem(e.target.value)}
                        className="md:col-span-1 h-9 px-1.5 rounded-xl text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800"
                      >
                        {SEMESTERS.map((sem) => (
                          <option key={sem} value={sem}>
                            S{sem}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={editReg}
                        onChange={(e) => setEditReg(e.target.value)}
                        className="md:col-span-1 h-9 px-2 rounded-xl text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() =>
                            setEditDesc(
                              generateSubjectDescription({
                                name: editName,
                                code: editCode,
                                department: editDept,
                                semester: editSem,
                                regulation: editReg,
                              })
                            )
                          }
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                        >
                          <RefreshCw className="h-3 w-3" /> Regenerate Description
                        </button>
                      </div>
                      <textarea
                        rows={3}
                        value={editDesc}
                        onChange={(e) => setEditDesc(e.target.value)}
                        placeholder="Description"
                        className="w-full p-2.5 rounded-xl text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800"
                      />
                    </div>
                    <textarea
                      rows={4}
                      value={editSyllabus}
                      onChange={(e) => setEditSyllabus(e.target.value)}
                      placeholder="Syllabus markdown"
                      className="w-full p-2.5 rounded-xl text-xs font-mono bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold border border-gray-200 dark:border-zinc-700 cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" /> Cancel
                      </button>
                      <button
                        type="button"
                        disabled={busyId === s._id}
                        onClick={() => handleSaveEdit(s)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50 cursor-pointer"
                      >
                        <Check className="h-3.5 w-3.5" /> Save
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                          {s.code}
                        </span>
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-gray-300">
                          {s.department} · Sem {s.semester} · Reg {s.regulation}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">
                        {s.name}
                      </p>
                      <a
                        href={`https://www.myarivon.in/subject/${s.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] text-indigo-600 dark:text-indigo-400 hover:underline"
                      >
                        /subject/{s.slug} <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEdit(s)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:border-indigo-400 cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" /> Edit
                      </button>
                      {confirmDeleteId === s._id ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={busyId === s._id}
                            onClick={() => handleDelete(s._id)}
                            className="px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-red-600 text-white cursor-pointer"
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
                          disabled={busyId === s._id}
                          onClick={() => setConfirmDeleteId(s._id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-red-50 dark:bg-red-500/15 text-red-600 dark:text-red-400 border border-red-200/70 dark:border-red-500/30 hover:bg-red-600 hover:text-white transition-colors cursor-pointer disabled:opacity-40"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Delete
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )
          })
        )}

        {filteredSubjects.length > visibleCount && (
          <div className="flex justify-center pt-2">
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev + 50)}
              className="px-5 py-2.5 rounded-xl text-xs font-semibold border border-gray-200 dark:border-zinc-700 bg-white dark:bg-[#141417] text-gray-700 dark:text-gray-200 hover:border-indigo-400 cursor-pointer"
            >
              Load more ({filteredSubjects.length - visibleCount} remaining)
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
