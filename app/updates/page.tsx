import type { Metadata } from "next"
import dbConnect from "@/lib/dbConnect"
import Update from "@/models/updates"
import {
  LiveUpdatesFeed,
  type LiveUpdateItem,
} from "@/components/updates/LiveUpdatesFeed"

export const revalidate = 0

export const metadata: Metadata = {
  title: "Anna University Live Exam News & Updates | Arivon",
  description:
    "Stay updated with the latest Anna University exam schedules, result announcements, revaluation dates, marks updates, and official circulars.",
  alternates: {
    canonical: "https://www.myarivon.in/updates",
  },
}

function normalizeType(rawType?: string): LiveUpdateItem["type"] {
  const t = (rawType || "news").toLowerCase().trim()
  if (t === "result" || t === "results") return "results"
  if (t === "exam" || t === "exams" || t === "arrear") return "exams"
  if (t === "note" || t === "notes") return "notes"
  if (t === "mark" || t === "marks") return "marks"
  return "news"
}

export default async function UpdatesPage() {
  let initialUpdates: LiveUpdateItem[] = []

  try {
    await dbConnect()
    const docs = await Update.find({}).sort({ createdAt: -1 }).limit(30).lean()

    initialUpdates = (docs as any[])
      .map((doc) => ({
        _id: String(doc._id),
        title: doc.title || "Announcement",
        description: doc.description || doc.message || doc.content || "",
        content: doc.content || doc.message || doc.description || "",
        type: normalizeType(doc.type),
        imageUrl: doc.imageUrl || "",
        link: doc.link || "",
        isImportant: Boolean(doc.isImportant),
        rawTimestamp: doc.rawTimestamp || "",
        createdAt: (() => {
          const rawDate = doc.timestamp || doc.createdAt
          if (!rawDate) return new Date().toISOString()
          const d = new Date(rawDate)
          return Number.isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString()
        })(),
      }))
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
  } catch (error) {
    console.error("Failed to fetch updates:", error)
  }

  return (
    <main className="relative min-h-[70vh] bg-white dark:bg-[#0F0F0F] transition-colors duration-200 overflow-hidden">
      <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-72 w-[48rem] rounded-full bg-gradient-to-tr from-rose-500/10 via-indigo-500/10 to-sky-500/5 dark:from-rose-500/15 dark:via-indigo-500/10 dark:to-sky-500/5 blur-3xl" />

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16 sm:pt-32 sm:pb-20 space-y-10">
        {/* Centered Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-semibold bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-200/70 dark:border-rose-500/30">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full rounded-full bg-rose-500 opacity-75 animate-ping" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-rose-500" />
            </span>
            <span>Live Updates</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-gray-900 dark:text-gray-50 tracking-tight">
            Anna University Exam News
          </h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 leading-relaxed">
            Real-time announcements covering exam timetables, result releases,
            revaluation deadlines, and official circulars.
          </p>
        </div>

        <LiveUpdatesFeed initialUpdates={initialUpdates} />
      </div>
    </main>
  )
}
