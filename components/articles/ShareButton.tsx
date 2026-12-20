'use client'

import { useState, useEffect, useRef } from "react"
import {
  Share2,
  Check,
  Copy,
  Mail,
  MessageCircle,
  Send,
  ExternalLink,
} from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

interface ShareButtonProps {
  title: string
  slug: string
}

export function ShareButton({ title, slug }: ShareButtonProps) {
  const [open, setOpen] = useState(false)
  const [isCopied, setIsCopied] = useState(false)
  const [canNativeShare, setCanNativeShare] = useState(false)
  const [siteUrl, setSiteUrl] = useState(
    process.env.NEXT_PUBLIC_SITE_URL || "https://myarivon.in"
  )

  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setSiteUrl(window.location.origin)
    setCanNativeShare(typeof navigator !== "undefined" && !!navigator.share)
  }, [])

  // Close menu on outside click or Escape
  useEffect(() => {
    if (!open) return

    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false)
      }
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false)
    }

    document.addEventListener("mousedown", handleClickOutside)
    window.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [open])

  const url = `${siteUrl}/articles/${slug}`
  const shareText = `Check out this article on Arivon: ${title}`
  const encodedUrl = encodeURIComponent(url)
  const encodedText = encodeURIComponent(shareText)
  const encodedTitle = encodeURIComponent(title)

  const shareOptions = [
    {
      label: "WhatsApp",
      href: `https://wa.me/?text=${encodeURIComponent(`${shareText}\n${url}`)}`,
      icon: MessageCircle,
      iconClass: "text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/15",
    },
    {
      label: "Gmail",
      href: `https://mail.google.com/mail/?view=cm&fs=1&su=${encodedTitle}&body=${encodeURIComponent(`${shareText}\n\n${url}`)}`,
      icon: Mail,
      iconClass: "text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/15",
    },
    {
      label: "Telegram",
      href: `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`,
      icon: Send,
      iconClass: "text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-500/15",
    },
    {
      label: "X (Twitter)",
      href: `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`,
      icon: ExternalLink,
      iconClass: "text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-zinc-800",
    },
    {
      label: "LinkedIn",
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
      icon: ExternalLink,
      iconClass: "text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-500/15",
    },
  ]

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setIsCopied(true)
      setTimeout(() => {
        setIsCopied(false)
        setOpen(false)
      }, 1500)
    } catch (error) {
      console.error("Failed to copy link:", error)
    }
  }

  const handleNativeShare = async () => {
    if (!navigator.share) return
    try {
      await navigator.share({
        title,
        text: shareText,
        url,
      })
      setOpen(false)
    } catch (error) {
      if ((error as Error).name !== "AbortError") {
        console.error("Error sharing:", error)
      }
    }
  }

  return (
    <div ref={containerRef} className="relative inline-block">
      <button
        id="article-share-btn"
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Share this article"
        className={`inline-flex items-center gap-2 h-9 px-4 rounded-full border text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
          open
            ? "border-indigo-400 bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400"
            : "border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-gray-700 dark:text-gray-200 hover:border-indigo-300 dark:hover:border-indigo-500/50 hover:text-indigo-600 dark:hover:text-indigo-400"
        }`}
      >
        <Share2 className="h-3.5 w-3.5" />
        <span>Share</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.96 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="absolute right-0 top-full mt-2 w-56 rounded-2xl border border-gray-200/80 dark:border-zinc-800 bg-white/95 dark:bg-[#161618]/95 backdrop-blur-xl shadow-xl shadow-gray-900/10 dark:shadow-black/50 p-1.5 z-40"
          >
            {/* Copy Link */}
            <button
              type="button"
              role="menuitem"
              onClick={handleCopy}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-gray-800 dark:text-gray-200 hover:bg-gray-100/80 dark:hover:bg-zinc-800/80 transition-colors cursor-pointer"
            >
              <span
                className={`p-1.5 rounded-lg ${
                  isCopied
                    ? "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                    : "bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400"
                }`}
              >
                {isCopied ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </span>
              <span>{isCopied ? "Link copied!" : "Copy link"}</span>
            </button>

            <div className="my-1.5 border-t border-gray-100 dark:border-zinc-800" />

            {/* Social / Mail Options */}
            {shareOptions.map((option) => {
              const Icon = option.icon
              return (
                <a
                  key={option.label}
                  role="menuitem"
                  href={option.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100/80 dark:hover:bg-zinc-800/80 hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
                >
                  <span className={`p-1.5 rounded-lg ${option.iconClass}`}>
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <span>{option.label}</span>
                </a>
              )
            })}

            {/* Native Mobile Share (when supported) */}
            {canNativeShare && (
              <>
                <div className="my-1.5 border-t border-gray-100 dark:border-zinc-800" />
                <button
                  type="button"
                  role="menuitem"
                  onClick={handleNativeShare}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100/80 dark:hover:bg-zinc-800/80 transition-colors cursor-pointer"
                >
                  <span className="p-1.5 rounded-lg bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-gray-400">
                    <Share2 className="h-3.5 w-3.5" />
                  </span>
                  <span>More options…</span>
                </button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
