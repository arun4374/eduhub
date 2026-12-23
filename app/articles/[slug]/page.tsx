import { findArticleBySlug, getArticles } from "@/lib/articles"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { format } from "date-fns"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import Link from "next/link"
import {
  ArrowLeft,
  Calendar,
  Clock,
  Download,
  ExternalLink,
  Eye,
} from "lucide-react"
import { ShareButton } from "@/components/articles/ShareButton"
import { AdSlot } from "@/components/shared/AdSlot"

type ArticlePageProps = {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  const { pagination } = await getArticles({ limit: 1 })
  const { articles } = await getArticles({ limit: pagination.totalArticles || 1 })
  return articles.map((article) => ({
    slug: article.slug,
  }))
}

const SITE_URL = "https://www.myarivon.in"

function formatViews(views: number): string {
  if (views >= 1_000_000) return `${(views / 1_000_000).toFixed(1)}m`
  if (views >= 1_000) return `${(views / 1_000).toFixed(1)}k`
  return `${views}`
}

function estimateReadingTime(markdown: string): number {
  const words = markdown.trim().split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / 200))
}

export async function generateMetadata({
  params,
}: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params
  const article = await findArticleBySlug(slug)

  if (!article) {
    return {
      title: "Article Not Found | Arivon",
      robots: { index: false, follow: true },
    }
  }

  const articleUrl = `${SITE_URL}/articles/${article.slug}`
  const title = article.metaTitle || `${article.title} | Arivon`
  const description =
    article.metaDescription ||
    article.excerpt ||
    `Read ${article.title} on Arivon — exam guides and study resources for Anna University students.`

  return {
    title,
    description,
    alternates: {
      canonical: articleUrl,
    },
    openGraph: {
      title,
      description,
      url: articleUrl,
      siteName: "Arivon",
      type: "article",
      publishedTime: article.publishedAt,
      authors: [article.author.name],
      tags: article.tags,
      images: article.coverImage
        ? [
            {
              url: article.coverImage,
              width: 1200,
              height: 630,
              alt: article.title,
            },
          ]
        : undefined,
    },
    twitter: {
      card: article.coverImage ? "summary_large_image" : "summary",
      title: article.metaTitle,
      description: article.metaDescription,
      images: article.coverImage ? [article.coverImage] : undefined,
    },
  }
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params
  const article = await findArticleBySlug(slug)

  if (!article) {
    notFound()
  }

  const readingTime = estimateReadingTime(article.content_markdown || "")

  return (
    <main className="relative min-h-[70vh] bg-white dark:bg-[#0F0F0F] transition-colors duration-200 overflow-hidden">
      {/* Subtle top radial glow */}
      <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-72 w-[48rem] rounded-full bg-gradient-to-tr from-indigo-500/10 via-violet-500/10 to-sky-500/5 dark:from-indigo-500/15 dark:via-violet-500/10 dark:to-sky-500/5 blur-3xl" />

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-10 sm:pt-32 sm:pb-14 space-y-8">
        {/* Back Link */}
        <div>
          <Link
            href="/articles"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 text-gray-700 dark:text-gray-300 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to all articles</span>
          </Link>
        </div>

        {/* Article Header */}
        <header className="space-y-5">
          {article.tags?.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {article.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-500/30"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          <h1 className="text-3xl sm:text-4xl md:text-[2.6rem] font-extrabold tracking-tight leading-[1.15] text-gray-900 dark:text-gray-50">
            {article.title}
          </h1>

          {article.excerpt && (
            <p className="text-base sm:text-lg text-gray-600 dark:text-gray-400 leading-relaxed max-w-3xl">
              {article.excerpt}
            </p>
          )}

          {/* Author & Meta Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 pb-2 border-y border-gray-200/80 dark:border-zinc-800/80 py-4">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm text-gray-500 dark:text-gray-400">
              <div className="flex items-center gap-2.5">
                <img
                  src={article.author.avatarUrl}
                  alt={article.author.name}
                  className="h-8 w-8 rounded-full bg-gray-200 dark:bg-zinc-800 object-cover ring-1 ring-gray-200 dark:ring-zinc-700"
                />
                <span className="font-semibold text-gray-900 dark:text-gray-100">
                  {article.author.name}
                </span>
              </div>
              <span className="hidden sm:inline text-gray-300 dark:text-zinc-700">
                •
              </span>
              <time
                dateTime={article.publishedAt}
                className="inline-flex items-center gap-1.5"
              >
                <Calendar className="h-3.5 w-3.5" />
                {format(new Date(article.publishedAt), "MMMM d, yyyy")}
              </time>
              <span className="hidden sm:inline text-gray-300 dark:text-zinc-700">
                •
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" />
                {readingTime} min read
              </span>
              {typeof article.views === "number" && (
                <>
                  <span className="hidden sm:inline text-gray-300 dark:text-zinc-700">
                    •
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Eye className="h-3.5 w-3.5" />
                    {formatViews(article.views)} views
                  </span>
                </>
              )}
            </div>

            <ShareButton title={article.title} slug={article.slug} />
          </div>
        </header>

        {/* Optional Cover Image */}
        {article.coverImage && (
          <div className="relative overflow-hidden rounded-3xl border border-gray-200 dark:border-zinc-800 bg-gray-100 dark:bg-zinc-900 shadow-sm">
            <img
              src={article.coverImage}
              alt={article.title}
              className="w-full max-h-[440px] object-cover"
            />
          </div>
        )}

        {/* Reading Surface */}
        <article className="p-6 sm:p-10 rounded-3xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] shadow-sm">
          <div className="prose prose-indigo prose-base sm:prose-lg dark:prose-invert max-w-none prose-headings:font-bold prose-headings:tracking-tight prose-p:leading-relaxed prose-a:font-semibold prose-a:no-underline hover:prose-a:underline prose-code:before:content-none prose-code:after:content-none prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded-md prose-code:bg-gray-100 dark:prose-code:bg-zinc-800">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                a: ({ node, href, ...props }) => {
                  if (href && href.toLowerCase().endsWith(".pdf")) {
                    return (
                      <a
                        href={href}
                        download
                        target="_blank"
                        rel="noopener noreferrer"
                        className="not-prose inline-flex items-center gap-2 px-4 py-2.5 my-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white font-semibold text-sm no-underline transition-colors shadow-sm"
                      >
                        <Download className="h-4 w-4 shrink-0" />
                        <span>{props.children}</span>
                      </a>
                    )
                  }
                  if (
                    href &&
                    (href.startsWith("http") || href.startsWith("//"))
                  ) {
                    return (
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        {...props}
                      >
                        {props.children}
                        <ExternalLink className="inline-block w-3.5 h-3.5 ml-1 opacity-70" />
                      </a>
                    )
                  }
                  if (href && href.startsWith("/")) {
                    return <Link href={href} {...props} />
                  }
                  return <a href={href} {...props} />
                },
                img: ({ node, ...props }) => (
                  <img
                    className="rounded-2xl border border-gray-200 dark:border-zinc-800"
                    {...props}
                  />
                ),
                blockquote: ({ node, ...props }) => (
                  <blockquote
                    className="not-italic rounded-r-2xl bg-indigo-50/50 dark:bg-indigo-500/10 border-l-4 border-indigo-500 dark:border-indigo-400 px-5 py-3 text-gray-700 dark:text-gray-300"
                    {...props}
                  />
                ),
              }}
            >
              {article.content_markdown}
            </ReactMarkdown>
          </div>
        </article>

        {/* Optional In-Article Ad Slot */}
        <AdSlot
          slot={process.env.NEXT_PUBLIC_AD_SLOT_ARTICLE_BOTTOM}
          variant="in-article"
        />

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 text-xs sm:text-sm">
          <Link
            href="/articles"
            className="inline-flex items-center gap-1.5 font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>More articles &amp; guides</span>
          </Link>
          <Link
            href={`/report?from=/articles/${article.slug}`}
            className="text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
          >
            Found an error in this article? Report it
          </Link>
        </div>
      </div>

      {/* Article JSON-LD for Google & AI Search */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Article",
            headline: article.title,
            description: article.metaDescription || article.excerpt,
            datePublished: article.publishedAt,
            image: article.coverImage
              ? article.coverImage.startsWith("http")
                ? article.coverImage
                : `${SITE_URL}${article.coverImage}`
              : undefined,
            author: {
              "@type": "Organization",
              name: article.author?.name || "Arivon Team",
            },
            publisher: {
              "@type": "Organization",
              name: "Arivon",
              logo: {
                "@type": "ImageObject",
                url: `${SITE_URL}/app_icon.png`,
              },
            },
            mainEntityOfPage: {
              "@type": "WebPage",
              "@id": `${SITE_URL}/articles/${article.slug}`,
            },
          }),
        }}
      />
    </main>
  )
}
