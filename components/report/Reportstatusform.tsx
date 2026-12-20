"use client"

import { useState, useEffect, useCallback, type FormEvent } from "react"
import { useSearchParams } from "next/navigation"
import {
  Loader2,
  Search,
  CheckCircle2,
  Circle,
  Clock,
  ExternalLink,
  AlertCircle,
  Inbox,
} from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

type LookupMode = "ticket" | "email"

type StatusValue = "pending" | "in_progress" | "resolved" | "closed"
type CategoryValue = "bug" | "incorrect_data" | "suggestion" | "other"

interface StatusHistoryEntry {
  status: StatusValue
  changedAt: string
  note?: string
}

interface TicketResult {
  ticketId: string
  category: CategoryValue
  status: StatusValue
  pageUrl: string
  description: string
  fileUrl: string | null
  statusHistory: StatusHistoryEntry[]
  createdAt: string
  updatedAt: string
}

interface EmailResultItem {
  category: CategoryValue
  status: StatusValue
  createdAt: string
}

const STATUS_LABELS: Record<StatusValue, string> = {
  pending: "Pending",
  in_progress: "In Progress",
  resolved: "Resolved",
  closed: "Closed",
}

const CATEGORY_LABELS: Record<CategoryValue, string> = {
  bug: "Bug",
  incorrect_data: "Incorrect Data",
  suggestion: "Suggestion",
  other: "Other",
}

const STATUS_BADGE_CLASSES: Record<StatusValue, string> = {
  pending:
    "bg-amber-50 text-amber-700 border-amber-200/70 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30",
  in_progress:
    "bg-sky-50 text-sky-700 border-sky-200/70 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30",
  resolved:
    "bg-emerald-50 text-emerald-700 border-emerald-200/70 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30",
  closed:
    "bg-gray-100 text-gray-600 border-gray-200 dark:bg-zinc-800 dark:text-gray-400 dark:border-zinc-700",
}

const STATUS_ORDER: StatusValue[] = ["pending", "in_progress", "resolved"]

