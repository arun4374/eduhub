'use client'

import React, { useEffect, useRef, useState } from "react"
import { Volume2, VolumeX, X } from "lucide-react"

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
  const [muted, setMuted] = useState(true)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open, onClose])

  if (!open) return null

  const toggleSound = () => {
    const el = videoRef.current
    if (!el) return
    const nextMuted = !muted
    el.muted = nextMuted
    setMuted(nextMuted)
    if (!nextMuted) {
      el.play().catch(() => {})
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
      className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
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

        <div className="relative bg-black aspect-video">
          <video
            ref={videoRef}
            src={DEFAULT_VIDEO_SRC}
            autoPlay
            loop
            muted={muted}
            playsInline
            controls
            className="w-full h-full object-contain"
          />
          <button
            type="button"
            onClick={toggleSound}
            className="absolute top-2.5 right-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/70 hover:bg-black/90 text-white text-[11px] font-semibold backdrop-blur-sm cursor-pointer"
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
      </div>
    </div>
  )
}
