'use client'

import React, { useEffect, useRef, useState } from "react"
import { Volume2, X } from "lucide-react"

const DEFAULT_VIDEO_SRC =
  process.env.NEXT_PUBLIC_ADMIN_DENIED_VIDEO_URL?.trim() ||
  "/video/Don't%20try%20to%20fool%20me.mp4"

export function MemeVideoModal({
  open,
  onClose,
  title = "Caught you!",
}: {
  open: boolean
  onClose: () => void
  title?: string
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const [needsTap, setNeedsTap] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open, onClose])

  useEffect(() => {
    if (!open) return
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
  }, [open])

  if (!open) return null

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
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
      className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-w-lg w-full rounded-2xl border border-zinc-800 bg-[#141417] overflow-hidden shadow-2xl"
      >
        <div className="px-4 py-3 flex items-center justify-between border-b border-zinc-800 text-white">
          <p className="text-sm font-bold">{title}</p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close video"
            className="p-1 rounded-lg text-gray-400 hover:text-white hover:bg-zinc-800 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="relative bg-black aspect-video select-none">
          <video
            ref={videoRef}
            src={DEFAULT_VIDEO_SRC}
            autoPlay
            loop
            playsInline
            disablePictureInPicture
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
      </div>
    </div>
  )
}
