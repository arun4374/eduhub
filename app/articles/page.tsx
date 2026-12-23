import { getArticles } from "@/lib/articles"
import type { Metadata } from "next"
import Link from "next/link"
import { format } from "date-fns"
import { ChevronLeft, ChevronRight, Eye, Flame, ArrowUpRight } from "lucide-react"
import { AdSlot } from "@/components/shared/AdSlot"
import { SITE_URL } from "@/config/site"

type ArticlesPageProps = {
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>
}

export async function generateMetadata({
  searchParams,
}: ArticlesPageProps): Promise<Metadata> {
  const resolvedSearchParams = await searchParams
  const pageRaw = resolvedSearchParams?.page
  const pageNumber = Array.isArray(pageRaw) ? pageRaw[0] : pageRaw
  const parsedPage = parseInt(pageNumber ?? "1", 10)
  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1

  const isFirstPage = page === 1
  const title = isFirstPage
    ? "Articles & Exam Guides - Arivon"
    : `Articles & Exam Guides (Page ${page}) - Arivon`
  const description = isFirstPage
    ? "Helpful articles and guides for Anna University students on exam preparation, projects, and career advice."
    : `Browse page ${page} of Anna University study guides, exam preparation tips, and career articles on Arivon.`
  const canonicalUrl = isFirstPage
    ? `${SITE_URL}/articles`
    : `${SITE_URL}/articles?page=${page}`

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      type: "website",
    },
  }
}

function formatViews(views: number): string {
  if (views >= 1_000_000) return `${(views / 1_000_000).toFixed(1)}m`
  if (views >= 1_000) return `${(views / 1_000).toFixed(1)}k`
  return `${views}`
}

function placeholderGradient(title: string): string {
  const gradients = [
    "from-indigo-500 to-violet-600",
    "from-rose-500 to-orange-500",
    "from-emerald-500 to-teal-600",
    "from-sky-500 to-indigo-600",
    "from-amber-500 to-rose-500",
  ]
  const index = title.charCodeAt(0) % gradients.length
  return gradients[index]
}

