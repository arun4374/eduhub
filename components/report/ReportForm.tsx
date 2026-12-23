"use client"

import { useState, type FormEvent, useEffect } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import {
  Loader2,
  FileUp,
  Send,
  CheckCircle2,
  Copy,
  Check,
  X,
  ArrowRight,
} from "lucide-react"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Alertcard as AlertCard, type AlertType } from "@/components/ui/Alertcard"

interface FormDataState {
  name: string
  email: string
  pageUrl: string
  description: string
  file: File | null
}

const inputClass =
  "h-11 rounded-xl bg-gray-50/70 dark:bg-zinc-900/70 border-gray-200 dark:border-zinc-800 focus-visible:border-indigo-500 dark:focus-visible:border-indigo-400 focus-visible:ring-indigo-500/20"

export function ReportForm() {
  const searchParams = useSearchParams()
  const fromPath = searchParams.get("from")

  const [formData, setFormData] = useState<FormDataState>({
    name: "",
    email: "",
    pageUrl: "",
    description: "",
    file: null,
  })
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle")
  const [alert, setAlert] = useState<{ type: AlertType; message: string } | null>(null)
  const [errors, setErrors] = useState<
    Partial<Record<keyof Omit<FormDataState, "file">, string>>
  >({})
  const [fileName, setFileName] = useState<string>("")
  const [ticketId, setTicketId] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (fromPath) {
      const fullUrl = `${window.location.origin}${fromPath}`
      setFormData((prev) => ({ ...prev, pageUrl: fullUrl }))
    }
  }, [fromPath])

  // Auto-prefill name & email if signed in
  useEffect(() => {
    fetch("/api/auth/session", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data?.authenticated && data?.user) {
          setFormData((prev) => ({
            ...prev,
            name: prev.name || data.user.name || "",
            email: prev.email || data.user.email || "",
          }))
        }
      })
      .catch(() => {})
  }, [])

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target as { name: keyof FormDataState; value: string }
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (errors[name as keyof typeof errors]) {
      setErrors((prev) => ({ ...prev, [name as keyof typeof errors]: undefined }))
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.type !== "application/pdf" && !file.type.startsWith("image/")) {
      setAlert({ type: "error", message: "Only PDF and image files are allowed." })
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setAlert({ type: "error", message: "File size cannot exceed 5MB." })
      return
    }
    setFormData((prev) => ({ ...prev, file }))
    setFileName(file.name)
    setAlert(null)
  }

  const handleClearFile = () => {
    setFormData((prev) => ({ ...prev, file: null }))
    setFileName("")
  }

  const validateForm = () => {
    const newErrors: Partial<Record<keyof Omit<FormDataState, "file">, string>> = {}
    if (!formData.name.trim()) newErrors.name = "Name is required."
    if (!formData.email.trim()) {
      newErrors.email = "Email is required."
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address."
    }
    if (!formData.pageUrl.trim()) newErrors.pageUrl = "Page URL is required."
    if (!formData.description.trim())
      newErrors.description = "Please provide a description of the issue."
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setAlert(null)
    if (!validateForm()) return

    setStatus("loading")
    const submissionData = new FormData()
    Object.entries(formData).forEach(([key, value]) => {
      if (value) submissionData.append(key, value)
    })

    try {
      const res = await fetch("/api/report", {
        method: "POST",
        body: submissionData,
      })
      let data: { ticketId?: string; message?: string } = {}
      try {
        data = await res.json()
      } catch {
        data = {}
      }
      if (!res.ok) throw new Error(data.message || "Submission failed")

      setStatus("success")
      setTicketId(data.ticketId || null)
      setFileName("")
      setErrors({})
    } catch (error: any) {
      setStatus("error")
      setAlert({
        type: "error",
        message: error.message || "An unknown error occurred.",
      })
    }
  }

  const handleCopyTicket = () => {
    if (!ticketId || !navigator.clipboard) return
    navigator.clipboard.writeText(ticketId).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  if (status === "success" && ticketId) {
    return (
      <div className="text-center rounded-2xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50/70 dark:bg-emerald-500/10 p-6 sm:p-8 space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
          <CheckCircle2 className="h-6 w-6" />
        </div>

        <div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-gray-50">
            Report Submitted
          </h3>
          <p className="mt-1.5 text-sm text-gray-600 dark:text-gray-400 max-w-md mx-auto">
            Thank you for helping improve Arivon. Save your ticket ID below to
            check progress anytime.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-emerald-200 dark:border-emerald-500/30">
          <code className="font-mono text-sm font-bold text-gray-900 dark:text-gray-100">
            {ticketId}
          </code>
          <button
            type="button"
            onClick={handleCopyTicket}
            aria-label="Copy ticket ID"
            className="p-1 rounded-lg text-gray-500 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-500/15 transition-colors cursor-pointer"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          </button>
        </div>

        <div className="pt-2">
          <Link href={`/report/status?ticketId=${ticketId}`}>
            <Button className="rounded-xl bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white cursor-pointer">
              <span>Check Status Now</span>
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="name" className="text-sm font-medium text-gray-800 dark:text-gray-200">
              Name
            </Label>
            <Input
              type="text"
              name="name"
              id="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Your name"
              className={inputClass}
            />
            {errors.name && <p className="text-xs text-red-500">{errors.name}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="email" className="text-sm font-medium text-gray-800 dark:text-gray-200">
              Email
            </Label>
            <Input
              type="email"
              name="email"
              id="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="you@example.com"
              className={inputClass}
            />
            {errors.email && <p className="text-xs text-red-500">{errors.email}</p>}
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="pageUrl" className="text-sm font-medium text-gray-800 dark:text-gray-200">
            Page URL with Issue
          </Label>
          <Input
            type="url"
            name="pageUrl"
            id="pageUrl"
            value={formData.pageUrl}
            onChange={handleChange}
            placeholder="https://myarivon.in/..."
            className={inputClass}
          />
          {errors.pageUrl && <p className="text-xs text-red-500">{errors.pageUrl}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="description" className="text-sm font-medium text-gray-800 dark:text-gray-200">
            Description of Issue
          </Label>
          <Textarea
            id="description"
            name="description"
            rows={5}
            value={formData.description}
            onChange={handleChange}
            placeholder="Describe the bug, incorrect data, or your suggestion..."
            className="rounded-xl bg-gray-50/70 dark:bg-zinc-900/70 border-gray-200 dark:border-zinc-800 focus-visible:border-indigo-500 dark:focus-visible:border-indigo-400 focus-visible:ring-indigo-500/20 resize-none"
          />
          {errors.description && (
            <p className="text-xs text-red-500">{errors.description}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="file-upload" className="text-sm font-medium text-gray-800 dark:text-gray-200">
            Attachment <span className="text-gray-400 font-normal">(Optional)</span>
          </Label>
          <Input
            id="file-upload"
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
                aria-label="Remove attachment"
                className="p-1 rounded-lg text-gray-500 hover:text-gray-800 dark:hover:text-gray-200 hover:bg-white/70 dark:hover:bg-zinc-800 transition-colors cursor-pointer shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <label
              htmlFor="file-upload"
              className="flex flex-col items-center justify-center gap-1.5 w-full py-6 px-4 text-center border border-dashed border-gray-300 dark:border-zinc-700 rounded-2xl cursor-pointer bg-gray-50/60 dark:bg-zinc-900/40 hover:border-indigo-400 dark:hover:border-indigo-500/60 hover:bg-indigo-50/30 dark:hover:bg-indigo-500/5 transition-colors"
            >
              <div className="p-2.5 rounded-xl bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-gray-500 dark:text-gray-400">
                <FileUp className="h-4 w-4" />
              </div>
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Click to upload a screenshot or PDF
              </span>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                PDF or image files up to 5MB
              </span>
            </label>
          )}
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
              Submit Report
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
