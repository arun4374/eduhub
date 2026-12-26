import type { Metadata } from "next"
import Link from "next/link"
import { MessageSquare, ArrowRight } from "lucide-react"
import { FaqAccordion, type FaqItem } from "@/components/faq/FaqAccordion"

export const metadata: Metadata = {
  title: "FAQ — Frequently Asked Questions | Arivon Anna University",
  description:
    "Answers to common questions about Arivon's free Anna University question papers, R2025/R2021/R2017 syllabus PDFs, optional Google sign-in, cloud-synced GPA/CGPA/Attendance calculators, data privacy, and real-time exam updates.",
  keywords: [
    "Arivon FAQ",
    "Anna University question papers free download",
    "Anna University R2025 syllabus PDF",
    "Anna University GPA CGPA cloud sync",
    "Anna University realtime exam updates",
    "Anna University attendance calculator",
    "is Arivon free",
    "is Arivon safe",
  ],
  robots: { index: true, follow: true },
  alternates: {
    canonical: "https://www.myarivon.in/faq",
  },
  openGraph: {
    title: "FAQ — Frequently Asked Questions | Arivon",
    description:
      "Everything you need to know about Arivon's free Anna University study materials, optional Google Sign-In, cloud-synced calculators, privacy, and live exam updates.",
    url: "https://www.myarivon.in/faq",
    siteName: "Arivon",
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "FAQ — Arivon Anna University Study Hub",
    description:
      "No login required for downloads. Optional Google sign-in for cloud-synced GPA/CGPA/Attendance, bookmarks & real-time exam alerts.",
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
    id: "new-site-trust",
    category: "General",
    question: "Arivon is a new website — is it reliable and actively maintained?",
    answer:
      "Yes! Even though Arivon is a newer platform, it is built carefully for Anna University students and actively updated — with verified previous year question papers sorted by newest Exam Period, direct official CAC syllabus PDFs, clean ad-light pages, dark mode, fast mobile tools, a Student Forum, and a companion Android app.",
  },
  {
    id: "realtime-updates",
    category: "Resources",
    question: "Where can I check real-time Anna University results, circulars, and exam updates?",
    answer:
      "Visit the Live Updates page (/updates) for real-time Anna University exam news, result alerts, official circulars, internal marks, and important announcements. Arivon also shows live toast alerts while you browse the site and sends push notifications on the Android app.",
  },
  {
    id: "login-optional",
    category: "Account",
    question: "Do I need to sign in to download question papers, syllabus, or use calculators?",
    answer:
      "No. Signing in with Google is 100% optional and never blocks normal usage. You can browse and download all question papers, lecture notes, R2025/R2021/R2017 syllabus PDFs, read articles, and use every calculator without creating an account.",
  },
  {
    id: "cloud-sync-benefits",
    category: "Account",
    question: "Why is optional Google Sign-In useful?",
    answer:
      "When you choose to sign in with Google, you can save your GPA/CGPA and attendance to the cloud so you can access and update them from any device (phone, tablet, or laptop). You can also bookmark subjects, view your activity log, save your branch, and ask or reply to questions in the Student Forum.",
  },
  {
    id: "data-privacy",
    category: "Account",
    question: "Does Arivon use, sell, or misuse my personal data?",
    answer:
      "No. We never sell or misuse your personal data, and we never store any passwords because sign-in uses Google OAuth only. You can export a JSON copy of your account data anytime from /profile, or deactivate your account (deactivated accounts are automatically deleted after 30 days unless you sign back in).",
  },
  {
    id: "departments-covered",
    category: "Resources",
    question: "Which engineering departments and regulations are supported?",
    answer:
      "Arivon covers CSE, ECE, EEE, MECH, CIVIL, IT, AI & DS, and Cyber Security engineering branches, organized semester by semester across Regulations 2025, 2021, and 2017. You can also download full official syllabus PDFs on /syllabus/r2025, /syllabus/r2021, and /syllabus/r2017.",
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
      "If you use the tools without signing in, everything stays strictly in your browser. If you sign in optionally with Google and click Save to Profile, your CGPA and attendance are securely synced to the cloud so you can continue calculating from any device.",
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

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://www.myarivon.in" },
      { "@type": "ListItem", position: 2, name: "FAQ", item: "https://www.myarivon.in/faq" },
    ],
  }

  return (
    <main className="relative min-h-[70vh] bg-white dark:bg-[#0F0F0F] transition-colors duration-200 overflow-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([faqSchema, breadcrumbSchema]),
        }}
      />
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
    </main>
  )
}
