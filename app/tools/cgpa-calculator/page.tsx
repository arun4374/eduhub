'use client'

import React, { useEffect, useState } from "react"
import Link from "next/link"
import { Plus, Trash2, RotateCcw, Award, CheckCircle2, Target, Cloud, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

interface SemesterRow {
  id: string
  label: string
  gpa: string
  credits: string
}

const inputClass =
  "h-10 rounded-xl bg-white dark:bg-zinc-900 border-gray-200 dark:border-zinc-800 focus-visible:border-indigo-500 dark:focus-visible:border-indigo-400 focus-visible:ring-indigo-500/20 text-sm"

export default function CGPACalculatorPage() {
  const [rows, setRows] = useState<SemesterRow[]>([
    { id: "1", label: "Semester 1", gpa: "8.5", credits: "20" },
    { id: "2", label: "Semester 2", gpa: "8.0", credits: "22" },
  ])
  const [targetCgpa, setTargetCgpa] = useState("8.5")
  const [nextCredits, setNextCredits] = useState("22")
  const [syncAuth, setSyncAuth] = useState(false)
  const [syncState, setSyncState] = useState<"idle" | "saving" | "saved">("idle")

  useEffect(() => {
    fetch("/api/tools-sync", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data?.authenticated) {
          setSyncAuth(true)
          if (Array.isArray(data?.studyData?.cgpaRows) && data.studyData.cgpaRows.length > 0) {
            setRows(data.studyData.cgpaRows)
          }
        }
      })
      .catch(() => {})
  }, [])

  const handleCloudSync = async () => {
    setSyncState("saving")
    try {
      const res = await fetch("/api/tools-sync", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cgpaRows: rows,
          cgpaValue: cgpa !== null ? Number(cgpa.toFixed(2)) : null,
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

  let totalScore = 0
  let totalCredits = 0

  rows.forEach((row) => {
    const gpaVal = parseFloat(row.gpa)
    const creditVal = parseFloat(row.credits)

    if (
      !isNaN(gpaVal) &&
      !isNaN(creditVal) &&
      gpaVal >= 0 &&
      gpaVal <= 10 &&
      creditVal > 0
    ) {
      totalScore += gpaVal * creditVal
      totalCredits += creditVal
    }
  })

  const cgpa = totalCredits > 0 ? totalScore / totalCredits : null

  const handleAddSemester = () => {
    const nextNum = rows.length + 1
    setRows([
      ...rows,
      {
        id: Date.now().toString(),
        label: `Semester ${nextNum}`,
        gpa: "",
        credits: "",
      },
    ])
  }

  const handleRemoveSemester = (id: string) => {
    if (rows.length === 1) return
    const updated = rows
      .filter((r) => r.id !== id)
      .map((r, idx) => ({ ...r, label: `Semester ${idx + 1}` }))
    setRows(updated)
  }

  const handleInputChange = (
    id: string,
    field: "gpa" | "credits",
    val: string
  ) => {
    if (val !== "" && !/^\d*\.?\d*$/.test(val)) return
    setRows(rows.map((r) => (r.id === id ? { ...r, [field]: val } : r)))
  }

  const handleReset = () => {
    setRows([
      { id: "1", label: "Semester 1", gpa: "", credits: "" },
      { id: "2", label: "Semester 2", gpa: "", credits: "" },
    ])
  }

  const getClassification = (score: number) => {
    if (score >= 9.0)
      return {
        text: "First Class with Exemplary",
        color:
          "text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-500/15 border-indigo-200/80 dark:border-indigo-500/30",
      }
    if (score >= 8.0)
      return {
        text: "First Class with Distinction",
        color:
          "text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/15 border-emerald-200/80 dark:border-emerald-500/30",
      }
    if (score >= 7.0)
      return {
        text: "First Class",
        color:
          "text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-500/15 border-sky-200/80 dark:border-sky-500/30",
      }
    if (score >= 6.0)
      return {
        text: "Second Class",
        color:
          "text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-500/15 border-amber-200/80 dark:border-amber-500/30",
      }
    return {
      text: "Needs Improvement",
      color:
        "text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-500/15 border-red-200/80 dark:border-red-500/30",
    }
  }

  const classification = cgpa !== null ? getClassification(cgpa) : null

  const targetVal = parseFloat(targetCgpa)
  const nextCredVal = parseFloat(nextCredits)
  const canPlanTarget =
    totalCredits > 0 &&
    !isNaN(targetVal) &&
    targetVal > 0 &&
    targetVal <= 10 &&
    !isNaN(nextCredVal) &&
    nextCredVal > 0
  const requiredGpa = canPlanTarget
    ? (targetVal * (totalCredits + nextCredVal) - totalScore) / nextCredVal
    : null

  return (
    <main
      id="cgpa-calculator-view"
      className="relative min-h-[70vh] bg-white dark:bg-[#0F0F0F] transition-colors duration-200 overflow-hidden"
    >
      <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-72 w-[48rem] rounded-full bg-gradient-to-tr from-emerald-500/10 via-indigo-500/10 to-sky-500/5 dark:from-emerald-500/12 dark:via-indigo-500/12 dark:to-sky-500/5 blur-3xl" />

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-12 sm:pt-32 sm:pb-16 space-y-8">
        {/* Header + Tool Switcher */}
        <div className="text-center max-w-2xl mx-auto space-y-4">
          <div className="inline-flex p-1 rounded-full bg-gray-100 dark:bg-zinc-900 border border-gray-200/80 dark:border-zinc-800">
            <Link
              href="/tools/cgpa-calculator"
              className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white dark:bg-zinc-800 text-gray-900 dark:text-gray-50 shadow-sm"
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
              className="px-3.5 py-1.5 rounded-full text-xs font-semibold text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
            >
              Attendance
            </Link>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-gray-50 tracking-tight">
            CGPA Calculator
          </h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 leading-relaxed">
            Weighted cumulative GPA calculator tailored to Anna University
            standards. Calculated privately in your browser.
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
                    {syncState === "saving" ? "Saving..." : "Save CGPA to Profile"}
                  </>
                )}
              </button>
            ) : (
              <Link
                href="/login?next=/tools/cgpa-calculator"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium border border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-900 text-gray-600 dark:text-gray-400 hover:border-indigo-400 transition-colors"
              >
                <Cloud className="h-3.5 w-3.5" />
                Sign in with Google to save CGPA to cloud
              </Link>
            )}
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Semesters Card */}
          <div className="lg:col-span-8">
            <div
              id="semester-input-card"
              className="p-5 sm:p-7 rounded-3xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] shadow-sm"
            >
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-gray-100 dark:border-zinc-800/80">
                <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Semesters
                </span>
                <span className="text-xs font-mono text-gray-400 dark:text-gray-500">
                  {rows.length} {rows.length === 1 ? "row" : "rows"}
                </span>
              </div>

              {/* Column Labels (desktop) */}
              <div className="hidden sm:grid grid-cols-12 gap-3 px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">
                <span className="col-span-4">Semester</span>
                <span className="col-span-4">GPA (0–10)</span>
                <span className="col-span-3">Credits</span>
                <span className="col-span-1" />
              </div>

              <div className="space-y-2.5">
                {rows.map((row) => (
                  <div
                    id={`row-semester-id-${row.id}`}
                    key={row.id}
                    className="grid grid-cols-12 items-center gap-2.5 sm:gap-3 bg-gray-50/70 dark:bg-zinc-900/50 p-3 rounded-2xl border border-gray-200/70 dark:border-zinc-800/70"
                  >
                    <span className="col-span-12 sm:col-span-4 text-sm font-semibold text-gray-900 dark:text-gray-100 px-1">
                      {row.label}
                    </span>

                    <div className="col-span-5 sm:col-span-4">
                      <Input
                        id={`input-row-gpa-${row.id}`}
                        type="text"
                        inputMode="decimal"
                        placeholder="GPA (0-10)"
                        value={row.gpa}
                        onChange={(e) =>
                          handleInputChange(row.id, "gpa", e.target.value)
                        }
                        className={inputClass}
                      />
                    </div>

                    <div className="col-span-5 sm:col-span-3">
                      <Input
                        id={`input-row-credits-${row.id}`}
                        type="text"
                        inputMode="decimal"
                        placeholder="Credits"
                        value={row.credits}
                        onChange={(e) =>
                          handleInputChange(row.id, "credits", e.target.value)
                        }
                        className={inputClass}
                      />
                    </div>

                    <div className="col-span-2 sm:col-span-1 flex justify-end">
                      <Button
                        id={`delete-row-btn-${row.id}`}
                        variant="ghost"
                        size="icon"
                        onClick={() => handleRemoveSemester(row.id)}
                        disabled={rows.length === 1}
                        aria-label={`Remove ${row.label}`}
                        className="h-9 w-9 rounded-xl text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Actions */}
              <div className="flex flex-wrap items-center justify-between gap-3 mt-6 pt-5 border-t border-gray-100 dark:border-zinc-800/80">
                <Button
                  id="add-semester-btn"
                  variant="outline"
                  size="sm"
                  onClick={handleAddSemester}
                  className="h-9 px-4 rounded-xl border-gray-200 dark:border-zinc-700 text-xs font-semibold gap-1.5 cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  Add Semester
                </Button>

                <Button
                  id="reset-cgpa-btn"
                  variant="ghost"
                  size="sm"
                  onClick={handleReset}
                  className="h-9 px-3 rounded-xl text-xs font-medium text-gray-500 hover:text-gray-900 dark:hover:text-gray-100 gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </Button>
              </div>
            </div>

            {/* Target CGPA Planner */}
            <div
              id="target-cgpa-planner"
              className="p-5 sm:p-7 rounded-3xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] shadow-sm space-y-4"
            >
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400">
                  <Target className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-gray-900 dark:text-gray-50">
                    Target CGPA Planner
                  </h2>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Find out what GPA you need next semester to reach your goal.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                <div className="space-y-1.5">
                  <label
                    htmlFor="target-cgpa-input"
                    className="text-xs font-medium text-gray-700 dark:text-gray-300 block"
                  >
                    Target CGPA
                  </label>
                  <Input
                    id="target-cgpa-input"
                    type="text"
                    inputMode="decimal"
                    value={targetCgpa}
                    onChange={(e) => {
                      if (e.target.value === "" || /^\d*\.?\d*$/.test(e.target.value)) {
                        setTargetCgpa(e.target.value)
                      }
                    }}
                    placeholder="e.g. 8.5"
                    className={inputClass}
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="next-credits-input"
                    className="text-xs font-medium text-gray-700 dark:text-gray-300 block"
                  >
                    Next Sem Credits
                  </label>
                  <Input
                    id="next-credits-input"
                    type="text"
                    inputMode="decimal"
                    value={nextCredits}
                    onChange={(e) => {
                      if (e.target.value === "" || /^\d*\.?\d*$/.test(e.target.value)) {
                        setNextCredits(e.target.value)
                      }
                    }}
                    placeholder="e.g. 22"
                    className={inputClass}
                  />
                </div>

                <div className="p-3 rounded-2xl bg-indigo-50/70 dark:bg-indigo-500/10 border border-indigo-200/70 dark:border-indigo-500/25 text-center">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-indigo-700 dark:text-indigo-300 block">
                    Required GPA
                  </span>
                  <span
                    className={`text-xl font-black tabular-nums ${
                      requiredGpa !== null && requiredGpa > 10
                        ? "text-red-600 dark:text-red-400"
                        : "text-indigo-600 dark:text-indigo-400"
                    }`}
                  >
                    {requiredGpa !== null
                      ? requiredGpa <= 0
                        ? "0.00 (Already met!)"
                        : requiredGpa.toFixed(2)
                      : "--"}
                  </span>
                </div>
              </div>

              {requiredGpa !== null && requiredGpa > 10 && (
                <p className="text-xs text-red-600 dark:text-red-400">
                  A {requiredGpa.toFixed(2)} GPA exceeds the 10.0 maximum for a
                  single semester — try spreading your target across 2 semesters.
                </p>
              )}
            </div>
          </div>

          {/* Right: Live Result Card */}
          <div className="lg:col-span-4">
            <div
              id="result-cgpa-card"
              className="lg:sticky lg:top-24 p-6 rounded-3xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] shadow-sm text-center space-y-5"
            >
              <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Cumulative CGPA
              </span>

              <div>
                {cgpa !== null ? (
                  <div className="space-y-1">
                    <span className="text-5xl font-black text-indigo-600 dark:text-indigo-400 tracking-tight tabular-nums block">
                      {cgpa.toFixed(2)}
                    </span>
                    <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                      {totalCredits} total credits
                    </span>
                  </div>
                ) : (
                  <div className="py-3">
                    <span className="text-3xl font-bold text-gray-400 dark:text-gray-600 block">
                      --
                    </span>
                    <span className="text-xs text-gray-500 dark:text-gray-400 block mt-1">
                      Enter GPA &amp; credits to calculate
                    </span>
                  </div>
                )}
              </div>

              {cgpa !== null && classification && (
                <div
                  id="cgpa-ranking-box"
                  className={`px-4 py-3 border rounded-2xl inline-flex items-center justify-center gap-2 w-full text-xs font-semibold ${classification.color}`}
                >
                  <Award className="h-4 w-4 shrink-0" />
                  <span>{classification.text}</span>
                </div>
              )}

              <div className="pt-4 border-t border-gray-100 dark:border-zinc-800/80 text-left text-xs text-gray-500 dark:text-gray-400 space-y-1.5">
                <p className="font-semibold flex items-center gap-1.5 text-gray-900 dark:text-gray-100 mb-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-indigo-500" />
                  Classification Criteria
                </p>
                <div className="flex justify-between">
                  <span>9.0 – 10.0</span>
                  <span className="font-medium text-gray-700 dark:text-gray-300">
                    Exemplary
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>8.0 – 8.99</span>
                  <span className="font-medium text-gray-700 dark:text-gray-300">
                    Distinction
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>7.0 – 7.99</span>
                  <span className="font-medium text-gray-700 dark:text-gray-300">
                    First Class
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>6.0 – 6.99</span>
                  <span className="font-medium text-gray-700 dark:text-gray-300">
                    Second Class
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}

export const dynamic = "force-dynamic"
export const dynamicParams = true
