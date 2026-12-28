'use client'

import React, { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { ShieldAlert, ArrowLeft, Volume2 } from "lucide-react"

const DEFAULT_VIDEO_SRC =
  process.env.NEXT_PUBLIC_ADMIN_DENIED_VIDEO_URL?.trim() ||
  "/video/Don't%20try%20to%20fool%20me.mp4"

export function AdminDeniedView({ email }: { email: string }) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const [needsTap, setNeedsTap] = useState(false)
  const [videoFailed, setVideoFailed] = useState(false)

  useEffect(() => {
    const el = videoRef.current
    if (!el) return
    el.muted = false
    el.volume = 1
    el.play()
      .then(() => setNeedsTap(false))
      .catch(() => {
        el.muted = true
        setNeedsTap(true)
        el.play().catch(() => {})
      })
  }, [])

  const playFullVolume = () => {
    const el = videoRef.current
    if (!el) return
    el.muted = false
    el.volume = 1
    el.play()
      .then(() => setNeedsTap(false))
      .catch(() => {})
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

        {/* Meme Video (no controls, locked full volume) */}
        {!videoFailed && (
          <div className="relative overflow-hidden rounded-2xl border border-gray-200 dark:border-zinc-800 bg-black aspect-video select-none">
            <video
              ref={videoRef}
              src={DEFAULT_VIDEO_SRC}
              autoPlay
              loop
              playsInline
              disablePictureInPicture
              onError={() => setVideoFailed(true)}
              onContextMenu={(e) => e.preventDefault()}
              onVolumeChange={(e) => {
                const v = e.currentTarget
                if (!needsTap && (v.muted || v.volume < 1)) {
                  v.muted = false
                  v.volume = 1
                }
              }}
              className="w-full h-full object-contain pointer-events-none"
            />

            {needsTap && (
              <button
                type="button"
                onClick={playFullVolume}
                className="absolute inset-0 bg-black/45 flex items-center justify-center cursor-pointer"
              >
                <span className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold shadow-lg">
                  <Volume2 className="h-4 w-4" />
                  Tap for Full Sound
                </span>
              </button>
            )}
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
