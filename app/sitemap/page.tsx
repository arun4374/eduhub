import type { Metadata } from "next"
import { getQuestionPapers } from "@/lib/documents"
import { getAllSubjects } from "@/lib/subjects"
import { DEPARTMENTS } from "@/config/departments"
import { SitemapClient } from "@/components/sitemap/SitemapClient"

export const metadata: Metadata = {
  title: "Sitemap | Arivon",
  description:
    "A complete sitemap of Arivon, helping you navigate all our pages including departments, subjects, question papers, tools, and legal information.",
  alternates: {
    canonical: "https://www.myarivon.in/sitemap",
  },
  robots: {
    index: false,
  },
}

const staticPages = [
  { name: "Home", href: "/" },
  { name: "All Question Papers", href: "/question-papers" },
  { name: "Live Exam News", href: "/updates" },
  { name: "Important Questions", href: "/important-questions" },
  { name: "Departments Directory", href: "/department" },
  { name: "Articles & Circulars", href: "/articles" },
  { name: "Contribute Study Material", href: "/contribute" },
  { name: "Student Tools", href: "/tools" },
  { name: "CGPA Calculator", href: "/tools/cgpa-calculator" },
  { name: "CGPA to Percentage", href: "/cgpa-to-percentage" },
  { name: "GPA Calculator", href: "/tools/gpa-calculator" },
  { name: "Attendance Calculator", href: "/tools/attendance" },
  { name: "Contact Us", href: "/contact" },
  { name: "Report an Issue", href: "/report" },
  { name: "Check Report Status", href: "/report/status" },
  { name: "About Us", href: "/about" },
  { name: "FAQ", href: "/faq" },
  { name: "Privacy Policy", href: "/privacy-policy" },
  { name: "Terms of Service", href: "/terms-of-service" },
]

export default async function SitemapPage() {
  const [questionPapersData, subjectsData] = await Promise.all([
    getQuestionPapers(),
    getAllSubjects(),
  ])

  return (
    <main className="relative min-h-[70vh] bg-white dark:bg-[#0F0F0F] transition-colors duration-200 overflow-hidden">
      {/* Subtle top radial glow */}
      <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-72 w-[48rem] rounded-full bg-gradient-to-tr from-indigo-500/10 via-violet-500/10 to-sky-500/5 dark:from-indigo-500/15 dark:via-violet-500/10 dark:to-sky-500/5 blur-3xl" />

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-12 sm:pt-32 sm:pb-16 space-y-10">
        {/* Centered Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-500/30">
            Directory
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-gray-900 dark:text-gray-50 tracking-tight">
            Sitemap
          </h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 leading-relaxed">
            A complete, searchable directory of every page, department, subject,
            and question paper on Arivon.
          </p>
        </div>

        <SitemapClient
          staticPages={staticPages}
          departments={DEPARTMENTS}
          subjects={subjectsData}
          questionPapers={questionPapersData}
        />
      </div>
    </main>
  )
}
