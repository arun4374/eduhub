import React from "react"
import Link from "next/link"
import { ArrowLeft, BookOpen, FileText, Edit3, MessageCircle, Info } from "lucide-react"
import { BannerHeader } from "@/components/shared/BannerHeader"
import { findSubjectBySlug, getDocumentsForSubject } from "@/lib/subjects"
import type { Document } from "@/data/mock-documents"
import { QPTable } from "@/components/subject/QPTable"
import { NotesList } from "@/components/subject/NotesList"
import { SyllabusSection } from "@/components/subject/SyllabusSection"
import { TagsSection } from "@/components/shared/TagsSection"
import { CommentSection } from "@/components/shared/CommentSection"
import { AdSlot } from "@/components/shared/AdSlot"
import { BookmarkButton } from "@/components/shared/BookmarkButton"
import { RecentSubjectTracker } from "@/components/shared/RecentSubjectTracker"
import { SyllabusPdfCard } from "@/components/shared/SyllabusPdfCard"
import { SubjectVideosSection } from "@/components/subject/SubjectVideosSection"
import dbConnect from "@/lib/dbConnect"
import Video from "@/models/Video"
import type { StudyVideoItem } from "@/components/videos/VideosClient"
import type { Metadata } from "next"
import { SITE_URL } from "@/config/site"
import { Button } from "@/components/ui/button"

interface PageProps {
  // The `params` prop is typed as a Promise to maintain consistency with other pages in the project,
  // even though Next.js typically passes it as a plain object.
  params: Promise<{ slug: string }>
}

// Generate dynamic metadata for SEO compliance
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const subject = await findSubjectBySlug(slug.toLowerCase())
  if (!subject) {
    return {
      title: "Subject Not Found — Arivon",
      robots: { index: false, follow: true },
    }
  }

  const title = `${subject.name} (${subject.code}) Study Materials — Arivon`
  const description =
    subject.metaDescription ||
    `Download ${subject.name} (${subject.code}) Anna University syllabus, lecture notes, and previous year question papers for Regulation ${subject.regulation}.`
  const canonicalUrl = `${SITE_URL}/subject/${subject.slug}`

  return {
    title,
    description,
    keywords: subject.keywords.join(", "),
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      type: "article",
    },
  }
}

