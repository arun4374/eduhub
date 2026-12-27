import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import {
  ExternalLink,
  CheckCircle2,
  Calculator,
  Percent,
  Bell,
  HelpCircle,
  ShieldCheck,
  Server,
  Info,
  ArrowUpRight,
  Smartphone,
  Sparkles,
  FileText,
  Video,
} from "lucide-react"
import dbConnect from "@/lib/dbConnect"
import Update from "@/models/updates"
import { SITE_URL } from "@/config/site"
import { AppPromoBanner } from "@/components/shared/AppPromoBanner"

export const revalidate = 60

export const metadata: Metadata = {
  title: "Anna University Results 2026 — COE1 Portal Links & Result Codes | Arivon",
  description:
    "Check Anna University UG & PG semester, revaluation, and arrear exam results via official COE1, COE2, and AUCOE server links. Includes step-by-step instructions and complete Anna University result code meanings (WH, WH1, UA, RA, SA, W, WD).",
  keywords: [
    "Anna University results",
    "coe1.annauniv.edu results",
    "coe2.annauniv.edu results",
    "aucoe.annauniv.edu",
    "Anna University result codes meaning",
    "WH1 WH2 WH6 WH8 meaning Anna University",
    "RA UA SA W WD meaning Anna University",
    "Anna University Apr May 2026 results",
    "Anna University Nov Dec 2025 results",
    "Arivon results",
  ],
  robots: { index: true, follow: true },
  alternates: {
    canonical: `${SITE_URL}/results`,
  },
  openGraph: {
    title: "Anna University Results — Official COE1 Portal & Code Meanings | Arivon",
    description:
      "Fast, direct links to Anna University official result servers (COE1, COE2, AUCOE) with live result announcement and complete result code explanations.",
    url: `${SITE_URL}/results`,
    siteName: "Arivon",
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Anna University Results — Official COE1 Links | Arivon",
    description:
      "Check Anna University semester results directly with live status updates and complete result code meanings.",
  },
}

const OFFICIAL_SERVERS = [
  {
    name: "Server 1 — Primary (COE)",
    url: "https://coe.annauniv.edu",
    note: "Primary official Anna University result portal",
  },
  {
    name: "Server 2 — Secondary (COE1)",
    url: "https://coe1.annauniv.edu",
    note: "Alternate official portal (use if Server 1 is slow)",
  },
  {
    name: "Server 3 — AUCOE",
    url: "https://aucoe.annauniv.edu",
    note: "Office of the Controller of Examinations portal",
  },
]

const RESULT_CODES = [
  {
    code: "PASS",
    meaning: "Passed the examination",
    action: "No action needed. Check your grade point (O, A+, A, B+, B, C).",
    tone: "emerald",
  },
  {
    code: "RA / U",
    meaning: "Re-Appearance (Failed / Arrear)",
    action: "You must apply for revaluation/photocopy or rewrite in the next semester exam.",
    tone: "red",
  },
  {
    code: "UA / AB",
    meaning: "Absent for the examination",
    action: "You were marked absent. Reappear in the next exam session.",
    tone: "amber",
  },
  {
    code: "WH",
    meaning: "Result Withheld (General)",
    action: "Result is temporarily held by COE. Contact your college exam cell for details.",
    tone: "amber",
  },
  {
    code: "WH1",
    meaning: "Withheld — Suspected Malpractice",
    action: "Usually cleared after enquiry or committee review. Coordinate with your college.",
    tone: "red",
  },
  {
    code: "WH2 / WH3",
    meaning: "Withheld — Invalid / Pending Document or Fee",
    action: "Often due to pending fees, missing transfer/equivalence docs, or registration issue.",
    tone: "amber",
  },
  {
    code: "WH6",
    meaning: "Withheld — Practical / Internal Marks Pending",
    action: "Internal or lab marks not yet received/updated by COE from the college.",
    tone: "sky",
  },
  {
    code: "WH8",
    meaning: "Withheld — Non-receipt of Answer Script / Technical Hold",
    action: "Administrative hold by university; typically updated later automatically.",
    tone: "sky",
  },
  {
    code: "SA",
    meaning: "Shortage of Attendance",
    action: "Attendance below minimum required percentage. Must redo the semester/course as per rules.",
    tone: "red",
  },
  {
    code: "W / WD",
    meaning: "Withdrawal from Examination",
    action: "Approved withdrawal prior to exams. Treated as not attempted; write in the next session.",
    tone: "gray",
  },
]

