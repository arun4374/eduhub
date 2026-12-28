"use client"

import React, { Suspense, useRef, useState, useEffect } from "react"
import dynamic from "next/dynamic"
import Link from "next/link"
import Image from "next/image"
import { usePathname, useSearchParams } from "next/navigation"
import { Users } from "lucide-react"

const MemeVideoModal = dynamic(
  () => import("@/components/shared/MemeVideoModal").then((m) => m.MemeVideoModal),
  { ssr: false }
)

function ReportIssueLink() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const currentPath = `${pathname}${searchParams.toString() ? `?${searchParams.toString()}` : ""}`
  const reportUrl = `/report?from=${encodeURIComponent(currentPath)}`

  return (
    <Link
      id="footer-link-report"
      href={reportUrl}
      className="text-sm text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
    >
      Report an Issue
    </Link>
  )
}

function VisitorCounter() {
  const [count, setCount] = useState(0)

  useEffect(() => {
    const fetchVisitorCount = async () => {
      try {
        const response = await fetch("/api/visitors")
        if (response.ok) {
          const data = await response.json()
          if (data.success) {
            setCount(data.count)
          }
        }
      } catch (error) {
        console.error("Failed to fetch visitor count:", error)
      }
    }

    fetchVisitorCount()
  }, [])

  if (count === 0) {
    return (
      <span className="h-3.5 w-16 rounded bg-gray-200 dark:bg-zinc-800 animate-pulse" />
    )
  }

  return (
    <span className="font-mono text-xs font-semibold tracking-wider text-gray-900 dark:text-gray-100">
      {count.toLocaleString("en-IN")}
    </span>
  )
}

const resourceLinks = [
  { id: "footer-link-updates", label: "Live Exam News", href: "/updates" },
  { id: "footer-link-results", label: "Results (COE1)", href: "/results" },
  { id: "footer-link-notes-qp", label: "Question Papers", href: "/question-papers" },
  { id: "footer-link-important-q", label: "Important Questions", href: "/important-questions" },
  { id: "footer-link-dept", label: "Departments", href: "/department" },
  { id: "footer-link-videos", label: "Study Videos", href: "/videos" },
  { id: "footer-link-articles", label: "Articles & Circulars", href: "/articles" },
  { id: "footer-link-contribute", label: "Contribute Material", href: "/contribute" },
  { id: "footer-link-sitemap", label: "Sitemap", href: "/sitemap" },
]

const toolLinks = [
  { id: "footer-link-cgpa", label: "CGPA Calculator", href: "/tools/cgpa-calculator" },
  { id: "footer-link-gpa", label: "GPA Calculator", href: "/tools/gpa-calculator" },
  { id: "footer-link-cgpa-percent", label: "CGPA to Percentage", href: "/cgpa-to-percentage" },
  { id: "footer-link-attendance", label: "Attendance Tracker", href: "/tools/attendance" },
  { id: "footer-link-tools", label: "All Tools", href: "/tools" },
]