export default async function SubjectPage({ params }: PageProps) {
  const { slug } = await params
  const subject = await findSubjectBySlug(slug.toLowerCase())
  
  // Custom fallback page if subject slug is not located in dummy archives
  if (!subject) {
    return (
      <div id="subject-not-found-container" className="max-w-xl mx-auto px-4 pt-32 pb-20 text-center select-none">
        <div className="p-4 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-full w-fit mx-auto mb-6">
          <BookOpen className="h-10 w-10" />
        </div>
        <h1 className="text-2xl font-black text-[#111827] dark:text-[#F9FAFB] tracking-tight mb-2">
          Subject Material Not Found
        </h1>
        <p className="text-[#6B7280] dark:text-[#9CA3AF] text-sm leading-relaxed mb-8">
          The requested syllabus details or question paper archives for &quot;{slug}&quot; are missing or still being compiled by our academic authors.
        </p>
        <Link id="not-found-back-btn" href="/">
          <Button className="font-semibold flex items-center gap-1.5 mx-auto cursor-pointer">
            <ArrowLeft className="h-4 w-4" />
            Go Back to Homepage
          </Button>
        </Link>
      </div>
    )
  }

  // Fetch corresponding files (notes, question papers, etc.) and matching study videos
  const [documents, videosRaw] = await Promise.all([
    getDocumentsForSubject(subject._id),
    (async () => {
      try {
        await dbConnect()
        return await Video.find({ subjectCode: subject.code.toUpperCase() })
          .sort({ unit: 1, createdAt: -1 })
          .limit(12)
          .lean()
      } catch {
        return []
      }
    })(),
  ])

  const subjectVideos: StudyVideoItem[] = (videosRaw as any[]).map((v) => ({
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

  // Formatting date stamp
  const formattedDate = new Date(subject.updatedAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
  })

  return (
    <div id={`subject-page-${subject.code.toLowerCase()}`} className="bg-white dark:bg-[#0F0F0F] transition-colors duration-200">
      <RecentSubjectTracker
        slug={subject.slug}
        code={subject.code}
        name={subject.name}
        department={subject.department}
        semester={Number(subject.semester) || undefined}
      />
      
      {/* Upper Jumbotron Title Node */}
      <BannerHeader
        title={subject.pageTitle}
        adminName="Arivon Team"
        lastUpdated={formattedDate}
        totalViews={subject.views}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        {/* Navigation Breadcrumb + Quick Jump Pills */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <Link
            id="back-to-department-breadcrumb"
            href={`/department/${subject.department.toLowerCase()}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 text-gray-700 dark:text-gray-300 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to {subject.department}</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href="#qp"
              className="px-3 py-1 rounded-full text-xs font-medium bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 text-gray-600 dark:text-gray-400 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
            >
              Question Papers
            </a>
            <a
              href="#notes"
              className="px-3 py-1 rounded-full text-xs font-medium bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 text-gray-600 dark:text-gray-400 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
            >
              Notes
            </a>
            <a
              href="#syllabus"
              className="px-3 py-1 rounded-full text-xs font-medium bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 text-gray-600 dark:text-gray-400 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
            >
              Syllabus
            </a>
            {subjectVideos.length > 0 && (
              <a
                href="#videos"
                className="px-3 py-1 rounded-full text-xs font-medium bg-red-50/70 dark:bg-red-500/10 border border-red-200/80 dark:border-red-500/30 text-red-600 dark:text-red-400 hover:border-red-400 transition-colors"
              >
                Videos ({subjectVideos.length})
              </a>
            )}
            <span className="font-mono text-[11px] font-bold px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200/60 dark:border-indigo-500/30">
              {subject.code}
            </span>
            <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full border border-gray-200 dark:border-zinc-800 text-gray-600 dark:text-gray-400">
              Reg {subject.regulation}
            </span>
            <BookmarkButton
              kind="subject"
              title={subject.name}
              code={subject.code}
              href={`/subject/${subject.slug}`}
            />
          </div>
        </div>


        {/* Triple grid splits */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main materials list */}
          <div className="lg:col-span-2 space-y-12">
            
            {/* Section A: Question Papers */}
            <div id="qp" className="scroll-mt-36 space-y-4">
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                <h2 className="text-lg font-bold text-[#111827] dark:text-[#F9FAFB] tracking-tight">
                  University Question Papers
                </h2>
              </div>
              <QPTable documents={documents as Document[]} />
            </div>

            {/* Section B: Notes */}
            <div id="notes" className="scroll-mt-36 space-y-4">
              <div className="flex items-center gap-2">
                <Edit3 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                <h2 className="text-lg font-bold text-[#111827] dark:text-[#F9FAFB] tracking-tight">
                  Lecture Revision Notes
                </h2>
              </div>
              <NotesList documents={documents as Document[]} />
            </div>

            {/* Section C: Syllabus */}
            <div id="syllabus" className="scroll-mt-36">
              <SyllabusSection
                syllabusMarkdown={subject.syllabus_markdown}
                subjectSlug={subject.slug}
              />
            </div>

            {/* Section D: Matching Curated YouTube Videos */}
            <SubjectVideosSection
              videos={subjectVideos}
              subjectCode={subject.code}
            />

            {/* Direct Description footnote */}
            <div id="subject-description-box" className="p-5 rounded-2xl border border-gray-200 dark:border-zinc-800 bg-gray-50/70 dark:bg-[#161618] flex gap-3.5 items-start">
              <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 shrink-0">
                <Info className="h-4 w-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider mb-1">
                  Revision Brief
                </h4>
                <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 leading-relaxed select-text">
                  {subject.description}
                </p>
              </div>
            </div>

          </div>

          {/* Right Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            <SyllabusPdfCard regulation={subject.regulation} />
            <TagsSection
              tags={subject.tags}
              departmentSlug={subject.department.toLowerCase()}
              subjectContext
            />
            <AdSlot
              slot={process.env.NEXT_PUBLIC_AD_SLOT_DEPT_SIDEBAR}
              variant="rectangle"
            />
            <CommentSection pageType="subject" pageId={subject._id} />
          </div>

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
              { "@type": "ListItem", position: 1, name: "Home", item: "https://www.myarivon.in" },
              {
                "@type": "ListItem",
                position: 2,
                name: subject.department,
                item: `https://www.myarivon.in/department/${subject.department.toLowerCase()}`,
              },
              {
                "@type": "ListItem",
                position: 3,
                name: `${subject.name} (${subject.code})`,
                item: `https://www.myarivon.in/subject/${subject.slug}`,
              },
            ],
          }),
        }}
      />
    </div>
  )
}