export function ReportStatusForm() {
  const searchParams = useSearchParams()
  const initialTicketId = searchParams.get("ticketId") || ""

  const [mode, setMode] = useState<LookupMode>("ticket")
  const [value, setValue] = useState(initialTicketId)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [ticketResult, setTicketResult] = useState<TicketResult | null>(null)
  const [emailResults, setEmailResults] = useState<EmailResultItem[] | null>(null)

  const performLookup = useCallback(async (lookupMode: LookupMode, rawValue: string) => {
    setError(null)
    setTicketResult(null)
    setEmailResults(null)

    const trimmed = rawValue.trim()
    if (!trimmed) {
      setError(
        lookupMode === "ticket"
          ? "Please enter your ticket ID."
          : "Please enter your email address."
      )
      return
    }

    setIsLoading(true)
    try {
      const params = new URLSearchParams(
        lookupMode === "ticket" ? { ticketId: trimmed } : { email: trimmed }
      )
      const res = await fetch(`/api/report/status?${params.toString()}`)
      let data: { success?: boolean; message?: string; data?: unknown } = {}
      try {
        data = await res.json()
      } catch {
        data = {}
      }

      if (!res.ok || !data.success) {
        setError(data.message || "Something went wrong looking that up.")
        return
      }

      if (lookupMode === "ticket") {
        setTicketResult(data.data as TicketResult)
      } else {
        setEmailResults(data.data as EmailResultItem[])
      }
    } catch (err) {
      console.error("Status lookup failed:", err)
      setError("Failed to reach the server. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }, [])

  // Auto-lookup when arriving from /report/status?ticketId=...
  useEffect(() => {
    if (initialTicketId) {
      setMode("ticket")
      setValue(initialTicketId)
      performLookup("ticket", initialTicketId)
    }
  }, [initialTicketId, performLookup])

  const handleModeChange = (newMode: LookupMode) => {
    setMode(newMode)
    setValue("")
    setError(null)
    setTicketResult(null)
    setEmailResults(null)
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    performLookup(mode, value)
  }

  return (
    <div className="space-y-6">
      {/* Segmented Pill Toggle */}
      <div className="inline-flex p-1 rounded-full bg-gray-100 dark:bg-zinc-900 border border-gray-200/80 dark:border-zinc-800">
        <button
          type="button"
          onClick={() => handleModeChange("ticket")}
          className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
            mode === "ticket"
              ? "bg-white dark:bg-zinc-800 text-gray-900 dark:text-gray-50 shadow-sm"
              : "text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
          }`}
        >
          By Ticket ID
        </button>
        <button
          type="button"
          onClick={() => handleModeChange("email")}
          className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
            mode === "email"
              ? "bg-white dark:bg-zinc-800 text-gray-900 dark:text-gray-50 shadow-sm"
              : "text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
          }`}
        >
          By Email
        </button>
      </div>

      {/* Search Form */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 rounded-2xl border border-gray-200 dark:border-zinc-800 bg-gray-50/70 dark:bg-zinc-900/70 p-1.5 pl-4 focus-within:border-indigo-500 dark:focus-within:border-indigo-400 focus-within:ring-4 focus-within:ring-indigo-500/10 transition-all"
      >
        <Search className="h-4 w-4 text-gray-400 shrink-0" />
        <Input
          id="lookup-value"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={
            mode === "ticket" ? "Enter ticket ID (e.g. ARV86f13f)" : "you@example.com"
          }
          className="flex-1 border-none bg-transparent h-10 ring-0 focus-visible:ring-0 px-2 shadow-none text-sm text-gray-900 dark:text-gray-50 placeholder:text-gray-400 dark:placeholder:text-gray-500"
        />
        <Button
          type="submit"
          disabled={isLoading}
          className="h-10 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white text-sm font-semibold cursor-pointer shrink-0"
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <span>Check</span>
          )}
        </Button>
      </form>

      {/* Error State */}
      {error && (
        <div className="flex items-start gap-2.5 text-sm text-red-600 dark:text-red-400 bg-red-50/80 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 rounded-2xl px-4 py-3">
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Ticket Mode: Full Details + Timeline */}
      {ticketResult && (
        <div className="overflow-hidden border border-gray-200 dark:border-zinc-800 rounded-2xl bg-gray-50/40 dark:bg-zinc-900/40">
          <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 bg-gray-50 dark:bg-zinc-900/80 border-b border-gray-200/80 dark:border-zinc-800">
            <code className="font-mono text-sm font-bold text-gray-900 dark:text-gray-100">
              {ticketResult.ticketId}
            </code>
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${STATUS_BADGE_CLASSES[ticketResult.status]}`}
            >
              {STATUS_LABELS[ticketResult.status]}
            </span>
          </div>

          <div className="p-5 sm:p-6 space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Category
                </p>
                <p className="mt-1 text-sm font-semibold text-gray-900 dark:text-gray-100">
                  {CATEGORY_LABELS[ticketResult.category]}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Submitted
                </p>
                <p className="mt-1 text-sm font-medium text-gray-900 dark:text-gray-100">
                  {new Date(ticketResult.createdAt).toLocaleString()}
                </p>
              </div>
            </div>

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Page URL
              </p>
              <a
                href={ticketResult.pageUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline break-all"
              >
                {ticketResult.pageUrl}
                <ExternalLink className="h-3.5 w-3.5 shrink-0" />
              </a>
            </div>

            <div className="space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Description
              </p>
              <p className="p-4 text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap rounded-xl bg-white dark:bg-[#161618] border border-gray-200/80 dark:border-zinc-800 leading-relaxed">
                {ticketResult.description}
              </p>
              {ticketResult.fileUrl && (
                <a
                  href={ticketResult.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline pt-1"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>View attached file</span>
                </a>
              )}
            </div>

            <div className="space-y-4 pt-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Progress
              </p>
              <StatusTimeline
                history={ticketResult.statusHistory}
                currentStatus={ticketResult.status}
              />
            </div>
          </div>
        </div>
      )}

      {/* Email Mode: Minimal List */}
      {emailResults &&
        (emailResults.length > 0 ? (
          <div className="space-y-3">
            <div className="rounded-2xl border border-gray-200 dark:border-zinc-800 bg-gray-50/40 dark:bg-zinc-900/40 divide-y divide-gray-200/80 dark:divide-zinc-800 overflow-hidden">
              {emailResults.map((item, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between gap-4 px-5 py-3.5"
                >
                  <div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                      {CATEGORY_LABELS[item.category]}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                      Submitted {new Date(item.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${STATUS_BADGE_CLASSES[item.status]}`}
                  >
                    {STATUS_LABELS[item.status]}
                  </span>
                </div>
              ))}
            </div>
            <p className="text-xs text-center text-gray-500 dark:text-gray-400">
              For full details on a report, switch to &ldquo;By Ticket ID&rdquo;.
            </p>
          </div>
        ) : (
          <div className="py-12 px-6 text-center rounded-2xl border border-dashed border-gray-300 dark:border-zinc-700 bg-gray-50/50 dark:bg-zinc-900/30">
            <Inbox className="h-7 w-7 text-gray-400 mx-auto mb-2.5" />
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
              No reports found for this email address.
            </p>
          </div>
        ))}
    </div>
  )
}

function StatusTimeline({
  history,
  currentStatus,
}: {
  history: StatusHistoryEntry[]
  currentStatus: StatusValue
}) {
  const historyMap = new Map(history.map((h) => [h.status, h]))

  return (
    <ol className="relative ms-3 border-s border-gray-200 dark:border-zinc-700">
      {STATUS_ORDER.map((step) => {
        const entry = historyMap.get(step)
        const reached = Boolean(entry) || currentStatus === "closed"
        const isCurrent = step === currentStatus && currentStatus !== "closed"

        const Icon = reached ? CheckCircle2 : isCurrent ? Clock : Circle
        const iconColor = reached
          ? "text-emerald-600 dark:text-emerald-400"
          : isCurrent
          ? "text-indigo-600 dark:text-indigo-400"
          : "text-gray-400 dark:text-gray-500"

        const ringColor = reached
          ? "bg-emerald-100 dark:bg-emerald-500/20"
          : isCurrent
          ? "bg-indigo-100 dark:bg-indigo-500/20"
          : "bg-gray-100 dark:bg-zinc-800"

        const textColor =
          reached || isCurrent
            ? "text-gray-900 dark:text-gray-100"
            : "text-gray-500 dark:text-gray-400"

        return (
          <li key={step} className="mb-6 ms-7 last:mb-0">
            <span
              className={`absolute -start-3.5 flex h-7 w-7 items-center justify-center rounded-full ring-4 ring-white dark:ring-[#161618] ${ringColor}`}
            >
              <Icon className={`h-4 w-4 ${iconColor}`} />
            </span>
            <div className="ps-1">
              <p className={`text-sm font-semibold ${textColor}`}>
                {STATUS_LABELS[step]}
              </p>
              {entry && (
                <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                  {new Date(entry.changedAt).toLocaleString()}
                  {entry.note ? <span className="italic"> — {entry.note}</span> : ""}
                </p>
              )}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

export default ReportStatusForm
