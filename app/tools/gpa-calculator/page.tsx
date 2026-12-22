'use client'

import React, { useState } from "react"
import Link from "next/link"
import { Plus, Trash2, RotateCcw, Bookmark } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface SubjectRow {
  id: string
  name: string
  grade: "O" | "A+" | "A" | "B+" | "B" | "C" | ""
  credits: string
}

const gradePoints: Record<string, number> = {
  O: 10,
  "A+": 9,
  A: 8,
  "B+": 7,
  B: 6,
  C: 5,
}

const inputClass =
  "h-10 rounded-xl bg-white dark:bg-zinc-900 border-gray-200 dark:border-zinc-800 focus-visible:border-indigo-500 dark:focus-visible:border-indigo-400 focus-visible:ring-indigo-500/20 text-sm"

export default function GPACalculatorPage() {
  const [rows, setRows] = useState<SubjectRow[]>([
    { id: "1", name: "Professional Mathematics", grade: "A+", credits: "4" },
    { id: "2", name: "Design & Analysis of Algorithms", grade: "O", credits: "4" },
    { id: "3", name: "Operating Systems Laboratory", grade: "A", credits: "2" },
  ])

  let totalScore = 0
  let totalCredits = 0

  rows.forEach((row) => {
    const points = gradePoints[row.grade]
    const creditVal = parseFloat(row.credits)

    if (points !== undefined && !isNaN(creditVal) && creditVal > 0) {
      totalScore += points * creditVal
      totalCredits += creditVal
    }
  })

  const gpa = totalCredits > 0 ? totalScore / totalCredits : null

  const handleAddSubject = () => {
    const nextNum = rows.length + 1
    setRows([
      ...rows,
      {
        id: Date.now().toString(),
        name: `Course ${nextNum}`,
        grade: "",
        credits: "",
      },
    ])
  }

  const handleRemoveSubject = (id: string) => {
    if (rows.length === 1) return
    setRows(rows.filter((r) => r.id !== id))
  }

  const handleInputChange = (
    id: string,
    field: "name" | "grade" | "credits",
    val: string
  ) => {
    if (field === "credits" && val !== "" && !/^\d*\.?\d*$/.test(val)) return
    setRows(rows.map((r) => (r.id === id ? { ...r, [field]: val } : r)))
  }

  const handleReset = () => {
    setRows([
      { id: "1", name: "", grade: "", credits: "" },
      { id: "2", name: "", grade: "", credits: "" },
    ])
  }

  return (
    <main
      id="gpa-calculator-view"
      className="relative min-h-[70vh] bg-white dark:bg-[#0F0F0F] transition-colors duration-200 overflow-hidden"
    >
      <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-72 w-[48rem] rounded-full bg-gradient-to-tr from-amber-500/10 via-indigo-500/10 to-sky-500/5 dark:from-amber-500/12 dark:via-indigo-500/12 dark:to-sky-500/5 blur-3xl" />

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-12 sm:pt-32 sm:pb-16 space-y-8">
        {/* Header + Tool Switcher */}
        <div className="text-center max-w-2xl mx-auto space-y-4">
          <div className="inline-flex p-1 rounded-full bg-gray-100 dark:bg-zinc-900 border border-gray-200/80 dark:border-zinc-800">
            <Link
              href="/tools/cgpa-calculator"
              className="px-3.5 py-1.5 rounded-full text-xs font-semibold text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
            >
              CGPA
            </Link>
            <Link
              href="/tools/gpa-calculator"
              className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white dark:bg-zinc-800 text-gray-900 dark:text-gray-50 shadow-sm"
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
            GPA Calculator
          </h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 leading-relaxed">
            Calculate your single-semester Grade Point Average using Anna
            University Regulation 2021 grade points and credits.
          </p>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Courses Card */}
          <div className="lg:col-span-8">
            <div
              id="gpa-ledger-card"
              className="p-5 sm:p-7 rounded-3xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] shadow-sm"
            >
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-gray-100 dark:border-zinc-800/80">
                <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Courses
                </span>
                <span className="text-xs font-mono text-gray-400 dark:text-gray-500">
                  {rows.length} {rows.length === 1 ? "course" : "courses"}
                </span>
              </div>

              <div className="space-y-2.5">
                {rows.map((row) => (
                  <div
                    id={`gpa-subject-row-${row.id}`}
                    key={row.id}
                    className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 bg-gray-50/70 dark:bg-zinc-900/50 p-3 rounded-2xl border border-gray-200/70 dark:border-zinc-800/70"
                  >
                    <div className="flex-1 min-w-0">
                      <Input
                        id={`gpa-row-name-${row.id}`}
                        type="text"
                        placeholder="Course name or code"
                        value={row.name}
                        onChange={(e) =>
                          handleInputChange(row.id, "name", e.target.value)
                        }
                        className={inputClass}
                      />
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="w-28 shrink-0">
                        <Select
                          value={row.grade}
                          onValueChange={(val) =>
                            handleInputChange(row.id, "grade", val)
                          }
                        >
                          <SelectTrigger
                            id={`gpa-row-grade-${row.id}`}
                            className={`${inputClass} select-none`}
                          >
                            <SelectValue placeholder="Grade" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="O">O (10)</SelectItem>
                            <SelectItem value="A+">A+ (9)</SelectItem>
                            <SelectItem value="A">A (8)</SelectItem>
                            <SelectItem value="B+">B+ (7)</SelectItem>
                            <SelectItem value="B">B (6)</SelectItem>
                            <SelectItem value="C">C (5)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="w-20 shrink-0">
                        <Input
                          id={`gpa-row-credits-${row.id}`}
                          type="text"
                          inputMode="decimal"
                          placeholder="Cr"
                          value={row.credits}
                          onChange={(e) =>
                            handleInputChange(row.id, "credits", e.target.value)
                          }
                          className={`${inputClass} text-center`}
                        />
                      </div>

                      <Button
                        id={`gpa-row-delete-${row.id}`}
                        variant="ghost"
                        size="icon"
                        onClick={() => handleRemoveSubject(row.id)}
                        disabled={rows.length === 1}
                        aria-label="Remove course"
                        className="h-9 w-9 rounded-xl text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 shrink-0 cursor-pointer"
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
                  id="add-subject-course-btn"
                  variant="outline"
                  size="sm"
                  onClick={handleAddSubject}
                  className="h-9 px-4 rounded-xl border-gray-200 dark:border-zinc-700 text-xs font-semibold gap-1.5 cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  Add Course
                </Button>

                <Button
                  id="reset-gpa-btn"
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
          </div>

          {/* Right: Live Result Card */}
          <div className="lg:col-span-4">
            <div
              id="gpa-result-card"
              className="lg:sticky lg:top-24 p-6 rounded-3xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] shadow-sm text-center space-y-5"
            >
              <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Semester GPA
              </span>

              <div>
                {gpa !== null ? (
                  <div className="space-y-1">
                    <span className="text-5xl font-black text-indigo-600 dark:text-indigo-400 tracking-tight tabular-nums block">
                      {gpa.toFixed(2)}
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
                      Select grades &amp; credits to calculate
                    </span>
                  </div>
                )}
              </div>

              {/* Grade Legend */}
              <div
                id="gpa-criteria-legend"
                className="p-4 rounded-2xl bg-gray-50/70 dark:bg-zinc-900/50 border border-gray-200/70 dark:border-zinc-800/70 text-left text-xs"
              >
                <p className="font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-1.5 mb-2.5">
                  <Bookmark className="h-3.5 w-3.5 text-indigo-500" />
                  Grade Points (Reg 2021)
                </p>
                <div className="grid grid-cols-2 gap-1.5 font-mono">
                  {Object.entries(gradePoints).map(([grade, pts]) => (
                    <div
                      key={grade}
                      className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-white dark:bg-zinc-900 border border-gray-200/60 dark:border-zinc-800"
                    >
                      <span className="text-gray-600 dark:text-gray-400">
                        {grade}
                      </span>
                      <span className="font-bold text-indigo-600 dark:text-indigo-400">
                        {pts}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <p className="text-[11px] text-gray-500 dark:text-gray-400 leading-relaxed text-left">
                Note: Failing grades (U/UA) carry 0 grade points and are excluded
                from the earned GPA calculation.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}

export const dynamic = "force-dynamic"
export const dynamicParams = true
