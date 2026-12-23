'use client'

import React, { useState, useEffect, useRef, useCallback } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Radio, X, ArrowRight } from "lucide-react"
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
  const [isPaused, setIsPaused] = useState(false)
  const initializedRef = useRef(false)
  const dismissTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const dismissToast = useCallback(() => {
    if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current)
    setToastUpdate(null)
  }, [])

  const startDismissTimer = useCallback(() => {
    if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current)
    dismissTimerRef.current = setTimeout(() => {
      setToastUpdate(null)
    }, AUTO_DISMISS_MS)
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
          startDismissTimer()
        }
      }
    } catch {
      // Silently ignore background poll failures
    }
  }, [pathname, startDismissTimer])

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
      className="pointer-events-none fixed top-20 left-1/2 -translate-x-1/2 z-[60] w-[calc(100vw-2rem)] max-w-lg"
    >
      <AnimatePresence>
        {toastUpdate && (
          <motion.div
            key={toastUpdate._id}
            initial={{ opacity: 0, y: -14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.97 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            onMouseEnter={() => {
              setIsPaused(true)
              if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current)
            }}
            onMouseLeave={() => {
              setIsPaused(false)
              startDismissTimer()
            }}
            className="pointer-events-auto relative overflow-hidden rounded-2xl border border-gray-200/90 dark:border-zinc-700/80 bg-white/95 dark:bg-[#161618]/95 backdrop-blur-2xl shadow-2xl shadow-gray-900/15 dark:shadow-black/60 p-3.5 sm:p-4"
          >
            <div className="flex items-start gap-3">
              {/* Live Pulse Icon */}
              <div className="relative h-9 w-9 rounded-xl bg-rose-500/10 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0 mt-0.5">
                <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-rose-500 opacity-75 animate-ping" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-rose-500" />
                </span>
                <Radio className="h-4 w-4" />
              </div>

              {/* Message */}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-300 border border-rose-200/70 dark:border-rose-500/30">
                    Live · {toastUpdate.type}
                  </span>
                </div>
                <p className="mt-1 text-sm font-bold text-gray-900 dark:text-gray-50 line-clamp-1">
                  {toastUpdate.title}
                </p>
                <p className="mt-0.5 text-xs text-gray-600 dark:text-gray-400 line-clamp-2 leading-snug">
                  {toastUpdate.description || toastUpdate.message || toastUpdate.content}
                </p>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-1.5 shrink-0">
                <Link
                  href="/updates"
                  onClick={dismissToast}
                  className="inline-flex items-center gap-1 h-8 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors"
                >
                  <span>View</span>
                  <ArrowRight className="h-3 w-3" />
                </Link>
                <button
                  type="button"
                  onClick={dismissToast}
                  aria-label="Dismiss notification"
                  className="h-8 w-8 rounded-xl flex items-center justify-center text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Auto-dismiss countdown progress bar */}
            {!isPaused && (
              <motion.div
                initial={{ scaleX: 1 }}
                animate={{ scaleX: 0 }}
                transition={{ duration: AUTO_DISMISS_MS / 1000, ease: "linear" }}
                style={{ transformOrigin: "left" }}
                className="absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-rose-500 via-indigo-500 to-violet-500"
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