export function Footer() {
  const [eggOpen, setEggOpen] = useState(false)
  const tapCountRef = useRef(0)
  const tapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const handleSecretTap = () => {
    tapCountRef.current += 1
    if (tapTimerRef.current) clearTimeout(tapTimerRef.current)
    if (tapCountRef.current >= 5) {
      tapCountRef.current = 0
      setEggOpen(true)
      return
    }
    tapTimerRef.current = setTimeout(() => {
      tapCountRef.current = 0
    }, 1500)
  }

  return (
    <footer
      id="main-footer"
      className="relative border-t border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#0F0F0F] transition-colors duration-200"
    >
      {/* Subtle top indigo gradient accent */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-indigo-500/40 to-transparent" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10">
        <div
          id="footer-sections-grid"
          className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12"
        >
          {/* Brand Block */}
          <div className="lg:col-span-5 flex flex-col items-start">
            <Link
              id="footer-logo-brand"
              href="/"
              className="flex items-center gap-2.5 group"
            >
              <div className="w-8 h-8 overflow-hidden rounded-lg">
                <Image
                  src="/app_icon.png"
                  alt="Arivon Logo"
                  width={32}
                  height={32}
                  className="scale-125 transition-transform duration-200 group-hover:scale-[1.32]"
                />
              </div>
              <span className="font-bold text-2xl tracking-tight text-gray-900 dark:text-gray-50">
                Ariv<span className="text-indigo-600 dark:text-indigo-400">on</span>
              </span>
            </Link>

            <p className="mt-4 text-sm text-gray-600 dark:text-gray-400 leading-relaxed max-w-sm">
              Your centralized study hub for Anna University engineering students
              — question papers, curated notes, syllabus checklists, and smart
              calculators.
            </p>

            <Link
              id="footer-link-google-play"
              href="/#mobile-app-section"
              aria-label="Go to the mobile app section"
              className="mt-6 inline-block rounded-lg transition-transform duration-200 hover:-translate-y-0.5 hover:opacity-90"
            >
              <Image
                src="/App/GetItOnGooglePlay.svg"
                alt="Get it on Google Play"
                width={148}
                height={44}
              />
            </Link>
          </div>

          {/* Link Columns */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8">
            {/* Resources */}
            <div>
              <h3 className="text-xs font-semibold tracking-wider uppercase text-gray-900 dark:text-gray-100">
                Resources
              </h3>
              <ul className="mt-4 space-y-3">
                {resourceLinks.map((link) => (
                  <li key={link.id}>
                    <Link
                      id={link.id}
                      href={link.href}
                      className="text-sm text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Tools */}
            <div>
              <h3 className="text-xs font-semibold tracking-wider uppercase text-gray-900 dark:text-gray-100">
                Tools
              </h3>
              <ul className="mt-4 space-y-3">
                {toolLinks.map((link) => (
                  <li key={link.id}>
                    <Link
                      id={link.id}
                      href={link.href}
                      className="text-sm text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Support */}
            <div className="col-span-2 sm:col-span-1">
              <h3 className="text-xs font-semibold tracking-wider uppercase text-gray-900 dark:text-gray-100">
                Support
              </h3>
              <ul className="mt-4 space-y-3">
                <li>
                  <Link
                    id="footer-link-about"
                    href="/about"
                    className="text-sm text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                  >
                    About Us
                  </Link>
                </li>
                <li>
                  <Link
                    id="footer-link-faq"
                    href="/faq"
                    className="text-sm text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                  >
                    FAQ
                  </Link>
                </li>
                <li>
                  <Link
                    id="footer-link-contact"
                    href="/contact"
                    className="text-sm text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                  >
                    Contact Us
                  </Link>
                </li>
                <li>
                  <Suspense
                    fallback={
                      <Link
                        href="/report"
                        className="text-sm text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                      >
                        Report an Issue
                      </Link>
                    }
                  >
                    <ReportIssueLink />
                  </Suspense>
                </li>
                <li>
                  <Link
                    id="footer-link-terms"
                    href="/terms-of-service"
                    className="text-sm text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                  >
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link
                    id="footer-link-privacy"
                    href="/privacy-policy"
                    className="text-sm text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                  >
                    Privacy Policy
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-6 border-t border-gray-200 dark:border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row items-center gap-1 sm:gap-3 text-xs text-gray-500 dark:text-gray-400">
            <p
              onClick={handleSecretTap}
              className="select-none"
            >
              © {new Date().getFullYear()} Arivon. All rights reserved.
            </p>
            <span className="hidden sm:inline text-gray-300 dark:text-zinc-700">•</span>
            <p>Made for Anna University Students</p>
          </div>

          <div
            id="footer-visitor-counter"
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-900/70 text-xs text-gray-600 dark:text-gray-400"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            <Users className="h-3.5 w-3.5" />
            <VisitorCounter />
            <span>visitors</span>
          </div>
        </div>
      </div>
      {eggOpen && (
        <MemeVideoModal
          open={eggOpen}
          onClose={() => setEggOpen(false)}
          title="You found the secret!"
        />
      )}
    </footer>
  )
}
