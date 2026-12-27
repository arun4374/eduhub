import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import {
  ArrowLeft,
  Calendar,
  Clock,
  Eye,
  Flame,
  AlertTriangle,
  BookOpen,
  ArrowRight,
  Info,
} from "lucide-react"
import dbConnect from "@/lib/dbConnect"
import ImportantQuestion from "@/models/ImportantQuestion"
import Subject from "@/models/subject"
import { SITE_URL } from "@/config/site"
import {
  TableOfContents,
  QuestionText,
  ImportantActionBar,
} from "@/components/important-questions/ImportantQuestionDetailClient"
import { SyllabusSection } from "@/components/subject/SyllabusSection"
import { CommentSection } from "@/components/shared/CommentSection"

export const revalidate = 86400

interface PageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  try {
    await dbConnect()
    const doc = (await ImportantQuestion.findOne({
      slug: slug.toLowerCase(),
      isPublished: true,
    })
      .select("title subjectCode subjectName department regulation semester description tags")
      .lean()) as any

    if (!doc) {
      return {
        title: "Important Questions Not Found | Arivon",
        robots: { index: false, follow: true },
      }
    }

    const title = `${doc.subjectCode} ${doc.subjectName} Important Questions (R${doc.regulation}) | Arivon`
    const description =
      doc.description ||
      `Download unit-wise important questions (Part A 2-mark, Part B 13/16-mark, and Part C) for ${doc.subjectName} (${doc.subjectCode}) — Anna University Regulation ${doc.regulation}.`
    const url = `${SITE_URL}/important-questions/${slug.toLowerCase()}`

    return {
      title,
      description,
      keywords: [
        `${doc.subjectCode} important questions`,
        `${doc.subjectName} important questions`,
        `${doc.department} Regulation ${doc.regulation}`,
        "Anna University Part A Part B Part C",
        ...(Array.isArray(doc.tags) ? doc.tags : []),
      ],
      alternates: { canonical: url },
      openGraph: {
        title,
        description,
        url,
        siteName: "Arivon",
        type: "article",
      },
    }
  } catch {
    return { title: "Important Questions | Arivon" }
  }
}

