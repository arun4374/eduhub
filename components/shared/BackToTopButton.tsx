'use client'

import React, { useState, useEffect } from "react"
import { ArrowUp } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

const RING_RADIUS = 20
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS

export function BackToTopButton() {
  const [isVisible, setIsVisible] = useState(false)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight
      const pct = docHeight > 0 ? Math.min(scrollTop / docHeight, 1) : 0

      setIsVisible(scrollTop > 300)
      setProgress(pct)
    }

    handleScroll()
    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    })
  }

  const dashOffset = RING_CIRCUMFERENCE * (1 - progress)

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.button
          id="back-to-top-btn"
          type="button"
          onClick={scrollToTop}
          aria-label="Scroll to top"
          initial={{ opacity: 0, scale: 0.85, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.85, y: 12 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="group fixed bottom-6 right-6 z-50 h-12 w-12 rounded-full flex items-center justify-center bg-white/85 dark:bg-[#161618]/85 backdrop-blur-xl text-gray-800 dark:text-gray-100 hover:text-indigo-600 dark:hover:text-indigo-400 border border-gray-200/80 dark:border-zinc-800 shadow-lg shadow-gray-900/10 dark:shadow-black/40 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          {/* Circular scroll progress ring */}
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
            viewBox="0 0 48 48"
            aria-hidden="true"
          >
            <circle
              cx="24"
              cy="24"
              r={RING_RADIUS}
              fill="none"
              strokeWidth="2.25"
              className="stroke-gray-200/70 dark:stroke-zinc-800"
            />
            <circle
              cx="24"
              cy="24"
              r={RING_RADIUS}
              fill="none"
              strokeWidth="2.25"
              strokeLinecap="round"
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={dashOffset}
              className="stroke-indigo-600 dark:stroke-indigo-400 transition-[stroke-dashoffset] duration-100 ease-out"
            />
          </svg>

          <ArrowUp className="relative z-10 h-4.5 w-4.5 transition-transform duration-200 group-hover:-translate-y-0.5" />
        </motion.button>
      )}
    </AnimatePresence>
  )
}
