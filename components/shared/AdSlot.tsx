'use client'

import React, { useEffect, useRef } from "react"

declare global {
  interface Window {
    adsbygoogle?: unknown[]
  }
}

export type AdVariant = "banner" | "rectangle" | "in-article"

interface AdSlotProps {
  /** AdSense ad unit slot ID (e.g. "1234567890"). */
  slot?: string
  /** Layout preset that reserves space to prevent layout shift (CLS). */
  variant?: AdVariant
  /** Optional wrapper class name for outer spacing. */
  className?: string
}

const VARIANT_CLASSES: Record<AdVariant, string> = {
  banner: "min-h-[90px] sm:min-h-[100px] w-full",
  rectangle: "min-h-[250px] w-full",
  "in-article": "min-h-[120px] w-full",
}

/**
 * Reusable, zero-CLS Google AdSense slot.
 * Renders nothing unless NEXT_PUBLIC_ENABLE_ADS="true" and
 * NEXT_PUBLIC_ADSENSE_CLIENT is configured (plus a slot ID).
 */
export function AdSlot({ slot, variant = "banner", className = "" }: AdSlotProps) {
  const pushedRef = useRef(false)

  const adsEnabled = process.env.NEXT_PUBLIC_ENABLE_ADS === "true"
  const clientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT

  useEffect(() => {
    if (!adsEnabled || !clientId || !slot || pushedRef.current) return
    try {
      ;(window.adsbygoogle = window.adsbygoogle || []).push({})
      pushedRef.current = true
    } catch (error) {
      console.warn("AdSense initialization skipped:", error)
    }
  }, [adsEnabled, clientId, slot])

  if (!adsEnabled || !clientId || !slot) {
    return null
  }

  return (
    <div
      aria-label="Advertisement"
      className={`rounded-2xl border border-gray-200/80 dark:border-zinc-800 bg-gray-50/70 dark:bg-[#141416] p-3 flex flex-col items-center justify-center overflow-hidden ${className}`}
    >
      <span className="text-[10px] font-semibold uppercase tracking-widest text-gray-400 dark:text-gray-500 mb-2 select-none">
        Advertisement
      </span>
      <div className={VARIANT_CLASSES[variant]}>
        <ins
          className="adsbygoogle"
          style={{ display: "block" }}
          data-ad-client={clientId}
          data-ad-slot={slot}
          data-ad-format={variant === "in-article" ? "fluid" : "auto"}
          data-ad-layout={variant === "in-article" ? "in-article" : undefined}
          data-full-width-responsive="true"
        />
      </div>
    </div>
  )
}
