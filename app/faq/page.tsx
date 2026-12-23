import type { Metadata } from "next"
import Link from "next/link"
import { MessageSquare, ArrowRight } from "lucide-react"
import { FaqAccordion, type FaqItem } from "@/components/faq/FaqAccordion"

export const metadata: Metadata = {
  title: "FAQ — Frequently Asked Questions | Arivon",
  description:
    "Find answers to common questions about Arivon question papers, notes, syllabus checklists, GPA/CGPA/Attendance calculators, and contributing study materials.",
  alternates: {
    canonical: "https://www.myarivon.in/faq",
  },
}

const faqItems: FaqItem[] = [
  {
    id: "free-to-use",
    category: "General",
    question: "Is Arivon completely free to use?",
    answer:
      "Yes. All question papers, lecture notes, syllabus breakdowns, articles, and academic calculators on Arivon are completely free to access with no login or subscription required.",
  },
  {
    id: "official-affiliation",
    category: "General",
    question: "Is Arivon officially affiliated with Anna University?",
    answer:
      "No. Arivon is an independent student-focused resource hub created for educational reference. For official exam schedules, circulars, revaluation deadlines, and results, always verify with official Anna University portals.",
  },
  {
    id: "find-question-papers",
    category: "Resources",
    question: "How do I find a question paper quickly?",
    answer:
      "Use the expandable search bar in the header (or press Ctrl+K on desktop) to search by subject name or code like CS3401 or EC3452. You can also visit the Question Papers page to filter and jump straight to any page of results.",
  },
  {
    id: "departments-covered",
    category: "Resources",
    question: "Which engineering departments are supported?",
    answer:
      "Arivon currently covers CSE, ECE, EEE, MECH, and CIVIL engineering branches, organized semester by semester across available regulations such as Regulation 2021 and 2017.",
  },
  {
    id: "broken-pdf",
    category: "Resources",
    question: "What should I do if a PDF link is broken or wrong?",
    answer:
      "Open the Report an Issue page (/report), paste the page URL, describe the problem, and submit it. You'll receive a ticket ID that you can track anytime on /report/status.",
  },
  {
    id: "calculator-privacy",
    category: "Calculators",
    question: "Are my GPA, CGPA, or attendance values saved on your server?",
    answer:
      "No. All calculator inputs (grades, credits, conducted and attended classes) are computed directly in your browser. Nothing is uploaded or stored on Arivon servers.",
  },
  {
    id: "calculator-accuracy",
    category: "Calculators",
    question: "Which grading scale do the GPA and CGPA calculators follow?",
    answer:
      "They follow the standard 10-point Anna University Regulation 2021 grade scale (O = 10, A+ = 9, A = 8, B+ = 7, B = 6, C = 5). Always cross-check final scores against your official mark sheet since credit weights can vary by batch.",
  },
  {
    id: "attendance-rule",
    category: "Calculators",
    question: "How does the 75% Attendance Tracker prediction work?",
    answer:
      "If your attendance is at or above 75%, it calculates the maximum number of upcoming classes you can miss without dropping below 75%. If you're below 75%, it calculates how many consecutive classes you need to attend to reach 75%.",
  },
  {
    id: "how-to-contribute",
    category: "Contributing",
    question: "Can I contribute missing question papers or lecture notes?",
    answer:
      "Yes! Visit the Contribute page (/contribute) to upload a PDF or image (up to 10 MB) or share a Google Drive link. Every submission is reviewed before publishing to ensure quality and safety.",
  },
  {
    id: "review-time",
    category: "Contributing",
    question: "How long does it take for submitted materials to appear on the site?",
    answer:
      "Submissions stay in a pending review queue while we verify the file and metadata (subject code, semester, regulation). Most valid contributions are reviewed within a few days.",
  },
]

export default function FaqPage() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqItems.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  }

  return (
    <main className="relative min-h-[70vh] bg-white dark:bg-[#0F0F0F] transition-colors duration-200 overflow-hidden">
      {/* Subtle top radial glow */}
      <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-72 w-[48rem] rounded-full bg-gradient-to-tr from-indigo-500/10 via-violet-500/10 to-sky-500/5 dark:from-indigo-500/15 dark:via-violet-500/10 dark:to-sky-500/5 blur-3xl" />

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16 sm:pt-32 sm:pb-20 space-y-10">
        {/* Centered Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-500/30">
            Help Center
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-gray-900 dark:text-gray-50 tracking-tight">
            Frequently Asked Questions
          </h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 leading-relaxed">
            Quick answers about Arivon&apos;s study materials, calculators,
            contributing, and reporting issues.
          </p>
        </div>

        <FaqAccordion items={faqItems} />

        {/* Still have questions CTA */}
        <div className="p-6 sm:p-8 rounded-3xl border border-gray-200 dark:border-zinc-800 bg-gray-50/70 dark:bg-[#161618] flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-start gap-3.5">
            <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 shrink-0">
              <MessageSquare className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900 dark:text-gray-50">
                Still have a question?
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-0.5">
                Reach out to our team and we&apos;ll get back to you within 24–48 hours.
              </p>
            </div>
          </div>
          <Link
            href="/contact"
            className="inline-flex items-center justify-center gap-1.5 h-10 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white text-sm font-semibold transition-colors shrink-0"
          >
            <span>Contact Us</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* FAQPage JSON-LD for Google rich snippets */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
    </main>
  )
}
