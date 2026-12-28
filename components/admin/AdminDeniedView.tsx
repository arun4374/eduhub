'use client'

import React, { useRef, useState } from "react"
import Link from "next/link"
import { ShieldAlert, ArrowLeft, Volume2, VolumeX } from "lucide-react"

const DEFAULT_VIDEO_SRC =
  process.env.NEXT_PUBLIC_ADMIN_DENIED_VIDEO_URL?.trim() ||
  "/video/Don't%20try%20to%20fool%20me.mp4"

export function AdminDeniedView({ email }: { email: string }) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const [muted, setMuted] = useState(true)
  const [videoFailed, setVideoFailed] = useState(false)

  const toggleSound = () => {
    const el = videoRef.current
    if (!el) return
    const nextMuted = !muted
    el.muted = nextMuted
    setMuted(nextMuted)
    if (!nextMuted) {
      el.play().catch(() => {
        // ignore playback errors
      })
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-[#0B0B0D] px-4 sm:px-6 py-10 flex items-center justify-center">
      <div className="max-w-lg w-full p-6 sm:p-8 rounded-3xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#141417] text-center space-y-5 shadow-xl shadow-gray-900/5 dark:shadow-black/40">
        <div className="mx-auto h-12 w-12 rounded-2xl bg-red-50 dark:bg-red-500/15 text-red-600 dark:text-red-400 flex items-center justify-center">
          <ShieldAlert className="h-6 w-6" />
        </div>

        <div className="space-y-1.5">
          <h1 className="text-xl font-bold text-gray-900 dark:text-gray-50">
            Admin Access Required
          </h1>
          <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
            Your signed-in account (<span className="font-mono">{email}</span>) does not have admin permissions.
          </p>
        </div>

        {/* Meme Video */}
        {!videoFailed && (
          <div className="relative overflow-hidden rounded-2xl border border-gray-200 dark:border-zinc-800 bg-black aspect-video">
            <video
              ref={videoRef}
              src={DEFAULT_VIDEO_SRC}
              autoPlay
              loop
              muted={muted}
              playsInline
              controls
              onError={() => setVideoFailed(true)}
              className="w-full h-full object-contain"
            />
            <button
              type="button"
              onClick={toggleSound}
              className="absolute top-2.5 right-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/70 hover:bg-black/90 text-white text-[11px] font-semibold backdrop-blur-sm cursor-pointer transition-colors"
            >
              {muted ? (
                <>
                  <VolumeX className="h-3.5 w-3.5" />
                  <span>Tap for Sound</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>Sound On</span>
                </>
              )}
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <a
            href="https://www.myarivon.in"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Open Main Site
          </a>
          <Link
            href="/login?next=/admin"
            className="inline-flex items-center px-4 py-2.5 rounded-xl border border-gray-200 dark:border-zinc-700 text-xs font-semibold text-gray-700 dark:text-gray-200 hover:border-indigo-400 transition-colors"
          >
            Switch Account
          </Link>
        </div>
      </div>
    </main>
  )
}
