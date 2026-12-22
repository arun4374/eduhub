'use client'

import React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Radio } from "lucide-react"

export function LiveUpdatesFloatingButton() {
  const pathname = usePathname()

  // Hide the floating button while already viewing the live updates page
  if (pathname === "/updates") {
    return null
  }

  return (
    <Link
      id="floating-live-updates-btn"
      href="/updates"
      aria-label="Anna University Live Exam News & Updates"
      title="Live Exam News & Updates"
      className="group fixed bottom-6 left-6 z-50 inline-flex items-center gap-2.5 h-12 px-4 rounded-full bg-white/85 dark:bg-[#161618]/85 backdrop-blur-xl text-gray-900 dark:text-gray-100 hover:text-indigo-600 dark:hover:text-indigo-400 border border-gray-200/80 dark:border-zinc-800 hover:border-indigo-400/70 dark:hover:border-indigo-500/50 shadow-lg shadow-gray-900/10 dark:shadow-black/40 transition-all duration-200 hover:-translate-y-0.5"
    >
      {/* Live Pulse Indicator */}
      <span className="relative flex h-2.5 w-2.5 shrink-0">
        <span className="absolute inline-flex h-full w-full rounded-full bg-rose-500 opacity-75 animate-ping" />
        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-rose-500" />
      </span>

      <Radio className="h-4 w-4 text-rose-500 shrink-0 transition-transform duration-200 group-hover:scale-110" />

      <span className="hidden sm:inline text-xs font-bold tracking-wide">
        Live News
      </span>
    </Link>
  )
}
