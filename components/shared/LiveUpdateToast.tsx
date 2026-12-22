'use client'

import React, { useState, useEffect, useRef, useCallback } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { BellRing, X, ArrowUpRight } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import type { LiveUpdateItem } from "@/components/updates/LiveUpdatesFeed"

const STORAGE_KEY = "arivon_last_seen_update_id"
const POLL_INTERVAL_MS = 10000
const AUTO_DISMISS_MS = 9000

/**
 * Plays a gentle two-tone chime via the browser Web Audio API (zero external MP3 needed).
 * Gracefully no-ops if browser autoplay policy hasn't been unlocked yet.
 */
function playNotificationChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext
    if (!AudioCtx) return

    const ctx = new AudioCtx()
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {})
    }

    const now = ctx.currentTime
    const notes = [880, 1174.66] // A5 -> D6 soft bell chime

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()

      osc.type = "sine"
      osc.frequency.setValueAtTime(freq, now + idx * 0.11)

      gain.gain.setValueAtTime(0.0001, now + idx * 0.11)
      gain.gain.exponentialRampToValueAtTime(0.12, now + idx * 0.11 + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.11 + 0.35)

      osc.connect(gain)
      gain.connect(ctx.destination)

      osc.start(now + idx * 0.11)
      osc.stop(now + idx * 0.11 + 0.36)
    })

    setTimeout(() => {
      ctx.close().catch(() => {})
    }, 1000)
  } catch {
    // Ignore audio errors if blocked by browser policy
  }
}

export function LiveUpdateToast() {
  const pathname = usePathname()
  const [toastUpdate, setToastUpdate] = useState<LiveUpdateItem | null>(null)
  const initializedRef = useRef(false)
  const dismissTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const dismissToast = useCallback(() => {
    if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current)
    setToastUpdate(null)
  }, [])

  const checkForNewUpdate = useCallback(async () => {
    if (typeof document !== "undefined" && document.visibilityState !== "visible") {
      return
    }

    try {
      const res = await fetch("/api/updates?limit=1", { cache: "no-store" })
      if (!res.ok) return
      const json = await res.json()
      const latest: LiveUpdateItem | undefined = json?.data?.[0]
      if (!latest?._id) return

      const storedId = sessionStorage.getItem(STORAGE_KEY)

      // First check in this session: record baseline ID without popping an old toast
      if (!initializedRef.current) {
        initializedRef.current = true
        if (!storedId) {
          sessionStorage.setItem(STORAGE_KEY, latest._id)
          return
        }
      }

      if (storedId !== latest._id) {
        sessionStorage.setItem(STORAGE_KEY, latest._id)

        // Don't show popup if user is already reading /updates
        if (pathname !== "/updates") {
          setToastUpdate(latest)
          playNotificationChime()

          if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current)
          dismissTimerRef.current = setTimeout(() => {
            setToastUpdate(null)
          }, AUTO_DISMISS_MS)
        }
      }
    } catch {
      // Silently ignore background poll failures
    }
  }, [pathname])

  useEffect(() => {
    checkForNewUpdate()
    const interval = setInterval(checkForNewUpdate, POLL_INTERVAL_MS)
    return () => {
      clearInterval(interval)
      if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current)
    }
  }, [checkForNewUpdate])

  // Auto-hide if user navigates to /updates
  useEffect(() => {
    if (pathname === "/updates") {
      dismissToast()
    }
  }, [pathname, dismissToast])

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed top-20 right-4 sm:right-6 z-50 w-[calc(100vw-2rem)] max-w-sm"
    >
      <AnimatePresence>
        {toastUpdate && (
          <motion.div
            key={toastUpdate._id}
            initial={{ opacity: 0, y: -16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.96 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto relative overflow-hidden rounded-2xl border border-white/60 dark:border-white/10 bg-white/70 dark:bg-[#161618]/70 backdrop-blur-2xl shadow-2xl shadow-gray-900/15 dark:shadow-black/50 ring-1 ring-indigo-500/20 p-4"
          >
            {/* Subtle top accent bar */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-rose-500 via-indigo-500 to-violet-500" />

            <div className="flex items-start gap-3">
              {/* Pulsing Bell Icon */}
              <div className="relative p-2 rounded-xl bg-rose-500/15 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5">
                <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-rose-500 opacity-75 animate-ping" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-rose-500" />
                </span>
                <BellRing className="h-4 w-4" />
              </div>

              {/* Content */}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                    New {toastUpdate.type} update
                  </span>
                </div>
                <p className="mt-0.5 text-sm font-bold text-gray-900 dark:text-gray-50 line-clamp-1">
                  {toastUpdate.title}
                </p>
                <p className="mt-0.5 text-xs text-gray-600 dark:text-gray-400 line-clamp-2 leading-snug">
                  {toastUpdate.description || toastUpdate.message || toastUpdate.content}
                </p>

                <Link
                  href="/updates"
                  onClick={dismissToast}
                  className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors"
                >
                  <span>View live updates</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {/* Dismiss Button */}
              <button
                type="button"
                onClick={dismissToast}
                aria-label="Dismiss notification"
                className="p-1 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100/70 dark:hover:bg-zinc-800/70 transition-colors cursor-pointer shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
