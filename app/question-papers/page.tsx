// app/question-papers/page.tsx
import QPSearchTable from "@/components/question-papers/QPSearchTable"
import type { Metadata } from "next"
import { searchQuestionPapers, looksLikeSubjectCode } from "@/lib/documents"

// Keep this identical to the SITE_URL used in app/question-papers/[slug]/page.tsx
const SITE_URL = "https://www.myarivon.in"

type Props = {
  searchParams: Promise<{ search?: string; page?: string }>
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const params = await searchParams
  const search = params?.search?.trim()
  const parsedPage = parseInt(params?.page || "1", 10)
  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1

  if (search) {
    // Quick, cheap check of result count so we don't index thin/zero-result
    // or messy free-text queries — only clean subject-code or well-matched
    // searches with real results earn an indexable URL.
    const { pagination } = await searchQuestionPapers({ query: search, page: 1, limit: 1 })
    const hasResults = pagination.totalDocuments > 0
    const isCleanQuery = looksLikeSubjectCode(search) || pagination.totalDocuments >= 2
    const shouldIndex = hasResults && isCleanQuery && page === 1

    const title =
      page > 1
        ? `${search} Question Paper (Page ${page}) - Anna University | Arivon`
        : `${search} Question Paper - Anna University | Arivon`
    const description =
      page > 1
        ? `Page ${page} of ${search} previous year question papers and exam papers for Anna University Regulation 2021 students.`
        : `Download ${search} previous year question papers, exam papers for Anna University Regulation 2021 students. Free PDF download.`

    return {
      title,
      description,
      alternates: {
        canonical: `${SITE_URL}/question-papers?search=${encodeURIComponent(search)}`,
      },
      robots: shouldIndex ? { index: true, follow: true } : { index: false, follow: true },
    }
  }

  const isFirstPage = page === 1
  const title = isFirstPage
    ? "Anna University Question Papers - All Departments | Arivon"
    : `Anna University Question Papers (Page ${page}) | Arivon`
  const description = isFirstPage
    ? "Download Anna University previous year question papers for CSE, ECE, EEE, Mech, Civil and more. Semester-wise, subject-wise, all regulations. Free PDF download."
    : `Browse page ${page} of Anna University previous year question papers across all departments, semesters, and regulations.`
  const canonicalUrl = isFirstPage
    ? `${SITE_URL}/question-papers`
    : `${SITE_URL}/question-papers?page=${page}`

  return {
    title,
    description,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      type: "website",
    },
  }
}

export default async function QuestionPapersPage({ searchParams }: Props) {
  const params = await searchParams
  const search = params?.search?.trim() || ""
  const page = parseInt(params?.page || "1", 10)

  // Fetch the first page of results on the server so Googlebot (and users on
  // slow connections) get real content in the initial HTML instead of a
  // loading skeleton. QPSearchTable hydrates from this and takes over
  // client-side for subsequent searches/pagination.
  const initial = await searchQuestionPapers({ query: search, page, limit: 10 })

  return (
    <div className="relative min-h-[70vh] bg-white dark:bg-[#0F0F0F] transition-colors duration-200 overflow-hidden">
      {/* Subtle top radial glow */}
      <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-72 w-[48rem] rounded-full bg-gradient-to-tr from-indigo-500/10 via-violet-500/10 to-sky-500/5 dark:from-indigo-500/15 dark:via-violet-500/10 dark:to-sky-500/5 blur-3xl" />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-12 sm:pt-32 sm:pb-16 space-y-8">
        {/* Page Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-500/30">
            Question Bank
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-gray-50 tracking-tight">
            {search ? (
              <>
                <span className="text-indigo-600 dark:text-indigo-400">{search}</span>{" "}
                Question Papers
              </>
            ) : (
              "Anna University Question Papers"
            )}
          </h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 leading-relaxed">
            Search previous semester exam papers by subject name or code and
            download verified PDFs for free.
          </p>
        </div>

        <QPSearchTable
          initialQuery={search}
          initialPage={initial.pagination.currentPage}
          initialDocuments={initial.documents}
          initialPagination={initial.pagination}
        />

        {/* Structured data: real content now, since it's server-rendered */}
        {initial.documents.length > 0 && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "ItemList",
                itemListElement: initial.documents.slice(0, 10).map((doc: any, i: number) => ({
                  "@type": "ListItem",
                  position: i + 1,
                  url: `${SITE_URL}/question-papers/${doc.slug}`,
                  name: `${doc.subject_name} (${doc.code}) - ${doc.exam_period}`,
                })),
              }),
            }}
          />
        )}
      </div>
    </div>
  )
}