const GRADE_SCALE = [
  { grade: "O", points: "10", range: "91 – 100", label: "Outstanding" },
  { grade: "A+", points: "9", range: "81 – 90", label: "Excellent" },
  { grade: "A", points: "8", range: "71 – 80", label: "Very Good" },
  { grade: "B+", points: "7", range: "61 – 70", label: "Good" },
  { grade: "B", points: "6", range: "56 – 60", label: "Average" },
  { grade: "C", points: "5", range: "50 – 55", label: "Satisfactory" },
  { grade: "U / RA", points: "0", range: "< 50", label: "Re-Appearance" },
]

const FAQS = [
  {
    q: "Why is coe1.annauniv.edu not loading on result day?",
    a: "High student traffic temporarily slows down Server 1. Try Server 2 (coe2.annauniv.edu) or refresh after a few minutes.",
  },
  {
    q: "What credentials do I need to check Anna University results?",
    a: "You only need your 12-digit Register Number, Date of Birth (in DD-MM-YYYY format), and the captcha shown on the official portal.",
  },
  {
    q: "What does WH1 or WH6 mean on my result sheet?",
    a: "WH codes indicate your result is temporarily withheld. WH1 is typically suspected malpractice review, while WH6 usually means internal/practical marks are pending from your college.",
  },
  {
    q: "Is Arivon an official Anna University website?",
    a: "No. Arivon is an independent student companion site that links directly to the official Anna University COE portals. Always verify final marks with your college exam cell.",
  },
]

const TONE_CLASS: Record<string, string> = {
  emerald:
    "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30",
  red: "bg-red-50 text-red-700 border-red-200 dark:bg-red-500/15 dark:text-red-300 dark:border-red-500/30",
  amber:
    "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30",
  sky: "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30",
  gray: "bg-gray-100 text-gray-700 border-gray-200 dark:bg-zinc-800 dark:text-gray-300 dark:border-zinc-700",
}

