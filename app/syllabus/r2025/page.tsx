import type { Metadata } from "next"
import Link from "next/link"
import { BookOpen, CheckCircle2 } from "lucide-react"
import { SITE_URL } from "@/config/site"
import {
  R2025SyllabusClient,
  type R2025Program,
} from "@/components/syllabus/R2025SyllabusClient"

export const metadata: Metadata = {
  title: "Anna University Regulation 2025 Syllabus (UG PDF Download) | Arivon",
  description:
    "Download official Anna University Regulation 2025 (R2025) UG syllabus PDFs for CSE, IT, ECE, EEE, AI & DS, AI & ML, Data Science, Cyber Security, Mechanical, Civil, and other engineering degrees. Direct CAC links for 2025–2028 batch.",
  keywords: [
    "Anna University Regulation 2025 syllabus",
    "R2025 syllabus PDF download",
    "Anna University R2025 CSE syllabus",
    "Anna University R2025 IT syllabus",
    "Anna University R2025 ECE syllabus",
    "Anna University R2025 EEE syllabus",
    "Anna University R2025 AI and DS syllabus",
    "Anna University R2025 Mechanical syllabus",
    "Anna University R2025 Civil syllabus",
    "CAC Anna University R2025 PDF",
  ],
  robots: { index: true, follow: true },
  alternates: {
    canonical: `${SITE_URL}/syllabus/r2025`,
  },
  openGraph: {
    title: "Anna University Regulation 2025 Syllabus PDF Download | Arivon",
    description:
      "Direct official Anna University CAC syllabus PDF links for Regulation 2025 B.E. & B.Tech engineering programs (2025 batch onwards).",
    url: `${SITE_URL}/syllabus/r2025`,
    siteName: "Arivon",
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Anna University Regulation 2025 Syllabus PDFs | Arivon",
    description:
      "Official direct PDF downloads for Anna University R2025 CSE, IT, ECE, EEE, AI & DS, MECH, and CIVIL syllabus.",
  },
}

const R2025_PROGRAMS: R2025Program[] = [
  {
    id: "cse",
    degree: "B.E.",
    shortCode: "CSE",
    name: "Computer Science and Engineering",
    group: "computing",
    pdfUrl: "https://cac.annauniv.edu/aidetails/afug_2025_fu/CSIE/BE%20CSE.pdf",
    departmentSlug: "cse",
    iconName: "Laptop",
  },
  {
    id: "it",
    degree: "B.Tech.",
    shortCode: "IT",
    name: "Information Technology",
    group: "computing",
    pdfUrl:
      "https://cac.annauniv.edu/aidetails/afug_2025_fu/CSIE/B.Tech.%20IT%20.pdf",
    departmentSlug: "it",
    iconName: "Globe",
  },
  {
    id: "aids",
    degree: "B.Tech.",
    shortCode: "AI & DS",
    name: "Artificial Intelligence and Data Science",
    group: "computing",
    pdfUrl:
      "https://cac.annauniv.edu/aidetails/afug_2025_fu/CSIE/B.Tech.%20AI%20and%20DS.pdf",
    departmentSlug: "aids",
    iconName: "Brain",
  },
  {
    id: "aiml",
    degree: "B.E.",
    shortCode: "AI & ML",
    name: "CSE (Artificial Intelligence & Machine Learning)",
    group: "computing",
    pdfUrl:
      "https://cac.annauniv.edu/aidetails/afug_2025_fu/CSIE/B.E.%20CSE%20(AI%20&%20ML).pdf",
    departmentSlug: "aids",
    iconName: "Brain",
  },
  {
    id: "cseds",
    degree: "B.E.",
    shortCode: "CSE (DS)",
    name: "CSE (Data Science)",
    group: "computing",
    pdfUrl:
      "https://cac.annauniv.edu/aidetails/afug_2025_fu/CSIE/B.E.%20CSE%20(DS).pdf",
    departmentSlug: "cse",
    iconName: "Database",
  },
  {
    id: "cyber",
    degree: "B.E.",
    shortCode: "CYBER",
    name: "CSE (Cyber Security)",
    group: "computing",
    pdfUrl:
      "https://cac.annauniv.edu/aidetails/afug_2025_fu/CSIE/B.E.CSE%20(Cyber%20Sec).pdf",
    departmentSlug: "cyber",
    iconName: "Shield",
  },
  {
    id: "ece",
    degree: "B.E.",
    shortCode: "ECE",
    name: "Electronics and Communication Engineering",
    group: "circuit",
    pdfUrl: "https://cac.annauniv.edu/aidetails/afug_2025_fu/ECE/B.E%20ECE.pdf",
    departmentSlug: "ece",
    iconName: "Cpu",
  },
  {
    id: "eee",
    degree: "B.E.",
    shortCode: "EEE",
    name: "Electrical and Electronics Engineering",
    group: "circuit",
    pdfUrl:
      "https://cac.annauniv.edu/aidetails/afug_2025_fu/EEE/B.E.%20EEE.pdf",
    departmentSlug: "eee",
    iconName: "Zap",
  },
  {
    id: "mech",
    degree: "B.E.",
    shortCode: "MECH",
    name: "Mechanical Engineering",
    group: "core",
    pdfUrl:
      "https://cac.annauniv.edu/aidetails/afug_2025_fu/Mech/B.E.%20Mechanical%20Engineering.pdf",
    departmentSlug: "mech",
    iconName: "Settings",
  },
  {
    id: "civil",
    degree: "B.E.",
    shortCode: "CIVIL",
    name: "Civil Engineering",
    group: "core",
    pdfUrl:
      "https://cac.annauniv.edu/aidetails/afug_2025_fu/Civil/B.E.%20Civil%20Engineering%20.pdf",
    departmentSlug: "civil",
    iconName: "Building",
  },
]

