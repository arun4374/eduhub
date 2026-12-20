'use client'

import React, { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  Search,
  X,
  ArrowUpRight,
  FileText,
  BookOpen,
  Calculator,
  Wrench,
  CalendarCheck,
  Newspaper,
} from "lucide-react"
import { motion, AnimatePresence } from "motion/react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

const quickSubjectCodes = ["CS3401", "EC3452", "MA3303", "DBMS"]

const rotatingWords = [
  "Anna University",
  "Engineering",
  "Examinations",
  "Career",
  "Academic Success",
  "Education",
]

const fadeUp = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
}

export function HeroSection() {
  const router = useRouter()
  const [query, setQuery] = useState("")
  const [wordIndex, setWordIndex] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setWordIndex((prev) => (prev + 1) % rotatingWords.length)
    }, 2800)
    return () => clearInterval(interval)
  }, [])

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim()) {
      router.push(`/question-papers?search=${encodeURIComponent(query.trim())}`)
    }
  }

  const handleCodeClick = (e: React.MouseEvent, code: string) => {
    e.preventDefault()
    e.stopPropagation()
    router.push(`/question-papers?search=${encodeURIComponent(code)}`)
  }

  return (
    <section
      id="hero-section"
      className="relative w-full pt-14 pb-16 md:pt-20 md:pb-24 bg-white dark:bg-[#0F0F0F] transition-colors duration-200 overflow-hidden"
    >
      {/* Subtle masked grid background */}
      <div className="pointer-events-none absolute inset-0 z-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_75%_60%_at_50%_0%,#000_65%,transparent_100%)]" />

      {/* Top radial indigo glow */}
      <div className="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 h-[28rem] w-[52rem] rounded-full bg-gradient-to-tr from-indigo-500/15 via-violet-500/10 to-sky-500/10 dark:from-indigo-500/20 dark:via-violet-500/15 dark:to-sky-500/10 blur-3xl" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Centered Header & Search */}
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto">
          <motion.h1
            {...fadeUp}
            transition={{ duration: 0.45 }}
            className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-[1.15] text-gray-900 dark:text-gray-50 select-text"
          >
            Everything you need for
            <br />
            <span className="relative inline-flex justify-center overflow-hidden min-h-[1.25em] pb-1 align-bottom">
              <AnimatePresence mode="wait">
                <motion.span
                  key={rotatingWords[wordIndex]}
                  initial={{ opacity: 0, y: 24, filter: "blur(4px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -24, filter: "blur(4px)" }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="inline-block whitespace-nowrap bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-500 dark:from-indigo-400 dark:via-violet-400 dark:to-sky-400 bg-clip-text text-transparent"
                >
                  {rotatingWords[wordIndex]}
                </motion.span>
              </AnimatePresence>
            </span>
          </motion.h1>

          <motion.p
            {...fadeUp}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="mt-5 text-base sm:text-lg text-gray-600 dark:text-gray-400 max-w-2xl leading-relaxed select-text"
          >
            Search question papers, lecture notes, syllabus checklists, and
            academic calculators — built to keep every semester organized in one
            clean hub.
          </motion.p>

          {/* Elevated Search Bar */}
          <motion.form
            {...fadeUp}
            transition={{ duration: 0.45, delay: 0.14 }}
            onSubmit={handleSearchSubmit}
            className="mt-8 w-full max-w-2xl flex items-center gap-2 rounded-2xl border border-gray-200 dark:border-zinc-800 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md p-1.5 pl-4 shadow-lg shadow-indigo-500/5 focus-within:border-indigo-500 dark:focus-within:border-indigo-400 focus-within:ring-4 focus-within:ring-indigo-500/10 transition-all"
          >
            <Search className="h-5 w-5 text-gray-400 dark:text-gray-500 shrink-0" />
            <Input
              id="hero-search-input"
              type="text"
              placeholder="Search subject name or code (e.g. CS3401, DBMS)..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="border-none bg-transparent h-12 w-full ring-0 focus-visible:ring-0 px-2 shadow-none text-base text-gray-900 dark:text-gray-50 placeholder:text-gray-400 dark:placeholder:text-gray-500"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
            <Button
              id="hero-search-btn"
              type="submit"
              className="h-11 px-6 rounded-xl font-semibold shrink-0 cursor-pointer text-sm sm:text-base bg-indigo-600 hover:bg-indigo-700 text-white dark:bg-indigo-500 dark:hover:bg-indigo-600"
            >
              Search
            </Button>
          </motion.form>
        </div>

        {/* Centered Bento Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.22 }}
          className="mt-12 md:mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {/* Featured Card: Question Papers */}
          <Link
            href="/question-papers"
            id="bento-question-papers"
            className="group relative sm:col-span-2 flex flex-col justify-between p-6 rounded-3xl border border-indigo-200/80 dark:border-indigo-500/25 bg-gradient-to-br from-indigo-50 via-white to-violet-50/70 dark:from-indigo-950/40 dark:via-[#16161B] dark:to-violet-950/25 hover:border-indigo-400 dark:hover:border-indigo-400/60 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-indigo-500/10 transition-all duration-300 overflow-hidden"
          >
            <div className="pointer-events-none absolute -right-10 -bottom-10 h-40 w-40 rounded-full bg-indigo-500/10 dark:bg-indigo-500/15 blur-2xl group-hover:scale-125 transition-transform duration-500" />
            <div className="relative z-10 flex items-start justify-between gap-4">
              <div className="p-3 rounded-2xl bg-indigo-600 text-white shadow-md shadow-indigo-500/25">
                <FileText className="h-6 w-6" />
              </div>
              <ArrowUpRight className="h-5 w-5 text-indigo-600/70 dark:text-indigo-400/70 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </div>

            <div className="relative z-10 mt-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-gray-50">
                Question Papers
              </h2>
              <p className="mt-1.5 text-sm text-gray-600 dark:text-gray-400 max-w-md">
                Browse previous semester exam papers with instant filtering by
                subject code, department, and year.
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                {quickSubjectCodes.map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={(e) => handleCodeClick(e, code)}
                    className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-white/85 dark:bg-zinc-900/80 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-500/30 hover:bg-indigo-600 hover:text-white hover:border-indigo-600 dark:hover:bg-indigo-500 dark:hover:text-white transition-colors cursor-pointer"
                  >
                    {code}
                  </button>
                ))}
              </div>
            </div>
          </Link>

          {/* Card: Departments */}
          <Link
            href="/department"
            id="bento-departments"
            className="group flex flex-col justify-between p-6 rounded-3xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] hover:border-indigo-300 dark:hover:border-indigo-500/50 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-gray-900/5 dark:hover:shadow-black/30 transition-all duration-300"
          >
            <div className="flex items-start justify-between">
              <div className="p-3 rounded-2xl bg-sky-50 dark:bg-sky-950/50 text-sky-600 dark:text-sky-400">
                <BookOpen className="h-6 w-6" />
              </div>
              <ArrowUpRight className="h-5 w-5 text-gray-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
            </div>
            <div className="mt-6">
              <h2 className="text-lg font-bold text-gray-900 dark:text-gray-50">
                Departments
              </h2>
              <p className="mt-1.5 text-sm text-gray-600 dark:text-gray-400">
                Curated notes and semester-wise subjects across every branch.
              </p>
            </div>
          </Link>

          {/* Card: CGPA Calculator */}
          <Link
            href="/tools/cgpa-calculator"
            id="bento-cgpa-calc"
            className="group flex flex-col justify-between p-6 rounded-3xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] hover:border-indigo-300 dark:hover:border-indigo-500/50 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-gray-900/5 dark:hover:shadow-black/30 transition-all duration-300"
          >
            <div className="flex items-start justify-between">
              <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400">
                <Calculator className="h-6 w-6" />
              </div>
              <ArrowUpRight className="h-5 w-5 text-gray-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
            </div>
            <div className="mt-6">
              <h2 className="text-lg font-bold text-gray-900 dark:text-gray-50">
                CGPA Calc
              </h2>
              <p className="mt-1.5 text-sm text-gray-600 dark:text-gray-400">
                Fast, accurate Regulation 2021 GPA and CGPA calculation.
              </p>
            </div>
          </Link>

          {/* Card: GPA Calculator */}
          <Link
            href="/tools/gpa-calculator"
            id="bento-gpa-calc"
            className="group flex flex-col justify-between p-6 rounded-3xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] hover:border-indigo-300 dark:hover:border-indigo-500/50 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-gray-900/5 dark:hover:shadow-black/30 transition-all duration-300"
          >
            <div className="flex items-start justify-between">
              <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400">
                <Wrench className="h-6 w-6" />
              </div>
              <ArrowUpRight className="h-5 w-5 text-gray-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
            </div>
            <div className="mt-6">
              <h2 className="text-lg font-bold text-gray-900 dark:text-gray-50">
                GPA Calc
              </h2>
              <p className="mt-1.5 text-sm text-gray-600 dark:text-gray-400">
                Compute your single-semester GPA with subject credits and grades.
              </p>
            </div>
          </Link>

          {/* Card: Attendance Tracker */}
          <Link
            href="/tools/attendance"
            id="bento-attendance"
            className="group flex flex-col justify-between p-6 rounded-3xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] hover:border-indigo-300 dark:hover:border-indigo-500/50 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-gray-900/5 dark:hover:shadow-black/30 transition-all duration-300"
          >
            <div className="flex items-start justify-between">
              <div className="p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400">
                <CalendarCheck className="h-6 w-6" />
              </div>
              <ArrowUpRight className="h-5 w-5 text-gray-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
            </div>
            <div className="mt-6">
              <h2 className="text-lg font-bold text-gray-900 dark:text-gray-50">
                Attendance
              </h2>
              <p className="mt-1.5 text-sm text-gray-600 dark:text-gray-400">
                Check your percentage and plan classes to stay above 75%.
              </p>
            </div>
          </Link>

          {/* Wide Card: Articles & Circulars */}
          <Link
            href="/articles"
            id="bento-articles"
            className="group sm:col-span-2 flex flex-col justify-between p-6 rounded-3xl border border-gray-200 dark:border-zinc-800 bg-gray-50/80 dark:bg-[#161618] hover:border-indigo-300 dark:hover:border-indigo-500/50 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-gray-900/5 dark:hover:shadow-black/30 transition-all duration-300"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="p-3 rounded-2xl bg-violet-50 dark:bg-violet-950/50 text-violet-600 dark:text-violet-400">
                <Newspaper className="h-6 w-6" />
              </div>
              <ArrowUpRight className="h-5 w-5 text-gray-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
            </div>

            <div className="mt-6">
              <h2 className="text-lg font-bold text-gray-900 dark:text-gray-50">
                Articles &amp; Circulars
              </h2>
              <p className="mt-1.5 text-sm text-gray-600 dark:text-gray-400 max-w-md">
                Stay updated with exam guides, study strategies, and official Anna
                University announcements.
              </p>
            </div>
          </Link>
        </motion.div>
      </div>
    </section>
  )
}
