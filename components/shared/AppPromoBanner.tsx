import React from "react"
import Image from "next/image"
import Link from "next/link"
import { Bell, Zap, Smartphone } from "lucide-react"

const PLAY_STORE_URL = process.env.NEXT_PUBLIC_PLAY_STORE_URL?.trim()

export function AppPromoBanner({
  title = "Get Instant Result & Exam Alerts on the Arivon App",
  subtitle = "Check Anna University results, live circulars, question papers, notes, and GPA/CGPA calculators faster from your phone.",
}: {
  title?: string
  subtitle?: string
}) {
  const badge = (
    <Image
      src="/App/GetItOnGooglePlay.svg"
      alt="Get Arivon on Google Play"
      width={168}
      height={49}
      className="h-12 w-auto"
    />
  )

  return (
    <section
      aria-label="Arivon Mobile App"
      className="relative overflow-hidden rounded-2xl border border-indigo-200/80 dark:border-indigo-500/30 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white p-5 sm:p-6 shadow-md"
    >
      <div className="pointer-events-none absolute -top-12 -right-12 h-40 w-40 rounded-full bg-indigo-500/25 blur-3xl" />

      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-start gap-3.5 min-w-0">
          <div className="h-12 w-12 rounded-2xl overflow-hidden border border-white/15 bg-white/10 shrink-0 shadow-sm">
            <Image
              src="/app_icon.png"
              alt="Arivon App Icon"
              width={48}
              height={48}
              className="w-full h-full object-cover scale-110"
            />
          </div>

          <div className="min-w-0 space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 text-[10px] font-bold uppercase tracking-wider text-indigo-200">
              <Smartphone className="h-3 w-3" />
              <span>Arivon Android App</span>
            </div>
            <h2 className="text-sm sm:text-base font-extrabold tracking-tight text-white leading-snug">
              {title}
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed max-w-xl">
              {subtitle}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-indigo-200/90">
              <span className="inline-flex items-center gap-1">
                <Bell className="h-3 w-3 text-amber-400" />
                Instant Push Alerts
              </span>
              <span className="inline-flex items-center gap-1">
                <Zap className="h-3 w-3 text-emerald-400" />
                Fast &amp; Ad-Light
              </span>
            </div>
          </div>
        </div>

        <div className="shrink-0 flex sm:justify-end">
          {PLAY_STORE_URL ? (
            <a
              href={PLAY_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Download Arivon on Google Play"
              className="inline-flex transition-transform duration-200 hover:-translate-y-0.5"
            >
              {badge}
            </a>
          ) : (
            <Link
              href="/#mobile-app-section"
              aria-label="Get notified about the Arivon app on Google Play"
              className="inline-flex transition-transform duration-200 hover:-translate-y-0.5"
            >
              {badge}
            </Link>
          )}
        </div>
      </div>
    </section>
  )
}