export default async function ImportantQuestionDetailPage({ params }: PageProps) {
  const { slug } = await params
  await dbConnect()

  const doc = (await ImportantQuestion.findOne({
    slug: slug.toLowerCase(),
    isPublished: true,
  }).lean()) as any

  if (!doc) {
    notFound()
  }

  const [linkedSubject, relatedRaw] = await Promise.all([
    Subject.findOne({ code: doc.subjectCode })
      .select("slug syllabus_markdown name code")
      .lean() as Promise<any>,
    ImportantQuestion.find({
      isPublished: true,
      _id: { $ne: doc._id },
      department: doc.department,
    })
      .select("slug subjectCode subjectName department semester regulation views")
      .sort({ views: -1, updatedAt: -1 })
      .limit(5)
      .lean() as Promise<any[]>,
  ])

  const units = Array.isArray(doc.units) ? doc.units : []
  const partC: string[] = Array.isArray(doc.partC) ? doc.partC : []
  const syllabusMarkdown =
    doc.syllabusMarkdown || linkedSubject?.syllabus_markdown || ""

  const totalQuestions =
    units.reduce(
      (sum: number, u: any) =>
        sum +
        (Array.isArray(u.partA) ? u.partA.length : 0) +
        (Array.isArray(u.partB) ? u.partB.length : 0) +
        (Array.isArray(u.rareTopics) ? u.rareTopics.length : 0),
      0
    ) + partC.length

  const readMinutes = Math.max(2, Math.ceil(totalQuestions / 8))
  const pageUrl = `${SITE_URL}/important-questions/${doc.slug}`

  const tocEntries = [
    ...units.map((u: any) => ({
      id: `unit-${u.unitNumber}`,
      label: `Unit ${u.unitNumber}${u.unitTitle ? ` — ${u.unitTitle}` : ""}`,
    })),
    ...(partC.length > 0 ? [{ id: "part-c", label: "Part C — Compulsory / Case Study" }] : []),
    ...(syllabusMarkdown ? [{ id: "syllabus", label: "Official Syllabus" }] : []),
  ]

  return (
    <main className="min-h-screen bg-[#F0F2F5] dark:bg-[#0B0B0D] pt-24 sm:pt-28 pb-16 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        {/* Breadcrumbs */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 print:hidden"
        >
          <Link href="/" className="font-semibold text-orange-600 dark:text-orange-400 hover:underline">
            Home
          </Link>
          <span>›</span>
          <Link href="/important-questions" className="hover:text-indigo-600 dark:hover:text-indigo-400 hover:underline">
            Important Questions
          </Link>
          <span>›</span>
          <span className="font-semibold text-gray-700 dark:text-gray-300">
            {doc.department}
          </span>
          <span>›</span>
          <span className="font-mono text-gray-700 dark:text-gray-300">
            {doc.subjectCode}
          </span>
        </nav>

        {/* 2-Column Layout (StuffSector-inspired) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* MAIN ARTICLE COLUMN (~70%) */}
          <article className="lg:col-span-8 space-y-5">
            {/* White Rounded Header + Content Card */}
            <div className="rounded-2xl border border-gray-200/90 dark:border-zinc-800 bg-white dark:bg-[#141417] p-5 sm:p-7 space-y-6 shadow-xs">
              {/* Header */}
              <header className="space-y-3 border-b border-gray-100 dark:border-zinc-800 pb-5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200/60 dark:border-indigo-500/30">
                    {doc.subjectCode}
                  </span>
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-gray-100 dark:bg-zinc-800 text-gray-700 dark:text-gray-300">
                    {doc.department}
                  </span>
                  {doc.semester && (
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300">
                      Sem {doc.semester}
                    </span>
                  )}
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                    Reg {doc.regulation}
                  </span>
                  {doc.examSession && (
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300">
                      {doc.examSession}
                    </span>
                  )}
                </div>

                <h1 className="text-xl sm:text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight leading-tight">
                  {doc.subjectCode} {doc.subjectName} — Important Questions
                </h1>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-gray-500 dark:text-gray-400">
                  <span>
                    by <strong className="text-gray-700 dark:text-gray-200">{doc.authorName || "Arivon Team"}</strong>
                  </span>
                  {doc.updatedAt && (
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {new Date(doc.updatedAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {readMinutes} min read
                  </span>
                  {doc.views > 0 && (
                    <span className="inline-flex items-center gap-1">
                      <Eye className="h-3.5 w-3.5" />
                      {Number(doc.views).toLocaleString("en-IN")} views
                    </span>
                  )}
                </div>
              </header>

              {/* Action Bar (Print/PDF, WhatsApp, Copy, Share) */}
              <ImportantActionBar title={doc.title} url={pageUrl} />

              {/* Collapsible Table of Contents */}
              <TableOfContents entries={tocEntries} />

              {/* Tip Banner */}
              <div className="rounded-xl bg-teal-50/70 dark:bg-teal-950/25 border border-teal-200/70 dark:border-teal-500/30 px-4 py-3 flex items-start gap-2.5 text-xs text-teal-900 dark:text-teal-200">
                <Info className="h-4 w-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
                <p>
                  Topics marked <strong>Most Important</strong> or{" "}
                  <strong>High Priority</strong> are frequently repeated in Anna University semester exams. Study them first!
                </p>
              </div>

              {/* Unit-Wise Questions */}
              <div className="space-y-8">
                {units.map((unit: any) => {
                  const partA: string[] = Array.isArray(unit.partA) ? unit.partA : []
                  const partB: string[] = Array.isArray(unit.partB) ? unit.partB : []
                  const rare: string[] = Array.isArray(unit.rareTopics) ? unit.rareTopics : []

                  return (
                    <section
                      key={unit.unitNumber}
                      id={`unit-${unit.unitNumber}`}
                      className="scroll-mt-28 space-y-4 pb-6 border-b border-gray-100 dark:border-zinc-800 last:border-b-0 last:pb-0"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="px-2.5 py-1 rounded-lg bg-slate-900 dark:bg-indigo-600 text-white text-xs font-extrabold uppercase tracking-wider shrink-0">
                          Unit {unit.unitNumber}
                        </span>
                        {unit.unitTitle && (
                          <h2 className="text-base sm:text-lg font-extrabold text-gray-900 dark:text-white tracking-tight">
                            {unit.unitTitle}
                          </h2>
                        )}
                      </div>

                      {/* Part A (2-Mark) */}
                      {partA.length > 0 && (
                        <div className="space-y-2">
                          <h3 className="text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                            Part A — Important 2-Mark Questions
                          </h3>
                          <ol className="space-y-2 pl-5 list-decimal text-sm leading-relaxed marker:font-bold marker:text-indigo-500">
                            {partA.map((q, idx) => (
                              <li key={idx}>
                                <QuestionText text={q} />
                              </li>
                            ))}
                          </ol>
                        </div>
                      )}

                      {/* Part B (13/16-Mark) */}
                      {partB.length > 0 && (
                        <div className="space-y-2 pt-1">
                          <h3 className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                            Part B — Important 13 / 16-Mark Questions
                          </h3>
                          <ol className="space-y-2.5 pl-5 list-decimal text-sm leading-relaxed marker:font-bold marker:text-emerald-600">
                            {partB.map((q, idx) => (
                              <li key={idx}>
                                <QuestionText text={q} />
                              </li>
                            ))}
                          </ol>
                        </div>
                      )}

                      {/* Rare Topics */}
                      {rare.length > 0 && (
                        <div className="rounded-xl bg-gray-50 dark:bg-zinc-900/60 border border-gray-200/70 dark:border-zinc-800 p-3.5 space-y-1.5">
                          <h3 className="text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 flex items-center gap-1.5">
                            <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
                            Rare / Additional Topics
                          </h3>
                          <ul className="space-y-1 pl-4 list-disc text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                            {rare.map((q, idx) => (
                              <li key={idx}>{q}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </section>
                  )
                })}

                {/* Part C Compulsory */}
                {partC.length > 0 && (
                  <section
                    id="part-c"
                    className="scroll-mt-28 rounded-2xl border border-rose-200/80 dark:border-rose-500/30 bg-rose-50/40 dark:bg-rose-950/15 p-5 space-y-3"
                  >
                    <h2 className="text-base font-extrabold text-rose-700 dark:text-rose-300 uppercase tracking-wide">
                      Part C — Compulsory / Case Study Questions
                    </h2>
                    <ol className="space-y-2 pl-5 list-decimal text-sm leading-relaxed marker:font-bold marker:text-rose-600">
                      {partC.map((q, idx) => (
                        <li key={idx}>
                          <QuestionText text={q} />
                        </li>
                      ))}
                    </ol>
                  </section>
                )}
              </div>

              {/* Official Syllabus (auto-pulled from Subject or custom) */}
              {syllabusMarkdown && (
                <div id="syllabus" className="scroll-mt-28 pt-4 border-t border-gray-100 dark:border-zinc-800">
                  <SyllabusSection
                    syllabusMarkdown={syllabusMarkdown}
                    subjectSlug={linkedSubject?.slug || doc.slug}
                  />
                </div>
              )}

              {/* Tags Row */}
              {Array.isArray(doc.tags) && doc.tags.length > 0 && (
                <div className="pt-4 border-t border-gray-100 dark:border-zinc-800 flex flex-wrap items-center gap-1.5 text-xs">
                  <span className="font-bold text-gray-700 dark:text-gray-300 mr-1">
                    Tags:
                  </span>
                  {doc.tags.map((tag: string) => (
                    <span
                      key={tag}
                      className="px-2.5 py-0.5 rounded-full bg-orange-50 dark:bg-orange-500/10 text-orange-700 dark:text-orange-300 border border-orange-200/60 dark:border-orange-500/25 font-medium"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Comments */}
            <div className="print:hidden">
              <CommentSection
                pageType="important_questions"
                pageId={String(doc._id)}
              />
            </div>
          </article>

          {/* RIGHT STICKY SIDEBAR (~30%) */}
          <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24 print:hidden">
            {/* Link to full Subject Materials (Notes + QPs + Videos) */}
            {linkedSubject?.slug && (
              <div className="rounded-2xl border border-indigo-200/80 dark:border-indigo-500/30 bg-white dark:bg-[#141417] p-5 space-y-3 shadow-xs">
                <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
                  <BookOpen className="h-4 w-4" />
                  <h3 className="text-sm font-bold text-gray-900 dark:text-white">
                    Need QPs &amp; Notes for {doc.subjectCode}?
                  </h3>
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                  Download previous year question papers, lecture notes, and watch curated video lectures.
                </p>
                <Link
                  href={`/subject/${linkedSubject.slug}`}
                  className="inline-flex items-center justify-center gap-1.5 w-full h-9 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors"
                >
                  <span>Open Subject Page</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            )}

            {/* Related Subjects */}
            {relatedRaw.length > 0 && (
              <div className="rounded-2xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#141417] overflow-hidden shadow-xs">
                <div className="px-5 py-3.5 border-b border-gray-100 dark:border-zinc-800 flex items-center gap-2">
                  <Flame className="h-4 w-4 text-orange-500" />
                  <h3 className="text-sm font-bold text-gray-900 dark:text-gray-50">
                    More in {doc.department}
                  </h3>
                </div>
                <div className="divide-y divide-gray-100 dark:divide-zinc-800/70">
                  {relatedRaw.map((r: any) => (
                    <Link
                      key={String(r._id)}
                      href={`/important-questions/${r.slug}`}
                      className="block px-5 py-3 hover:bg-gray-50 dark:hover:bg-zinc-900/60 transition-colors"
                    >
                      <p className="text-xs font-bold text-gray-900 dark:text-gray-100 line-clamp-2">
                        {r.subjectCode} — {r.subjectName}
                      </p>
                      <p className="text-[11px] text-gray-400 mt-0.5">
                        {r.semester ? `Sem ${r.semester} · ` : ""}Reg {r.regulation}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <Link
              href="/important-questions"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 px-1"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to all Important Questions
            </Link>
          </aside>
        </div>
      </div>

      {/* BreadcrumbList JSON-LD */}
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
              {
                "@type": "ListItem",
                position: 3,
                name: `${doc.subjectCode} ${doc.subjectName}`,
                item: pageUrl,
              },
            ],
          }),
        }}
      />
    </main>
  )
}
