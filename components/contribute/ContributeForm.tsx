"use client"

import { useState, useEffect, type FormEvent } from "react"
import Link from "next/link"
import {
  Loader2,
  FileUp,
  Send,
  CheckCircle2,
  Copy,
  Check,
  X,
  Link2,
  Plus,
} from "lucide-react"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Alertcard as AlertCard, type AlertType } from "@/components/ui/Alertcard"

const EMAIL_REGEX = /^[\w-.]+@([\w-]+\.)+[\w-]{2,}$/
const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10 MB

const MATERIAL_OPTIONS = [
  { value: "question_paper", label: "Question Paper" },
  { value: "notes", label: "Lecture Notes" },
  { value: "syllabus", label: "Syllabus" },
  { value: "important_questions", label: "Important Questions" },
  { value: "other", label: "Other Material" },
]

const DEPARTMENTS = ["CSE", "ECE", "EEE", "MECH", "CIVIL", "IT", "AIDS", "CYBER", "OTHER"]
const REGULATIONS = ["2025", "2021", "2017", "Other"]
const SEMESTERS = ["1", "2", "3", "4", "5", "6", "7", "8"]

const inputClass =
  "h-11 rounded-xl bg-gray-50/70 dark:bg-zinc-900/70 border-gray-200 dark:border-zinc-800 focus-visible:border-indigo-500 dark:focus-visible:border-indigo-400 focus-visible:ring-indigo-500/20 text-sm"

interface FormState {
  contributorName: string
  contributorEmail: string
  college: string
  materialType: string
  department: string
  regulation: string
  semester: string
  subjectCode: string
  subjectName: string
  examPeriod: string
  externalLink: string
  notes: string
  honeypot: string
  file: File | null
}

const initialFormState: FormState = {
  contributorName: "",
  contributorEmail: "",
  college: "",
  materialType: "question_paper",
  department: "CSE",
  regulation: "2021",
  semester: "4",
  subjectCode: "",
  subjectName: "",
  examPeriod: "",
  externalLink: "",
  notes: "",
  honeypot: "",
  file: null,
}

