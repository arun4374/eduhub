import type { Metadata } from "next"
import Link from "next/link"
import { BookOpen, CheckCircle2 } from "lucide-react"
import { SITE_URL } from "@/config/site"
import {
  R2025SyllabusClient,
  type R2025Program,
} from "@/components/syllabus/R2025SyllabusClient"

export const metadata: Metadata = {
  title: "Anna University Regulation 2017 Syllabus (UG PDF Download) | Arivon",
  description:
    "Download Anna University Regulation 2017 (R2017) UG syllabus PDFs for CSE, IT, ECE, EEE, Civil, and other engineering degrees (2017–2020 batches).",
  keywords: [
    "Anna University Regulation 2017 syllabus",
    "R2017 syllabus PDF download",
    "Anna University R2017 CSE syllabus",
    "Anna University R2017 IT syllabus",
    "Anna University R2017 ECE syllabus",
    "Anna University R2017 EEE syllabus",
    "Anna University R2017 Civil syllabus",
  ],
  robots: { index: true, follow: true },
  alternates: {
    canonical: `${SITE_URL}/syllabus/r2017`,
  },
  openGraph: {
    title: "Anna University Regulation 2017 Syllabus PDF Download | Arivon",
    description:
      "Direct curriculum & syllabus PDF downloads for Anna University Regulation 2017 B.E. & B.Tech engineering programs (2017–2020 batches).",
    url: `${SITE_URL}/syllabus/r2017`,
    siteName: "Arivon",
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Anna University Regulation 2017 Syllabus PDFs | Arivon",
    description:
      "Direct PDF downloads for Anna University R2017 CSE, IT, ECE, EEE, and CIVIL syllabus.",
  },
}

const R2017_PROGRAMS: R2025Program[] = [
  {
    id: "cse",
    degree: "B.E.",
    shortCode: "CSE",
    name: "Computer Science and Engineering",
    group: "computing",
    pdfUrl: "https://m.stucor.in/files/uploads/01.B.E.%20CSE%20final.pdf",
    departmentSlug: "cse",
    iconName: "Laptop",
  },
  {
    id: "it",
    degree: "B.Tech.",
    shortCode: "IT",
    name: "Information Technology",
    group: "computing",
    pdfUrl: "https://m.stucor.in/files/uploads/02.%20B.TECH%20IT%20final.pdf",
    departmentSlug: "it",
    iconName: "Globe",
  },
  {
    id: "ece",
    degree: "B.E.",
    shortCode: "ECE",
    name: "Electronics and Communication Engineering",
    group: "circuit",
    pdfUrl: "https://m.stucor.in/files/uploads/03.%20B.E.%20ECE%20final.pdf",
    departmentSlug: "ece",
    iconName: "Cpu",
  },
  {
    id: "eee",
    degree: "B.E.",
    shortCode: "EEE",
    name: "Electrical and Electronics Engineering",
    group: "circuit",
    pdfUrl: "https://m.stucor.in/files/uploads/01.%20B.E.EEE.pdf",
    departmentSlug: "eee",
    iconName: "Zap",
  },
  {
    id: "civil",
    degree: "B.E.",
    shortCode: "CIVIL",
    name: "Civil Engineering",
    group: "core",
    pdfUrl: "https://m.stucor.in/files/uploads/01.B.E.Civil.pdf",
    departmentSlug: "civil",
    iconName: "Building",
  },
]

const OTHER_DEGREES_URL =
  "https://cac.annauniv.edu/aidetails/ai_ug_cands_2017ft.html"

export default function R2017SyllabusPage() {
  return (
    <main className="min-h-screen bg-[#F5F6FA] dark:bg-[#0B0B0D] pb-16 transition-colors duration-200">
      <section className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 text-white pt-28 pb-16 sm:pt-32 sm:pb-20 px-4 sm:px-6 overflow-hidden">
        <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-64 w-[44rem] rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="relative z-10 max-w-4xl mx-auto text-center space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-indigo-500/20 text-indigo-200 border border-indigo-400/30">
            <BookOpen className="h-3.5 w-3.5" />
            <span>Regulation 2017 · Direct PDFs</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Anna University R2017 UG Syllabus
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Direct curriculum &amp; syllabus PDF downloads for Anna University
            Regulation 2017 (2017–2020 batch) B.E. and B.Tech engineering branches.
          </p>
          <div className="inline-flex p-1 rounded-full bg-white/10 border border-white/15 mt-2">
            <Link href="/syllabus/r2025" className="px-4 py-1.5 rounded-full text-xs font-semibold text-slate-200 hover:text-white transition-colors">
              R2025
            </Link>
            <Link href="/syllabus/r2021" className="px-4 py-1.5 rounded-full text-xs font-semibold text-slate-200 hover:text-white transition-colors">
              R2021
            </Link>
            <Link href="/syllabus/r2017" className="px-4 py-1.5 rounded-full text-xs font-bold bg-white text-slate-900 shadow-xs">
              R2017
            </Link>
          </div>
        </div>
      </section>

      <div className="relative z-20 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 sm:-mt-10 space-y-10">
        <R2025SyllabusClient
          programs={R2017_PROGRAMS}
          otherDegreesUrl={OTHER_DEGREES_URL}
          regulationLabel="R2017"
        />

        <section className="max-w-4xl mx-auto p-5 rounded-2xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#141417] space-y-3">
          <h2 className="text-base font-bold text-gray-900 dark:text-white">
            About Regulation 2017 Syllabus
          </h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm text-gray-600 dark:text-gray-400">
            {[
              "Applies to Anna University affiliated colleges (2017–2020 batches)",
              "Includes complete 8-semester curriculum, credits & unit-wise syllabus",
              "Direct PDF download links without app redirect wrappers",
              "For Mechanical and other branches, open the official Other UG Degrees link above",
            ].map((point) => (
              <li key={point} className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </section>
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
                  name: "R2017 Syllabus",
                  item: `${SITE_URL}/syllabus/r2017`,
                },
              ],
            },
            {
              "@context": "https://schema.org",
              "@type": "ItemList",
              name: "Anna University Regulation 2017 UG Syllabus PDFs",
              numberOfItems: R2017_PROGRAMS.length,
              itemListElement: R2017_PROGRAMS.map((p, idx) => ({
                "@type": "ListItem",
                position: idx + 1,
                name: `${p.degree} ${p.name} (${p.shortCode}) R2017 Syllabus PDF`,
                url: p.pdfUrl,
              })),
            },
            {
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: [
                {
                  "@type": "Question",
                  name: "Who does Anna University Regulation 2017 apply to?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "Regulation 2017 applies to B.E. and B.Tech students admitted in the 2017, 2018, 2019, and 2020 batches at Anna University affiliated colleges.",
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
