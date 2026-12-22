'use client'

import React, { useState } from "react"
import { ArrowRightLeft, Info } from "lucide-react"
import { Input } from "@/components/ui/input"

type Mode = "cgpa-to-percent" | "percent-to-cgpa"

const QUICK_TABLE = [
  { cgpa: "10.0", percent: "100%", tier: "Exemplary" },
  { cgpa: "9.5", percent: "95%", tier: "Exemplary" },
  { cgpa: "9.0", percent: "90%", tier: "Exemplary" },
  { cgpa: "8.5", percent: "85%", tier: "Distinction" },
  { cgpa: "8.0", percent: "80%", tier: "Distinction" },
  { cgpa: "7.5", percent: "75%", tier: "First Class" },
  { cgpa: "7.0", percent: "70%", tier: "First Class" },
  { cgpa: "6.5", percent: "65%", tier: "Second Class" },
  { cgpa: "6.0", percent: "60%", tier: "Second Class" },
]

export function CgpaToPercentageConverter() {
  const [mode, setMode] = useState<Mode>("cgpa-to-percent")
  const [input, setInput] = useState("8.25")

  const numeric = parseFloat(input)
  const isValid =
    !isNaN(numeric) &&
    (mode === "cgpa-to-percent"
      ? numeric >= 0 && numeric <= 10
      : numeric >= 0 && numeric <= 100)

  const output = isValid
    ? mode === "cgpa-to-percent"
      ? `${(numeric * 10).toFixed(1)}%`
      : (numeric / 10).toFixed(2)
    : "--"

  const handleToggleMode = () => {
    const nextMode =
      mode === "cgpa-to-percent" ? "percent-to-cgpa" : "cgpa-to-percent"
    setMode(nextMode)
    if (isValid) {
      setInput(
        nextMode === "percent-to-cgpa"
          ? String(parseFloat((numeric * 10).toFixed(1)))
          : String(parseFloat((numeric / 10).toFixed(2)))
      )
    } else {
      setInput("")
    }
  }

  return (
    <div className="space-y-8">
      {/* Converter Card */}
      <div className="p-6 sm:p-8 rounded-3xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] shadow-sm space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex p-1 rounded-full bg-gray-100 dark:bg-zinc-900 border border-gray-200/80 dark:border-zinc-800">
            <button
              type="button"
              onClick={() => {
                if (mode !== "cgpa-to-percent") handleToggleMode()
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                mode === "cgpa-to-percent"
                  ? "bg-white dark:bg-zinc-800 text-gray-900 dark:text-gray-50 shadow-sm"
                  : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
              }`}
            >
              CGPA → %
            </button>
            <button
              type="button"
              onClick={() => {
                if (mode !== "percent-to-cgpa") handleToggleMode()
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                mode === "percent-to-cgpa"
                  ? "bg-white dark:bg-zinc-800 text-gray-900 dark:text-gray-50 shadow-sm"
                  : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
              }`}
            >
              % → CGPA
            </button>
          </div>

          <button
            type="button"
            onClick={handleToggleMode}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 cursor-pointer"
          >
            <ArrowRightLeft className="h-3.5 w-3.5" />
            <span>Swap</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-center">
          <div className="space-y-2">
            <label
              htmlFor="converter-input"
              className="text-sm font-medium text-gray-800 dark:text-gray-200 block"
            >
              {mode === "cgpa-to-percent"
                ? "Enter CGPA (0 – 10)"
                : "Enter Percentage (0 – 100)"}
            </label>
            <Input
              id="converter-input"
              type="text"
              inputMode="decimal"
              value={input}
              onChange={(e) => {
                if (e.target.value === "" || /^\d*\.?\d*$/.test(e.target.value)) {
                  setInput(e.target.value)
                }
              }}
              placeholder={mode === "cgpa-to-percent" ? "e.g. 8.25" : "e.g. 82.5"}
              className="h-12 text-lg font-mono rounded-xl bg-gray-50/70 dark:bg-zinc-900/70 border-gray-200 dark:border-zinc-800 focus-visible:border-indigo-500 dark:focus-visible:border-indigo-400 focus-visible:ring-indigo-500/20"
            />
          </div>

          <div className="p-5 rounded-2xl bg-indigo-50/70 dark:bg-indigo-500/10 border border-indigo-200/70 dark:border-indigo-500/25 text-center">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
              {mode === "cgpa-to-percent"
                ? "Equivalent Percentage"
                : "Equivalent CGPA"}
            </span>
            <p className="mt-1 text-4xl font-black text-indigo-600 dark:text-indigo-400 tracking-tight tabular-nums">
              {output}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-gray-50/80 dark:bg-zinc-900/60 border border-gray-200/70 dark:border-zinc-800 text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
          <Info className="h-4 w-4 text-indigo-500 shrink-0 mt-0.5" />
          <span>
            Formula used:{" "}
            <strong className="font-mono text-gray-900 dark:text-gray-100">
              {mode === "cgpa-to-percent"
                ? "Percentage = CGPA × 10"
                : "CGPA = Percentage ÷ 10"}
            </strong>{" "}
            — commonly accepted for Anna University applications. Always verify
            against your official conversion certificate if required by an
            employer or university.
          </span>
        </div>
      </div>

      {/* Quick Reference Table */}
      <div className="rounded-2xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] overflow-hidden shadow-sm">
        <div className="px-5 py-3.5 border-b border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-900/80">
          <h2 className="text-sm font-bold text-gray-900 dark:text-gray-50">
            Quick CGPA to Percentage Table
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-100 dark:border-zinc-800/80 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                <th className="py-2.5 pl-5 pr-3">CGPA</th>
                <th className="py-2.5 px-3">Percentage</th>
                <th className="py-2.5 pl-3 pr-5 text-right">Classification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-zinc-800/80 text-sm">
              {QUICK_TABLE.map((row) => (
                <tr
                  key={row.cgpa}
                  className="hover:bg-gray-50/70 dark:hover:bg-white/[0.02] transition-colors"
                >
                  <td className="py-2.5 pl-5 pr-3 font-mono font-semibold text-gray-900 dark:text-gray-100">
                    {row.cgpa}
                  </td>
                  <td className="py-2.5 px-3 font-mono font-bold text-indigo-600 dark:text-indigo-400">
                    {row.percent}
                  </td>
                  <td className="py-2.5 pl-3 pr-5 text-right text-xs text-gray-600 dark:text-gray-400">
                    {row.tier}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