export function ContributeForm() {
  const [formData, setFormData] = useState<FormState>(initialFormState)
  const [fileName, setFileName] = useState("")
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle")
  const [alert, setAlert] = useState<{ type: AlertType; message: string } | null>(null)
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({})
  const [submissionId, setSubmissionId] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  // Auto-prefill contributor details if signed in
  useEffect(() => {
    fetch("/api/auth/session", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data?.authenticated && data?.user) {
          setFormData((prev) => ({
            ...prev,
            contributorName: prev.contributorName || data.user.name || "",
            contributorEmail: prev.contributorEmail || data.user.email || "",
            college: prev.college || data.user.institute || "",
            department: data.user.department || prev.department,
            semester: data.user.semester || prev.semester,
          }))
        }
      })
      .catch(() => {})
  }, [])

  const setField = (name: keyof FormState, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[name]
        return next
      })
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.type !== "application/pdf" && !file.type.startsWith("image/")) {
      setAlert({ type: "error", message: "Only PDF and image files are allowed." })
      return
    }
    if (file.size > MAX_FILE_SIZE) {
      setAlert({ type: "error", message: "File size cannot exceed 10MB." })
      return
    }

    setFormData((prev) => ({ ...prev, file }))
    setFileName(file.name)
    setAlert(null)
    if (errors.file || errors.externalLink) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next.file
        delete next.externalLink
        return next
      })
    }
  }

  const handleClearFile = () => {
    setFormData((prev) => ({ ...prev, file: null }))
    setFileName("")
  }

  const validate = () => {
    const next: Partial<Record<keyof FormState, string>> = {}
    if (!formData.contributorName.trim()) {
      next.contributorName = "Your name is required."
    }
    if (!formData.contributorEmail.trim()) {
      next.contributorEmail = "Email is required."
    } else if (!EMAIL_REGEX.test(formData.contributorEmail.trim())) {
      next.contributorEmail = "Enter a valid email address."
    }
    if (!formData.subjectCode.trim()) {
      next.subjectCode = "Subject code is required."
    }
    if (!formData.subjectName.trim()) {
      next.subjectName = "Subject name is required."
    }
    if (!formData.file && !formData.externalLink.trim()) {
      next.externalLink = "Upload a file or paste a Google Drive / PDF link."
    } else if (formData.externalLink.trim()) {
      try {
        const parsed = new URL(formData.externalLink.trim())
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
          next.externalLink = "Link must start with http:// or https://."
        }
      } catch {
        next.externalLink = "Enter a valid URL."
      }
    }

    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setAlert(null)

    if (!validate()) return

    setStatus("loading")
    const payload = new FormData()
    Object.entries(formData).forEach(([key, value]) => {
      if (key === "file") {
        if (value) payload.append("file", value)
      } else if (typeof value === "string") {
        payload.append(key, value)
      }
    })

    try {
      const res = await fetch("/api/contribute", {
        method: "POST",
        body: payload,
      })

      let data: { success?: boolean; message?: string; submissionId?: string } = {}
      try {
        data = await res.json()
      } catch {
        data = {}
      }

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Submission failed. Please try again.")
      }

      setStatus("success")
      setSubmissionId(data.submissionId || null)
    } catch (error: any) {
      setStatus("error")
      setAlert({
        type: "error",
        message: error.message || "Something went wrong. Please try again.",
      })
    }
  }

  const handleCopyId = () => {
    if (!submissionId || !navigator.clipboard) return
    navigator.clipboard.writeText(submissionId).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  const handleSubmitAnother = () => {
    setFormData(initialFormState)
    setFileName("")
    setErrors({})
    setSubmissionId(null)
    setStatus("idle")
    setAlert(null)
  }

  if (status === "success") {
    return (
      <div className="text-center rounded-2xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50/70 dark:bg-emerald-500/10 p-6 sm:p-10 space-y-5">
        <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
          <CheckCircle2 className="h-6 w-6" />
        </div>

        <div className="space-y-1.5">
          <h3 className="text-xl font-bold text-gray-900 dark:text-gray-50">
            Thank you for contributing!
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 max-w-md mx-auto leading-relaxed">
            Your study material has been received and queued for review. Once
            approved, it will be published on Arivon to help fellow students.
          </p>
        </div>

        {submissionId && (
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-emerald-200 dark:border-emerald-500/30">
            <span className="text-xs text-gray-500 dark:text-gray-400">ID:</span>
            <code className="font-mono text-sm font-bold text-gray-900 dark:text-gray-100">
              {submissionId}
            </code>
            <button
              type="button"
              onClick={handleCopyId}
              aria-label="Copy submission ID"
              className="p-1 rounded-lg text-gray-500 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-500/15 transition-colors cursor-pointer"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            </button>
          </div>
        )}

        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          <Button
            type="button"
            onClick={handleSubmitAnother}
            className="rounded-xl bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white cursor-pointer"
          >
            <Plus className="mr-1.5 h-4 w-4" />
            Submit another
          </Button>
          <Link href="/question-papers">
            <Button
              type="button"
              variant="outline"
              className="rounded-xl border-gray-200 dark:border-zinc-700 cursor-pointer"
            >
              Browse question papers
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-7" noValidate>
        <input
          type="text"
          name="honeypot"
          tabIndex={-1}
          autoComplete="off"
          value={formData.honeypot}
          onChange={(e) => setField("honeypot", e.target.value)}
          className="hidden"
          aria-hidden="true"
        />

        {/* Step 1: Contributor Details */}
        <div className="space-y-4">
          <div className="pb-2 border-b border-gray-100 dark:border-zinc-800/80">
            <h2 className="text-sm font-bold text-gray-900 dark:text-gray-100">
              1. Your Details
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              So we can credit you or follow up if anything needs clarification.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="contributorName">Full Name *</Label>
              <Input
                id="contributorName"
                value={formData.contributorName}
                onChange={(e) => setField("contributorName", e.target.value)}
                placeholder="Your name"
                className={inputClass}
              />
              {errors.contributorName && (
                <p className="text-xs text-red-500">{errors.contributorName}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="contributorEmail">Email *</Label>
              <Input
                id="contributorEmail"
                type="email"
                value={formData.contributorEmail}
                onChange={(e) => setField("contributorEmail", e.target.value)}
                placeholder="you@example.com"
                className={inputClass}
              />
              {errors.contributorEmail && (
                <p className="text-xs text-red-500">{errors.contributorEmail}</p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="college">
              College Name{" "}
              <span className="text-gray-400 font-normal">(Optional)</span>
            </Label>
            <Input
              id="college"
              value={formData.college}
              onChange={(e) => setField("college", e.target.value)}
              placeholder="e.g. CEG, Anna University"
              className={inputClass}
            />
          </div>
        </div>

        {/* Step 2: Material Details */}
        <div className="space-y-4">
          <div className="pb-2 border-b border-gray-100 dark:border-zinc-800/80">
            <h2 className="text-sm font-bold text-gray-900 dark:text-gray-100">
              2. Resource Details
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              Help us categorize the material accurately for students.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-1.5 sm:col-span-2 lg:col-span-1">
              <Label htmlFor="materialType">Type *</Label>
              <Select
                value={formData.materialType}
                onValueChange={(val) => setField("materialType", val)}
              >
                <SelectTrigger id="materialType" className={inputClass}>
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  {MATERIAL_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="department">Department *</Label>
              <Select
                value={formData.department}
                onValueChange={(val) => setField("department", val)}
              >
                <SelectTrigger id="department" className={inputClass}>
                  <SelectValue placeholder="Branch" />
                </SelectTrigger>
                <SelectContent>
                  {DEPARTMENTS.map((d) => (
                    <SelectItem key={d} value={d}>
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="regulation">Regulation *</Label>
              <Select
                value={formData.regulation}
                onValueChange={(val) => setField("regulation", val)}
              >
                <SelectTrigger id="regulation" className={inputClass}>
                  <SelectValue placeholder="Reg" />
                </SelectTrigger>
                <SelectContent>
                  {REGULATIONS.map((r) => (
                    <SelectItem key={r} value={r}>
                      {r}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="semester">Semester *</Label>
              <Select
                value={formData.semester}
                onValueChange={(val) => setField("semester", val)}
              >
                <SelectTrigger id="semester" className={inputClass}>
                  <SelectValue placeholder="Sem" />
                </SelectTrigger>
                <SelectContent>
                  {SEMESTERS.map((s) => (
                    <SelectItem key={s} value={s}>
                      Semester {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="subjectCode">Subject Code *</Label>
              <Input
                id="subjectCode"
                value={formData.subjectCode}
                onChange={(e) =>
                  setField("subjectCode", e.target.value.toUpperCase())
                }
                placeholder="e.g. CS3401"
                className={`${inputClass} font-mono`}
              />
              {errors.subjectCode && (
                <p className="text-xs text-red-500">{errors.subjectCode}</p>
              )}
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="subjectName">Subject Name *</Label>
              <Input
                id="subjectName"
                value={formData.subjectName}
                onChange={(e) => setField("subjectName", e.target.value)}
                placeholder="e.g. Algorithms"
                className={inputClass}
              />
              {errors.subjectName && (
                <p className="text-xs text-red-500">{errors.subjectName}</p>
              )}
            </div>
          </div>

          {formData.materialType === "question_paper" && (
            <div className="space-y-1.5 max-w-xs">
              <Label htmlFor="examPeriod">
                Exam Period{" "}
                <span className="text-gray-400 font-normal">(Optional)</span>
              </Label>
              <Input
                id="examPeriod"
                value={formData.examPeriod}
                onChange={(e) => setField("examPeriod", e.target.value)}
                placeholder="e.g. Nov/Dec 2025"
                className={inputClass}
              />
            </div>
          )}
        </div>

        {/* Step 3: File Upload or External Link */}
        <div className="space-y-4">
          <div className="pb-2 border-b border-gray-100 dark:border-zinc-800/80">
            <h2 className="text-sm font-bold text-gray-900 dark:text-gray-100">
              3. Upload File or Share Link *
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              Attach a PDF/image (up to 10 MB) or paste a shareable link.
            </p>
          </div>

          <Input
            id="contribute-file-upload"
            name="file"
            type="file"
            className="sr-only"
            onChange={handleFileChange}
            accept="application/pdf,image/*"
          />

          {fileName ? (
            <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50/60 dark:bg-indigo-500/10">
              <div className="flex items-center gap-2.5 min-w-0">
                <FileUp className="h-4 w-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                <span className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                  {fileName}
                </span>
              </div>
              <button
                type="button"
                onClick={handleClearFile}
                aria-label="Remove file"
                className="p-1 rounded-lg text-gray-500 hover:text-gray-800 dark:hover:text-gray-200 hover:bg-white/70 dark:hover:bg-zinc-800 transition-colors cursor-pointer shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <label
              htmlFor="contribute-file-upload"
              className="flex flex-col items-center justify-center gap-1.5 w-full py-6 px-4 text-center border border-dashed border-gray-300 dark:border-zinc-700 rounded-2xl cursor-pointer bg-gray-50/60 dark:bg-zinc-900/40 hover:border-indigo-400 dark:hover:border-indigo-500/60 hover:bg-indigo-50/30 dark:hover:bg-indigo-500/5 transition-colors"
            >
              <div className="p-2.5 rounded-xl bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-gray-500 dark:text-gray-400">
                <FileUp className="h-4 w-4" />
              </div>
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Click to upload PDF or scanned images
              </span>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                Max file size: 10 MB
              </span>
            </label>
          )}

          <div className="relative flex items-center">
            <div className="flex-grow border-t border-gray-200 dark:border-zinc-800" />
            <span className="mx-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
              or paste a link
            </span>
            <div className="flex-grow border-t border-gray-200 dark:border-zinc-800" />
          </div>

          <div className="space-y-1.5">
            <div className="relative">
              <Link2 className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
              <Input
                id="externalLink"
                type="url"
                value={formData.externalLink}
                onChange={(e) => setField("externalLink", e.target.value)}
                placeholder="https://drive.google.com/..."
                className={`${inputClass} pl-10`}
              />
            </div>
            {errors.externalLink && (
              <p className="text-xs text-red-500">{errors.externalLink}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="notes">
              Additional Notes{" "}
              <span className="text-gray-400 font-normal">(Optional)</span>
            </Label>
            <Textarea
              id="notes"
              rows={3}
              value={formData.notes}
              onChange={(e) => setField("notes", e.target.value)}
              placeholder="e.g. Covers Units 1–5 handwritten notes, or mention the college/author to credit..."
              className="rounded-xl bg-gray-50/70 dark:bg-zinc-900/70 border-gray-200 dark:border-zinc-800 focus-visible:border-indigo-500 dark:focus-visible:border-indigo-400 focus-visible:ring-indigo-500/20 resize-none text-sm"
            />
          </div>
        </div>

        <Button
          type="submit"
          disabled={status === "loading"}
          className="w-full h-11 rounded-xl font-semibold bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white cursor-pointer"
        >
          {status === "loading" ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Submitting...
            </>
          ) : (
            <>
              <Send className="mr-2 h-4 w-4" />
              Submit for Review
            </>
          )}
        </Button>
      </form>

      <AlertCard
        open={!!alert}
        type={alert?.type ?? "info"}
        message={alert?.message ?? ""}
        onClose={() => setAlert(null)}
      />
    </>
  )
}
