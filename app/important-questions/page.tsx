import type { Metadata } from "next"
import dbConnect from "@/lib/dbConnect"
import ImportantQuestion from "@/models/ImportantQuestion"
import { SITE_URL } from "@/config/site"
import {
  ImportantQuestionsListClient,
  type ImportantQuestionCardItem,
} from "@/components/important-questions/ImportantQuestionsListClient"

export const revalidate = 86400

export const metadata: Metadata = {
  title: "Anna University Important Questions (Unit-Wise Part A, B & C) | Arivon",
  description:
    "Browse unit-wise important questions for Anna University CSE, IT, AI & DS, Cyber Security, ECE, EEE, MECH, and CIVIL subjects. Includes Part A (2-mark), Part B (13/16-mark), Part C compulsory questions, and high-priority exam topics.",
  keywords: [
    "Anna University important questions",
    "unit wise important questions",
    "Part A 2 mark questions",
    "Part B 13 mark 16 mark questions",
    "Regulation 2021 important questions",
    "Regulation 2025 important questions",
    "Arivon important questions",
  ],
  robots: { index: true, follow: true },
  alternates: {
    canonical: `${SITE_URL}/important-questions`,
  },
  openGraph: {
    title: "Anna University Important Questions | Arivon",
    description:
      "Unit-wise repeated Part A, Part B, and Part C exam questions with high-priority topics for Anna University engineering students.",
    url: `${SITE_URL}/important-questions`,
    siteName: "Arivon",
    locale: "en_IN",
    type: "website",
  },
}

export default async function ImportantQuestionsPage() {
  let items: ImportantQuestionCardItem[] = []
  try {
    await dbConnect()
    const raw = await ImportantQuestion.find({ isPublished: true })
      .select("-syllabusMarkdown")
      .sort({ updatedAt: -1 })
      .limit(200)
      .lean()

    items = (raw as any[]).map((d) => {
      const units = Array.isArray(d.units) ? d.units : []
      const qCount =
        units.reduce(
          (sum: number, u: any) =>
            sum +
            (Array.isArray(u.partA) ? u.partA.length : 0) +
            (Array.isArray(u.partB) ? u.partB.length : 0) +
            (Array.isArray(u.rareTopics) ? u.rareTopics.length : 0),
          0
        ) + (Array.isArray(d.partC) ? d.partC.length : 0)

      return {
        _id: String(d._id),
        title: d.title,
        slug: d.slug,
        subjectCode: d.subjectCode,
        subjectName: d.subjectName,
        department: d.department,
        semester: d.semester || "",
        regulation: d.regulation || "2021",
        examSession: d.examSession || "",
        authorName: d.authorName || "Arivon Team",
        description: d.description || "",
        unitCount: units.length,
        questionCount: qCount,
        tags: Array.isArray(d.tags) ? d.tags : [],
        views: Number(d.views || 0),
        updatedAt: d.updatedAt ? new Date(d.updatedAt).toISOString() : "",
      }
    })
  } catch (error) {
    console.error("ImportantQuestionsPage DB error:", error)
  }

  return (
    <main className="min-h-screen bg-[#F0F2F5] dark:bg-[#0B0B0D] pb-16 transition-colors duration-200">
      {/* Compact Header Banner */}
      <section className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 text-white pt-28 pb-16 sm:pt-32 sm:pb-20 px-4 sm:px-6 overflow-hidden">
        <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-64 w-[44rem] rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="relative z-10 max-w-4xl mx-auto text-center space-y-2.5">
          <div className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-amber-500/20 text-amber-200 border border-amber-400/30">
            Exam Prep
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Anna University Important Questions
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Unit-wise Part A (2-mark), Part B (13/16-mark), and Part C compulsory
            questions with high-priority topics highlighted for quick revision.
          </p>
        </div>
      </section>

      <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 sm:-mt-10">
        <ImportantQuestionsListClient items={items} />
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
              {
                "@type": "ListItem",
                position: 2,
                name: "Important Questions",
                item: `${SITE_URL}/important-questions`,
              },
            ],
          }),
        }}
      />
    </main>
  )
}
