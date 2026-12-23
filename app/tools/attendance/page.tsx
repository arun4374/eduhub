'use client'

import React, { useEffect, useState } from "react"
import Link from "next/link"
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  RotateCcw,
  Sparkles,
  Cloud,
  Check,
} from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

const inputClass =
  "h-11 rounded-xl bg-gray-50/70 dark:bg-zinc-900/70 border-gray-200 dark:border-zinc-800 focus-visible:border-indigo-500 dark:focus-visible:border-indigo-400 focus-visible:ring-indigo-500/20 text-sm"

export default function AttendancePage() {
  const [conducted, setConducted] = useState("45")
  const [attended, setAttended] = useState("38")
  const [syncAuth, setSyncAuth] = useState(false)
  const [syncState, setSyncState] = useState<"idle" | "saving" | "saved">("idle")

  useEffect(() => {
    fetch("/api/tools-sync", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data?.authenticated) {
          setSyncAuth(true)
          if (data?.studyData?.attendanceConducted) {
            setConducted(data.studyData.attendanceConducted)
          }
          if (data?.studyData?.attendanceAttended) {
            setAttended(data.studyData.attendanceAttended)
          }
        }
      })
      .catch(() => {})
  }, [])

  const totalVal = parseInt(conducted, 10)
  const attendVal = parseInt(attended, 10)

  const hasInvalidRange =
    !isNaN(totalVal) &&
    !isNaN(attendVal) &&
    totalVal > 0 &&
    attendVal > totalVal

  let percentage: number | null = null
  let status: "safe" | "warning" | "shortage" | null = null
  let consecutiveRequired = 0
  let skippable = 0

  if (
    !isNaN(totalVal) &&
    !isNaN(attendVal) &&
    totalVal > 0 &&
    attendVal >= 0 &&
    attendVal <= totalVal
  ) {
    percentage = parseFloat(((attendVal / totalVal) * 100).toFixed(1))

    if (percentage >= 75) {
      status = "safe"
      skippable = Math.max(0, Math.floor(attendVal / 0.75 - totalVal))
    } else {
      status = percentage >= 65 ? "warning" : "shortage"
      consecutiveRequired = Math.max(
        0,
        Math.ceil((0.75 * totalVal - attendVal) / 0.25)
      )
    }
  }

  const handleReset = () => {
    setConducted("")
    setAttended("")
  }

  const handleCloudSync = async () => {
    setSyncState("saving")
    try {
      const res = await fetch("/api/tools-sync", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          attendanceConducted: conducted,
          attendanceAttended: attended,
          attendancePercentage: percentage,
        }),
      })
      if (res.ok) {
        setSyncState("saved")
        setTimeout(() => setSyncState("idle"), 2500)
        return
      }
    } catch {
      // ignore
    }
    setSyncState("idle")
  }

  const getStatusStyle = () => {
    if (status === "safe") {
      return {
        text: "text-emerald-600 dark:text-emerald-400",
        bar: "bg-emerald-500",
        pill: "bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30",
        hint: "bg-emerald-50/70 dark:bg-emerald-500/10 border-emerald-200/70 dark:border-emerald-500/25 text-emerald-800 dark:text-emerald-300",
        label: "Safe — 75% requirement met",
        icon: <CheckCircle2 className="h-4 w-4 shrink-0" />,
      }
    }
    if (status === "warning") {
      return {
        text: "text-amber-600 dark:text-amber-400",
        bar: "bg-amber-500",
        pill: "bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30",
        hint: "bg-amber-50/70 dark:bg-amber-500/10 border-amber-200/70 dark:border-amber-500/25 text-amber-800 dark:text-amber-300",
        label: "Borderline — below 75%",
        icon: <AlertTriangle className="h-4 w-4 shrink-0" />,
      }
    }
    if (status === "shortage") {
      return {
        text: "text-red-600 dark:text-red-400",
        bar: "bg-red-500",
        pill: "bg-red-50 text-red-700 border-red-200/80 dark:bg-red-500/15 dark:text-red-300 dark:border-red-500/30",
        hint: "bg-red-50/70 dark:bg-red-500/10 border-red-200/70 dark:border-red-500/25 text-red-800 dark:text-red-300",
        label: "Shortage — below 65%",
        icon: <XCircle className="h-4 w-4 shrink-0" />,
      }
    }
    return null
  }

  const mood = getStatusStyle()

  return (
    <main
      id="attendance-calculator-view"
      className="relative min-h-[70vh] bg-white dark:bg-[#0F0F0F] transition-colors duration-200 overflow-hidden"
    >
      <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-72 w-[48rem] rounded-full bg-gradient-to-tr from-rose-500/10 via-indigo-500/10 to-sky-500/5 dark:from-rose-500/12 dark:via-indigo-500/12 dark:to-sky-500/5 blur-3xl" />

      <div className="relative z-10 max-w-xl mx-auto px-4 sm:px-6 pt-28 pb-12 sm:pt-32 sm:pb-16 space-y-8">
        {/* Header + Tool Switcher */}
        <div className="text-center space-y-4">
          <div className="inline-flex p-1 rounded-full bg-gray-100 dark:bg-zinc-900 border border-gray-200/80 dark:border-zinc-800">
            <Link
              href="/tools/cgpa-calculator"
              className="px-3.5 py-1.5 rounded-full text-xs font-semibold text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
            >
              CGPA
            </Link>
            <Link
              href="/tools/gpa-calculator"
              className="px-3.5 py-1.5 rounded-full text-xs font-semibold text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
            >
              GPA
            </Link>
            <Link
              href="/tools/attendance"
              className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white dark:bg-zinc-800 text-gray-900 dark:text-gray-50 shadow-sm"
            >
              Attendance
            </Link>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-gray-50 tracking-tight">
            Attendance Tracker
          </h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 leading-relaxed">
            Check if you meet the 75% minimum attendance requirement under Anna
            University regulations.
          </p>

          <div className="flex justify-center">
            {syncAuth ? (
              <button
                type="button"
                onClick={handleCloudSync}
                disabled={syncState === "saving"}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-500/25 transition-colors cursor-pointer"
              >
                {syncState === "saved" ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    Saved to Profile
                  </>
                ) : (
                  <>
                    <Cloud className="h-3.5 w-3.5" />
                    {syncState === "saving" ? "Saving..." : "Save Attendance to Profile"}
                  </>
                )}
              </button>
            ) : (
              <Link
                href="/login?next=/tools/attendance"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium border border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-900 text-gray-600 dark:text-gray-400 hover:border-indigo-400 transition-colors"
              >
                <Cloud className="h-3.5 w-3.5" />
                Sign in with Google to save attendance to cloud
              </Link>
            )}
          </div>
        </div>

        {/* Main Card */}
        <div
          id="attendance-primary-card"
          className="p-6 sm:p-8 rounded-3xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] shadow-sm space-y-6"
        >
          {/* Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="conducted-input"
                className="text-sm font-medium text-gray-800 dark:text-gray-200 block"
              >
                Classes Conducted
              </label>
              <Input
                id="conducted-input"
                type="text"
                inputMode="numeric"
                placeholder="e.g. 50"
                value={conducted}
                onChange={(e) => {
                  if (e.target.value === "" || /^\d+$/.test(e.target.value)) {
                    setConducted(e.target.value)
                  }
                }}
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="attended-input"
                className="text-sm font-medium text-gray-800 dark:text-gray-200 block"
              >
                Classes Attended
              </label>
              <Input
                id="attended-input"
                type="text"
                inputMode="numeric"
                placeholder="e.g. 40"
                value={attended}
                onChange={(e) => {
                  if (e.target.value === "" || /^\d+$/.test(e.target.value)) {
                    setAttended(e.target.value)
                  }
                }}
                className={inputClass}
              />
            </div>
          </div>

          {hasInvalidRange && (
            <div className="flex items-center gap-2 text-xs font-medium text-red-600 dark:text-red-400 bg-red-50/70 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 rounded-xl px-3.5 py-2.5">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>Attended classes cannot exceed conducted classes.</span>
            </div>
          )}

          {/* Live Results */}
          {percentage !== null && mood && (
            <div className="pt-6 border-t border-gray-100 dark:border-zinc-800/80 space-y-5">
              <div className="text-center space-y-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Current Attendance
                </span>
                <div
                  className={`text-5xl font-black tracking-tight tabular-nums ${mood.text}`}
                >
                  {percentage}%
                </div>
                <div
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${mood.pill}`}
                >
                  {mood.icon}
                  <span>{mood.label}</span>
                </div>
              </div>

              {/* Progress Bar with 75% Marker */}
              <div className="space-y-1.5">
                <div className="relative h-3 w-full rounded-full bg-gray-100 dark:bg-zinc-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${mood.bar}`}
                    style={{ width: `${Math.min(percentage, 100)}%` }}
                  />
                  {/* 75% Threshold Marker */}
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-gray-900/50 dark:bg-white/60"
                    style={{ left: "75%" }}
                    title="75% minimum requirement"
                  />
                </div>
                <div className="flex justify-between text-[11px] font-mono text-gray-400 dark:text-gray-500">
                  <span>0%</span>
                  <span className="pl-[36%] text-gray-600 dark:text-gray-300 font-semibold">
                    75% min
                  </span>
                  <span>100%</span>
                </div>
              </div>

              {/* Prediction Callout */}
              <div
                id="analytics-predictions"
                className={`p-4 rounded-2xl border text-xs sm:text-sm leading-relaxed flex items-start gap-2.5 ${mood.hint}`}
              >
                <Sparkles className="h-4 w-4 shrink-0 mt-0.5" />
                {status === "safe" ? (
                  <span>
                    You can safely skip up to{" "}
                    <strong>
                      {skippable} {skippable === 1 ? "class" : "classes"}
                    </strong>{" "}
                    and stay at or above 75%.
                  </span>
                ) : (
                  <span>
                    Attend the next{" "}
                    <strong>
                      {consecutiveRequired} consecutive{" "}
                      {consecutiveRequired === 1 ? "class" : "classes"}
                    </strong>{" "}
                    to get back to 75%.
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Reset */}
          {(conducted || attended) && (
            <div className="flex justify-center pt-1">
              <Button
                id="reset-attendance-btn"
                variant="ghost"
                size="sm"
                onClick={handleReset}
                className="h-9 px-3 rounded-xl text-xs font-medium text-gray-500 hover:text-gray-900 dark:hover:text-gray-100 gap-1.5 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Clear inputs
              </Button>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}

export const dynamic = "force-dynamic"
export const dynamicParams = true