export default async function ResultsPage() {
  let latestResult: {
    title: string
    description: string
    link: string
    createdAt: string
  } | null = null

  try {
    await dbConnect()
    const doc = (await Update.findOne({ type: "results" })
      .sort({ createdAt: -1 })
      .select("title description content link createdAt")
      .lean()) as any

    if (doc) {
      latestResult = {
        title: doc.title || "Anna University Results Update",
        description: doc.description || doc.content || "",
        link: doc.link || "",
        createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : "",
      }
    }
  } catch (err) {
    console.error("ResultsPage DB error:", err)
  }

  return (
    <main className="min-h-screen bg-[#F5F6FA] dark:bg-[#0B0B0D] pb-16 transition-colors duration-200">
      {/* Clean Compact Header */}
      <section className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 text-white pt-20 pb-8 sm:pt-24 sm:pb-10 px-4 sm:px-6 overflow-hidden">
        <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-48 w-[36rem] rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="relative z-10 max-w-3xl mx-auto text-center space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-200 border border-emerald-400/30">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>Official Result Links</span>
          </div>
          <h1 className="text-xl sm:text-3xl font-extrabold tracking-tight">
            Anna University Results
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-lg mx-auto leading-snug">
            Fast, direct access to official COE &amp; COE1 result portals.
          </p>
        </div>
      </section>

      <div className="relative z-20 max-w-[1380px] mx-auto px-4 sm:px-6 mt-5 grid grid-cols-1 lg:grid-cols-[210px_minmax(0,1fr)_210px] xl:grid-cols-[230px_minmax(0,1fr)_230px] gap-6 items-start">
        {/* LEFT ASIDE — Desktop Only: Arivon Google Play App Promo */}
        <aside
          aria-label="Arivon App Promotion"
          className="hidden lg:block sticky top-24 space-y-4"
        >
          <div className="rounded-2xl border border-indigo-200/80 dark:border-indigo-500/30 bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-900 text-white p-4 text-center space-y-3 shadow-sm">
            <div className="mx-auto h-12 w-12 rounded-2xl overflow-hidden border border-white/15 bg-white/10">
              <Image
                src="/app_icon.png"
                alt="Arivon App"
                width={48}
                height={48}
                className="w-full h-full object-cover scale-110"
              />
            </div>
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/10 text-[10px] font-bold uppercase tracking-wider text-indigo-200">
                <Smartphone className="h-3 w-3" />
                Android App
              </span>
              <h3 className="text-sm font-extrabold leading-snug">
                Instant Result Alerts
              </h3>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                Get Anna University circulars, results, notes &amp; QPs right on your phone.
              </p>
            </div>
            <a
              href={
                process.env.NEXT_PUBLIC_PLAY_STORE_URL?.trim() ||
                "/#mobile-app-section"
              }
              target={
                process.env.NEXT_PUBLIC_PLAY_STORE_URL?.trim()
                  ? "_blank"
                  : undefined
              }
              rel={
                process.env.NEXT_PUBLIC_PLAY_STORE_URL?.trim()
                  ? "noopener noreferrer"
                  : undefined
              }
              className="inline-flex justify-center transition-transform hover:-translate-y-0.5"
            >
              <Image
                src="/App/GetItOnGooglePlay.svg"
                alt="Get Arivon on Google Play"
                width={154}
                height={45}
                className="h-10 w-auto"
              />
            </a>
          </div>
        </aside>

        {/* CENTER MAIN COLUMN */}
        <div className="min-w-0 max-w-4xl w-full mx-auto space-y-5">
        {/* SINGLE DYNAMIC FIRST LINE (from /api/updates type="results") */}
        <section
          aria-label="Latest result announcement"
          className="rounded-2xl border border-indigo-200/90 dark:border-indigo-500/30 bg-white dark:bg-[#141417] p-5 shadow-sm flex items-start gap-3"
        >
          <span className="h-8 w-8 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0 mt-0.5">
            <Bell className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1 space-y-1">
            <p className="text-sm sm:text-base font-semibold text-gray-900 dark:text-gray-50 leading-relaxed">
              {latestResult?.description ||
                "Anna University semester exam results are published on the official COE1 & COE2 portals. Use the server links below to check your results."}
            </p>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-gray-500 dark:text-gray-400">
              {latestResult?.createdAt && (
                <span>
                  Updated{" "}
                  {new Date(latestResult.createdAt).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              )}
              <Link
                href="/updates"
                className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                All live exam updates →
              </Link>
            </div>
          </div>
        </section>

        {/* Official Server Links */}
        <section className="rounded-2xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#141417] overflow-hidden shadow-xs">
          <div className="px-5 py-4 border-b border-gray-100 dark:border-zinc-800 flex items-center gap-2">
            <Server className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            <h2 className="text-sm sm:text-base font-bold text-gray-900 dark:text-white">
              Official Result Portals
            </h2>
          </div>

          <div className="divide-y divide-gray-100 dark:divide-zinc-800">
            {OFFICIAL_SERVERS.map((server, idx) => (
              <div
                key={server.url}
                className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100">
                    {server.name}
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {server.note}
                  </p>
                </div>
                <a
                  href={server.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center justify-center gap-1.5 h-10 px-5 rounded-xl text-xs font-semibold transition-colors shrink-0 ${
                    idx === 0
                      ? "bg-indigo-600 hover:bg-indigo-700 text-white"
                      : "border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-900 text-gray-800 dark:text-gray-100 hover:border-indigo-400"
                  }`}
                >
                  <span>Check Result</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            ))}
          </div>
        </section>

        {/* Arivon Google Play App Promotion Banner */}
        <AppPromoBanner />

        {/* How to Check (Ultra Simple) */}
        <section className="rounded-2xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#141417] p-5 sm:p-6 space-y-4 shadow-xs">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <h2 className="text-sm sm:text-base font-bold text-gray-900 dark:text-white">
              How to Check Your Results
            </h2>
          </div>
          <ol className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm text-gray-700 dark:text-gray-300">
            {[
              "Click any official COE1 / COE2 server button above.",
              "Enter your 12-digit Anna University Register Number.",
              "Enter your Date of Birth (DD-MM-YYYY) and the Captcha.",
              "Click Login / Submit to view your semester grades.",
            ].map((step, i) => (
              <li
                key={i}
                className="flex items-start gap-2.5 p-3 rounded-xl bg-gray-50 dark:bg-zinc-900/70 border border-gray-100 dark:border-zinc-800"
              >
                <span className="h-5 w-5 rounded-full bg-indigo-600 text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </section>

        {/* Result Codes & Meanings Table */}
        <section
          id="result-codes"
          className="rounded-2xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#141417] overflow-hidden shadow-xs"
        >
          <div className="px-5 py-4 border-b border-gray-100 dark:border-zinc-800 space-y-0.5">
            <div className="flex items-center gap-2">
              <Info className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              <h2 className="text-sm sm:text-base font-bold text-gray-900 dark:text-white">
                Anna University Result Code Meanings
              </h2>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Understand what each status code on your result sheet means and what to do next.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-900 text-white text-[11px] uppercase tracking-wider">
                  <th className="py-3 px-4 font-semibold w-28">Code</th>
                  <th className="py-3 px-4 font-semibold">Meaning</th>
                  <th className="py-3 px-4 font-semibold hidden sm:table-cell">
                    What to Do
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-zinc-800 text-xs sm:text-sm">
                {RESULT_CODES.map((row) => (
                  <tr
                    key={row.code}
                    className="odd:bg-white even:bg-gray-50/50 dark:odd:bg-[#141417] dark:even:bg-zinc-900/40"
                  >
                    <td className="py-3 px-4 align-top">
                      <span
                        className={`inline-block font-mono text-xs font-bold px-2 py-0.5 rounded-md border whitespace-nowrap ${TONE_CLASS[row.tone]}`}
                      >
                        {row.code}
                      </span>
                    </td>
                    <td className="py-3 px-4 align-top">
                      <p className="font-semibold text-gray-900 dark:text-gray-100">
                        {row.meaning}
                      </p>
                      <p className="sm:hidden text-xs text-gray-500 dark:text-gray-400 mt-1">
                        {row.action}
                      </p>
                    </td>
                    <td className="py-3 px-4 align-top text-xs text-gray-600 dark:text-gray-400 hidden sm:table-cell">
                      {row.action}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Grade Point Scale */}
        <section className="rounded-2xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#141417] p-5 sm:p-6 space-y-3 shadow-xs">
          <h2 className="text-sm sm:text-base font-bold text-gray-900 dark:text-white">
            Regulation 2021 / 2017 Grade Points
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
            {GRADE_SCALE.map((g) => (
              <div
                key={g.grade}
                className="p-3 rounded-xl border border-gray-200/80 dark:border-zinc-800 bg-gray-50/70 dark:bg-zinc-900/60 text-center"
              >
                <p className="text-base font-extrabold text-indigo-600 dark:text-indigo-400 font-mono">
                  {g.grade}
                </p>
                <p className="text-xs font-bold text-gray-900 dark:text-gray-100">
                  {g.points} pts
                </p>
                <p className="text-[10px] text-gray-500 dark:text-gray-400">
                  {g.range}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Quick Tools Strip */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            {
              title: "GPA Calculator",
              desc: "Calculate your semester GPA",
              href: "/tools/gpa-calculator",
              icon: Calculator,
            },
            {
              title: "CGPA Calculator",
              desc: "Combine all semester GPAs",
              href: "/tools/cgpa-calculator",
              icon: Calculator,
            },
            {
              title: "CGPA to Percentage",
              desc: "Convert CGPA for placements",
              href: "/cgpa-to-percentage",
              icon: Percent,
            },
          ].map((tool) => {
            const Icon = tool.icon
            return (
              <Link
                key={tool.href}
                href={tool.href}
                className="group p-4 rounded-2xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#141417] hover:border-indigo-400 transition-colors flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="h-9 w-9 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-gray-900 dark:text-white truncate">
                      {tool.title}
                    </p>
                    <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate">
                      {tool.desc}
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-gray-400 group-hover:text-indigo-500 shrink-0" />
              </Link>
            )
          })}
        </section>

        {/* FAQs */}
        <section className="rounded-2xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#141417] p-5 sm:p-6 space-y-4 shadow-xs">
          <div className="flex items-center gap-2">
            <HelpCircle className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            <h2 className="text-sm sm:text-base font-bold text-gray-900 dark:text-white">
              Frequently Asked Questions
            </h2>
          </div>
          <div className="space-y-3">
            {FAQS.map((item) => (
              <div
                key={item.q}
                className="p-3.5 rounded-xl bg-gray-50/70 dark:bg-zinc-900/60 border border-gray-100 dark:border-zinc-800 space-y-1"
              >
                <h3 className="text-xs sm:text-sm font-bold text-gray-900 dark:text-gray-100">
                  {item.q}
                </h3>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                  {item.a}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Disclaimer */}
        <p className="text-[11px] text-center text-gray-500 dark:text-gray-400 flex items-center justify-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
          <span>
            Arivon links directly to official Anna University COE portals. Always verify final results with your college.
          </span>
        </p>
        </div>

        {/* RIGHT ASIDE — Desktop Only: Quick Study Hub Promotion */}
        <aside
          aria-label="Explore Arivon Resources"
          className="hidden lg:block sticky top-24 space-y-4"
        >
          <div className="rounded-2xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#141417] p-4 space-y-3 shadow-xs">
            <div className="space-y-0.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                Explore Arivon
              </p>
              <h3 className="text-sm font-bold text-gray-900 dark:text-white leading-snug">
                Prepare for Your Next Semester
              </h3>
            </div>
            <div className="space-y-2">
              {[
                { label: "Question Papers", href: "/question-papers", icon: FileText },
                { label: "Important Qs", href: "/important-questions", icon: Sparkles },
                { label: "Study Videos", href: "/videos", icon: Video },
                { label: "GPA Calculator", href: "/tools/gpa-calculator", icon: Calculator },
                { label: "CGPA Calculator", href: "/tools/cgpa-calculator", icon: Percent },
                { label: "Live Exam News", href: "/updates", icon: Bell },
              ].map((item) => {
                const Icon = item.icon
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-gray-100 dark:border-zinc-800 bg-gray-50/70 dark:bg-zinc-900/60 hover:border-indigo-400 text-xs font-semibold text-gray-700 dark:text-gray-200 transition-colors"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <Icon className="h-3.5 w-3.5 text-indigo-500 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    <ArrowUpRight className="h-3 w-3 text-gray-400 shrink-0" />
                  </Link>
                )
              })}
            </div>
          </div>
        </aside>
      </div>

      {/* BreadcrumbList + FAQPage JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "BreadcrumbList",
                itemListElement: [
                  { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
                  {
                    "@type": "ListItem",
                    position: 2,
                    name: "Anna University Results",
                    item: `${SITE_URL}/results`,
                  },
                ],
              },
              {
                "@type": "FAQPage",
                mainEntity: FAQS.map((f) => ({
                  "@type": "Question",
                  name: f.q,
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: f.a,
                  },
                })),
              },
            ],
          }),
        }}
      />
    </main>
  )
}
