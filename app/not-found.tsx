"use client"

import React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { motion } from "motion/react"
import {
  ArrowLeft,
  Home,
  FileText,
  GraduationCap,
  Calculator,
  AlertCircle,
} from "lucide-react"
import { Button } from "@/components/ui/button"

const quickLinks = [
  { label: "Question Papers", href: "/question-papers", icon: FileText },
  { label: "Departments", href: "/department", icon: GraduationCap },
  { label: "Student Tools", href: "/tools", icon: Calculator },
  { label: "Report Broken Link", href: "/report", icon: AlertCircle },
]

export default function NotFound() {
  const router = useRouter()

  return (
    <main className="relative min-h-[78vh] flex items-center justify-center px-4 sm:px-6 py-16 bg-white dark:bg-[#0F0F0F] transition-colors duration-200 overflow-hidden">
      {/* Subtle masked grid background */}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,#000_60%,transparent_100%)]" />

      {/* Center ambient glow */}
      <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-80 w-[34rem] rounded-full bg-gradient-to-tr from-indigo-500/15 via-violet-500/10 to-sky-500/10 dark:from-indigo-500/20 dark:via-violet-500/15 dark:to-sky-500/10 blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 max-w-xl w-full text-center space-y-6"
      >
        {/* Eyebrow + Big 404 */}
        <div className="space-y-3">
          <div className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-500/30">
            Error 404
          </div>
          <p
            aria-hidden="true"
            className="text-7xl sm:text-8xl font-black tracking-tighter leading-none bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-500 dark:from-indigo-400 dark:via-violet-400 dark:to-sky-400 bg-clip-text text-transparent select-none"
          >
            404
          </p>
        </div>

        {/* Message */}
        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-gray-50 tracking-tight">
            Page not found
          </h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 max-w-md mx-auto leading-relaxed">
            The page you&apos;re looking for may have moved, been removed, or
            doesn&apos;t exist.
          </p>
        </div>

        {/* Primary Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
            className="w-full sm:w-auto h-11 px-5 rounded-xl border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] text-gray-800 dark:text-gray-200 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Go Back
          </Button>
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center h-11 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer"
          >
            <Home className="w-4 h-4 mr-2" />
            Return Home
          </Link>
        </div>

        {/* Helpful Quick Links */}
        <div className="pt-6 border-t border-gray-200/80 dark:border-zinc-800/80">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-3">
            Jump to a popular page
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {quickLinks.map((item) => {
              const Icon = item.icon
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium bg-gray-50 dark:bg-[#161618] border border-gray-200 dark:border-zinc-800 text-gray-700 dark:text-gray-300 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                </Link>
              )
            })}
          </div>
        </div>
      </motion.div>
    </main>
  )
}
