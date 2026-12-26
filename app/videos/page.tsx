import type { Metadata } from "next"
import { Video as VideoIcon, Heart } from "lucide-react"
import dbConnect from "@/lib/dbConnect"
import Video from "@/models/Video"
import { SITE_URL } from "@/config/site"
import { VideosClient, type StudyVideoItem } from "@/components/videos/VideosClient"

export const revalidate = 86400

export const metadata: Metadata = {
  title: "Anna University Study Videos & Topic Lectures | Arivon",
  description:
    "Watch curated topic-wise YouTube lecture videos for Anna University CSE, IT, AI & DS, Cyber Security, ECE, EEE, Mechanical, and Civil engineering exam preparation.",
  keywords: [
    "Anna University lecture videos",
    "Anna University YouTube tutorials",
    "engineering topic wise videos",
    "CSE ECE EEE MECH CIVIL video lectures",
    "Anna University exam preparation videos",
    "Arivon videos",
  ],
  robots: { index: true, follow: true },
  alternates: {
    canonical: `${SITE_URL}/videos`,
  },
  openGraph: {
    title: "Anna University Study Videos & Topic Lectures | Arivon",
    description:
      "Curated topic-wise YouTube video lectures organized by branch, subject code, and unit for fast exam revision.",
    url: `${SITE_URL}/videos`,
    siteName: "Arivon",
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Anna University Study Videos | Arivon",
    description:
      "Prepare faster with curated topic-wise YouTube lectures for Anna University subjects.",
  },
}

export default async function VideosPage() {
  let videos: StudyVideoItem[] = []
  try {
    await dbConnect()
    const raw = await Video.find({}).sort({ createdAt: -1 }).limit(200).lean()
    videos = (raw as any[]).map((v) => ({
      _id: String(v._id),
      title: v.title,
      topic: v.topic,
      youtubeUrl: v.youtubeUrl,
      videoId: v.videoId || "",
      playlistId: v.playlistId || "",
      isPlaylist: Boolean(v.isPlaylist),
      channelName: v.channelName || "YouTube",
      department: v.department || "ALL",
      semester: v.semester || "",
      subjectCode: v.subjectCode || "",
      unit: v.unit || "",
      duration: v.duration || "",
      createdAt: v.createdAt ? new Date(v.createdAt).toISOString() : "",
    }))
  } catch (error) {
    console.error("VideosPage DB error:", error)
  }

  return (
    <main className="min-h-screen bg-[#F5F6FA] dark:bg-[#0B0B0D] pb-16 transition-colors duration-200">
      <section className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 text-white pt-28 pb-16 sm:pt-32 sm:pb-20 px-4 sm:px-6 overflow-hidden">
        <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-64 w-[44rem] rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="relative z-10 max-w-4xl mx-auto text-center space-y-2.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-indigo-500/20 text-indigo-200 border border-indigo-400/30">
            <VideoIcon className="h-3.5 w-3.5" />
            <span>Video Library</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Study Videos &amp; Topic Lectures
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto leading-relaxed">
            Curated YouTube tutorials organized by topic, subject code, and
            department. All videos play via YouTube&apos;s official
            privacy-enhanced player with creator credit.
          </p>
        </div>
      </section>

      <div className="relative z-20 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 sm:-mt-10 space-y-5">
        {/* Creator Credit Banner */}
        <div className="p-4 sm:px-5 sm:py-3.5 rounded-2xl border border-indigo-200/80 dark:border-indigo-500/30 bg-white dark:bg-[#141417] shadow-sm flex items-start sm:items-center gap-3">
          <span className="h-8 w-8 rounded-xl bg-rose-50 dark:bg-rose-500/15 text-rose-500 flex items-center justify-center shrink-0">
            <Heart className="h-4 w-4 fill-rose-500/20" />
          </span>
          <p className="text-xs sm:text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
            Thanks for providing these wonderful videos for future engineers.{" "}
            <span className="font-semibold text-gray-900 dark:text-white">
              All credit goes to the respective video creators.
            </span>
          </p>
        </div>

        <VideosClient videos={videos} />
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            {
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
                {
                  "@type": "ListItem",
                  position: 2,
                  name: "Study Videos",
                  item: `${SITE_URL}/videos`,
                },
              ],
            },
            {
              "@context": "https://schema.org",
              "@type": "ItemList",
              name: "Anna University Curated Study Videos",
              numberOfItems: videos.length,
              itemListElement: videos.slice(0, 20).map((v, idx) => ({
                "@type": "ListItem",
                position: idx + 1,
                name: v.title,
                url: v.youtubeUrl,
              })),
            },
          ]),
        }}
      />
    </main>
  )
}
