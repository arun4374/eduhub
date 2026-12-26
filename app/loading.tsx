import React from "react"

export default function Loading() {
  return (
    <div className="min-h-[65vh] flex flex-col bg-white dark:bg-[#0F0F0F]">
      {/* Instant top progress bar */}
      <div className="fixed top-0 inset-x-0 z-[70] h-0.5 bg-transparent overflow-hidden pointer-events-none">
        <div className="h-full w-1/3 bg-gradient-to-r from-indigo-500 via-violet-500 to-sky-500 animate-pulse" />
      </div>

      {/* Subtle centered skeleton */}
      <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 pt-32 pb-16 space-y-6 animate-pulse">
        <div className="h-4 w-28 rounded-full bg-gray-200 dark:bg-zinc-800" />
        <div className="h-9 w-2/3 max-w-md rounded-2xl bg-gray-200 dark:bg-zinc-800" />
        <div className="h-4 w-full max-w-xl rounded-full bg-gray-100 dark:bg-zinc-800/70" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-4">
          <div className="h-28 rounded-2xl bg-gray-100 dark:bg-zinc-900 border border-gray-200/60 dark:border-zinc-800" />
          <div className="h-28 rounded-2xl bg-gray-100 dark:bg-zinc-900 border border-gray-200/60 dark:border-zinc-800" />
          <div className="h-28 rounded-2xl bg-gray-100 dark:bg-zinc-900 border border-gray-200/60 dark:border-zinc-800" />
        </div>
      </div>
    </div>
  )
}