export default async function ArticlesPage({ searchParams }: ArticlesPageProps) {
  const resolvedSearchParams = await searchParams
  const pageRaw = resolvedSearchParams?.page
  const pageNumber = Array.isArray(pageRaw) ? pageRaw[0] : pageRaw

  const parsedPage = parseInt(pageNumber ?? "1", 10)
  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1

  const { articles, pagination } = await getArticles({ page, limit: 10 })

  const sortedByViews = [...articles].sort((a, b) => b.views - a.views)
  const featured = page === 1 ? sortedByViews[0] : null
  const rest = featured ? articles.filter((a) => a._id !== featured._id) : articles
  const trending = sortedByViews.slice(0, 5)

  return (
    <main className="relative min-h-[70vh] bg-white dark:bg-[#0F0F0F] transition-colors duration-200 overflow-hidden">
      {/* Subtle top radial glow */}
      <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-72 w-[48rem] rounded-full bg-gradient-to-tr from-indigo-500/10 via-violet-500/10 to-sky-500/5 dark:from-indigo-500/15 dark:via-violet-500/10 dark:to-sky-500/5 blur-3xl" />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-12 sm:pt-32 sm:pb-16">
        {/* Header */}
        <div className="space-y-3 mb-10">
          <div className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-500/30">
            Articles &amp; Guides
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-gray-50 tracking-tight">
            Study Guides &amp; Updates
          </h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 max-w-xl leading-relaxed">
            Practical tips, exam strategies, project ideas, and official updates
            for Anna University students.
          </p>
        </div>

        {articles.length === 0 ? (
          <div className="text-center py-20 border border-dashed border-gray-300 dark:border-zinc-800 rounded-3xl bg-gray-50/70 dark:bg-[#161618]">
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
              No articles found.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main feed */}
            <div className="lg:col-span-2 space-y-6">
              {/* Featured post */}
              {featured && (
                <Link href={`/articles/${featured.slug}`} className="group block">
                  <article className="relative rounded-3xl overflow-hidden border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] hover:border-indigo-300 dark:hover:border-indigo-500/50 hover:shadow-xl hover:shadow-gray-900/5 dark:hover:shadow-black/40 hover:-translate-y-0.5 transition-all duration-300">
                    <div className="relative h-56 sm:h-72 w-full overflow-hidden">
                      {featured.coverImage ? (
                        <img
                          src={featured.coverImage}
                          alt={featured.title}
                          className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                          loading="lazy"
                        />
                      ) : (
                        <div
                          className={`h-full w-full bg-gradient-to-br ${placeholderGradient(
                            featured.title
                          )} flex items-center justify-center`}
                        >
                          <span className="text-white/90 text-6xl font-bold">
                            {featured.title.charAt(0)}
                          </span>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                      <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500 text-white text-[11px] font-bold uppercase tracking-wide shadow-sm">
                        <Flame className="h-3.5 w-3.5" />
                        Most read
                      </div>
                    </div>

                    <div className="p-6">
                      <div className="flex items-center gap-x-2.5 text-xs text-gray-500 dark:text-gray-400 mb-2">
                        <span>
                          {format(new Date(featured.publishedAt), "MMMM d, yyyy")}
                        </span>
                        <span className="text-gray-300 dark:text-zinc-700">•</span>
                        <span className="inline-flex items-center gap-1">
                          <Eye className="h-3.5 w-3.5" />
                          {formatViews(featured.views)} views
                        </span>
                      </div>

                      <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900 dark:text-gray-50 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                        {featured.title}
                      </h2>
                      <p className="mt-2.5 text-sm sm:text-base text-gray-600 dark:text-gray-400 line-clamp-2 leading-relaxed">
                        {featured.excerpt}
                      </p>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap gap-1.5">
                          {featured.tags.slice(0, 3).map((tag) => (
                            <span
                              key={tag}
                              className="px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 text-xs font-medium"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                          Read guide
                          <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </span>
                      </div>
                    </div>
                  </article>
                </Link>
              )}

              {/* Feed list */}
              <div className="space-y-3.5">
                {rest.map((article, index) => (
                  <div key={article._id} className="space-y-3.5">
                    <Link
                      href={`/articles/${article.slug}`}
                      className="group block"
                    >
                      <article className="flex gap-4 sm:gap-5 p-4 sm:p-5 rounded-2xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] hover:border-indigo-300 dark:hover:border-indigo-500/50 hover:shadow-lg hover:shadow-gray-900/5 dark:hover:shadow-black/30 hover:-translate-y-0.5 transition-all duration-200">
                        <div className="relative shrink-0 h-24 w-24 sm:h-28 sm:w-28 rounded-xl overflow-hidden bg-gray-100 dark:bg-zinc-900">
                          {article.coverImage ? (
                            <img
                              src={article.coverImage}
                              alt={article.title}
                              className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                              loading="lazy"
                            />
                          ) : (
                            <div
                              className={`h-full w-full bg-gradient-to-br ${placeholderGradient(
                                article.title
                              )} flex items-center justify-center`}
                            >
                              <span className="text-white/90 text-2xl font-bold">
                                {article.title.charAt(0)}
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="min-w-0 flex-1 flex flex-col justify-between">
                          <div>
                            <div className="flex items-center gap-x-2 text-xs text-gray-500 dark:text-gray-400 mb-1.5">
                              <span>
                                {format(new Date(article.publishedAt), "MMM d, yyyy")}
                              </span>
                              <span className="text-gray-300 dark:text-zinc-700">
                                •
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <Eye className="h-3 w-3" />
                                {formatViews(article.views)}
                              </span>
                            </div>
                            <h3 className="text-base sm:text-lg font-bold tracking-tight text-gray-900 dark:text-gray-50 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-2">
                              {article.title}
                            </h3>
                            <p className="mt-1 text-xs sm:text-sm text-gray-500 dark:text-gray-400 line-clamp-1 sm:line-clamp-2">
                              {article.excerpt}
                            </p>
                          </div>

                          {article.tags.length > 0 && (
                            <div className="mt-2.5 flex flex-wrap gap-1.5">
                              {article.tags.slice(0, 2).map((tag) => (
                                <span
                                  key={tag}
                                  className="px-2 py-0.5 rounded-full bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-gray-400 text-[11px] font-medium"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </article>
                    </Link>

                    {/* Optional In-Feed Ad Card after the 3rd article */}
                    {index === 2 && (
                      <AdSlot
                        slot={process.env.NEXT_PUBLIC_AD_SLOT_ARTICLES_INFEED}
                        variant="in-article"
                      />
                    )}
                  </div>
                ))}
              </div>

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="flex items-center justify-between border-t border-gray-200 dark:border-zinc-800 pt-6">
                  <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 font-mono">
                    Page{" "}
                    <span className="font-semibold text-gray-900 dark:text-gray-100">
                      {pagination.currentPage}
                    </span>{" "}
                    of{" "}
                    <span className="font-semibold text-gray-900 dark:text-gray-100">
                      {pagination.totalPages}
                    </span>
                  </p>
                  <div className="flex items-center gap-2">
                    {pagination.currentPage > 1 ? (
                      <Link
                        href={`/articles?page=${pagination.currentPage - 1}`}
                        className="inline-flex items-center px-3.5 py-2 border border-gray-200 dark:border-zinc-800 text-xs sm:text-sm font-medium rounded-xl text-gray-700 dark:text-gray-300 bg-white dark:bg-[#161618] hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                      >
                        <ChevronLeft className="h-4 w-4 mr-1" />
                        Prev
                      </Link>
                    ) : (
                      <span className="inline-flex items-center px-3.5 py-2 border border-gray-100 dark:border-zinc-800/60 text-xs sm:text-sm font-medium rounded-xl text-gray-300 dark:text-zinc-600 bg-gray-50 dark:bg-zinc-900/40 cursor-not-allowed">
                        <ChevronLeft className="h-4 w-4 mr-1" />
                        Prev
                      </span>
                    )}
                    {pagination.currentPage < pagination.totalPages ? (
                      <Link
                        href={`/articles?page=${pagination.currentPage + 1}`}
                        className="inline-flex items-center px-3.5 py-2 border border-gray-200 dark:border-zinc-800 text-xs sm:text-sm font-medium rounded-xl text-gray-700 dark:text-gray-300 bg-white dark:bg-[#161618] hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                      >
                        Next
                        <ChevronRight className="h-4 w-4 ml-1" />
                      </Link>
                    ) : (
                      <span className="inline-flex items-center px-3.5 py-2 border border-gray-100 dark:border-zinc-800/60 text-xs sm:text-sm font-medium rounded-xl text-gray-300 dark:text-zinc-600 bg-gray-50 dark:bg-zinc-900/40 cursor-not-allowed">
                        Next
                        <ChevronRight className="h-4 w-4 ml-1" />
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <aside className="lg:col-span-1 flex flex-col gap-6">
              <div className="rounded-3xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] p-6">
                <div className="flex items-center gap-2 pb-4 mb-4 border-b border-gray-100 dark:border-zinc-800/80">
                  <Flame className="h-4 w-4 text-amber-500" />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300">
                    Trending now
                  </h3>
                </div>
                <ol className="space-y-4">
                  {trending.map((article, i) => (
                    <li key={article._id}>
                      <Link
                        href={`/articles/${article.slug}`}
                        className="group flex gap-3 items-start"
                      >
                        <span className="shrink-0 w-5 text-base font-extrabold text-gray-300 dark:text-zinc-700 group-hover:text-indigo-500 transition-colors tabular-nums">
                          {i + 1}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-gray-800 dark:text-gray-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-2 leading-snug">
                            {article.title}
                          </p>
                          <p className="mt-1 inline-flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                            <Eye className="h-3 w-3" />
                            {formatViews(article.views)} views
                          </p>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Stacked Sidebar Ad Slots (fills sidebar down to the end of the feed) */}
              <AdSlot
                slot={process.env.NEXT_PUBLIC_AD_SLOT_ARTICLES_SIDEBAR}
                variant="rectangle"
              />
              {rest.length >= 2 && (
                <AdSlot
                  slot={
                    process.env.NEXT_PUBLIC_AD_SLOT_ARTICLES_SIDEBAR_2 ||
                    process.env.NEXT_PUBLIC_AD_SLOT_ARTICLES_SIDEBAR
                  }
                  variant="rectangle"
                />
              )}
              {rest.length >= 5 && (
                <div className="lg:sticky lg:top-24">
                  <AdSlot
                    slot={
                      process.env.NEXT_PUBLIC_AD_SLOT_ARTICLES_SIDEBAR_3 ||
                      process.env.NEXT_PUBLIC_AD_SLOT_ARTICLES_SIDEBAR
                    }
                    variant="rectangle"
                  />
                </div>
              )}
            </aside>
          </div>
        )}
      </div>
    </main>
  )
}