const OTHER_DEGREES_URL =
  "https://cac.annauniv.edu/aidetails/ai_ug_cands_2025ft.html"

export default function R2025SyllabusPage() {
  return (
    <main className="min-h-screen bg-[#F5F6FA] dark:bg-[#0B0B0D] pb-16 transition-colors duration-200">
      {/* Banner Header */}
      <section className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 text-white pt-28 pb-16 sm:pt-32 sm:pb-20 px-4 sm:px-6 overflow-hidden">
        <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-64 w-[44rem] rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="relative z-10 max-w-4xl mx-auto text-center space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-indigo-500/20 text-indigo-200 border border-indigo-400/30">
            <BookOpen className="h-3.5 w-3.5" />
            <span>Regulation 2025 · Official CAC PDFs</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Anna University R2025 UG Syllabus
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Direct official curriculum &amp; syllabus PDF downloads for Anna
            University Regulation 2025 (2025–2028 batch) B.E. and B.Tech
            engineering branches.
          </p>
          <div className="inline-flex p-1 rounded-full bg-white/10 border border-white/15 mt-2">
            <Link href="/syllabus/r2025" className="px-4 py-1.5 rounded-full text-xs font-bold bg-white text-slate-900 shadow-xs">
              R2025
            </Link>
            <Link href="/syllabus/r2021" className="px-4 py-1.5 rounded-full text-xs font-semibold text-slate-200 hover:text-white transition-colors">
              R2021
            </Link>
            <Link href="/syllabus/r2017" className="px-4 py-1.5 rounded-full text-xs font-semibold text-slate-200 hover:text-white transition-colors">
              R2017
            </Link>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="relative z-20 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 sm:-mt-10 space-y-10">
        <R2025SyllabusClient
          programs={R2025_PROGRAMS}
          otherDegreesUrl={OTHER_DEGREES_URL}
        />

        {/* Quick Info Box */}
        <section className="max-w-4xl mx-auto p-5 rounded-2xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#141417] space-y-3">
          <h2 className="text-base font-bold text-gray-900 dark:text-white">
            About Regulation 2025 Syllabus
          </h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm text-gray-600 dark:text-gray-400">
            {[
              "Applies to Anna University affiliated colleges (2025 batch onwards)",
              "Official PDFs linked directly from cac.annauniv.edu",
              "Includes complete 8-semester curriculum, credits & unit-wise syllabus",
              "Updated as new branch revisions are published by CAC",
            ].map((point) => (
              <li key={point} className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Rich Structured Data: BreadcrumbList + ItemList + FAQPage */}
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
                  name: "R2025 Syllabus",
                  item: `${SITE_URL}/syllabus/r2025`,
                },
              ],
            },
            {
              "@context": "https://schema.org",
              "@type": "ItemList",
              name: "Anna University Regulation 2025 UG Syllabus PDFs",
              numberOfItems: R2025_PROGRAMS.length,
              itemListElement: R2025_PROGRAMS.map((p, idx) => ({
                "@type": "ListItem",
                position: idx + 1,
                name: `${p.degree} ${p.name} (${p.shortCode}) R2025 Syllabus PDF`,
                url: p.pdfUrl,
              })),
            },
            {
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: [
                {
                  "@type": "Question",
                  name: "Who does Anna University Regulation 2025 apply to?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "Regulation 2025 applies to B.E. and B.Tech students admitted from the 2025 academic year onwards at Anna University affiliated engineering colleges.",
                  },
                },
                {
                  "@type": "Question",
                  name: "Are these official Anna University R2025 syllabus PDFs?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "Yes. Every PDF button links directly to the official Centre for Academic Courses (cac.annauniv.edu) syllabus file.",
                  },
                },
              ],
            },
          ]),
        }}
      />
    </main>
  )
}
