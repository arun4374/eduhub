'use client'

import React, { useState, useEffect, useRef, useCallback } from "react"
import Link from "next/link"
import { useSearchParams, usePathname } from "next/navigation"
import {
  Search,
  Download,
  Inbox,
  ChevronLeft,
  ChevronRight,
  X,
  Loader2,
  Eye,
  FileText,
} from "lucide-react"
import type { Document } from "@/data/mock-documents"
import { Alertcard, type AlertType } from "@/components/ui/Alertcard"

type QPDocument = Document & { code?: string; slug?: string; subjectSlug?: string }

type Pagination = {
  currentPage?: number
  totalPages: number
  totalDocuments: number
}

type QPSearchTableProps = {
  initialQuery?: string
  initialPage?: number
  initialDocuments?: QPDocument[]
  initialPagination?: Pagination
}

const ROWS_PER_PAGE = 10
const DEBOUNCE_MS = 180
const POPULAR_CODES = ["CS3401", "EC3452", "MA3303", "EE3301", "CE3351"]

function slugifyPart(text: string): string {
  return text
    .trim()
    .replace(/[^a-zA-Z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
}

function formatSubjectName(raw?: string): string {
  if (!raw) return ""
  const romanNumerals = new Set(["i", "ii", "iii", "iv", "v", "vi"])
  return raw
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .map((word) => {
      if (romanNumerals.has(word)) return word.toUpperCase()
      return word.charAt(0).toUpperCase() + word.slice(1)
    })
    .join(" ")
}

function generateFallbackSlug(subjectName?: string, code?: string): string {
  const namePart = subjectName ? slugifyPart(subjectName) : ""
  const codePart = code ? code.toLowerCase().trim() : ""
  return [namePart, codePart].filter(Boolean).join("-")
}

function buildCacheKey(q: string, p: number): string {
  return `${q.trim().toLowerCase()}::${p}`
}

function getPageNumbers(current: number, total: number): (number | "...")[] {
  if (total <= 5) {
    return Array.from({ length: total }, (_, i) => i + 1)
  }
  const pages: (number | "...")[] = [1]
  if (current > 3) pages.push("...")

  const start = Math.max(2, current - 1)
  const end = Math.min(total - 1, current + 1)
  for (let i = start; i <= end; i++) pages.push(i)

  if (current < total - 2) pages.push("...")
  pages.push(total)
  return pages
}

function SearchTableContent({
  initialQuery = "",
  initialPage = 1,
  initialDocuments = [],
  initialPagination = { totalPages: 1, totalDocuments: 0 },
}: QPSearchTableProps) {
  const searchParams = useSearchParams()
  const pathname = usePathname()

  const urlSearch = searchParams.get("search") || ""
  const urlPage = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1)

  const [inputValue, setInputValue] = useState(initialQuery)
  const [query, setQuery] = useState(initialQuery)
  const [currentPage, setCurrentPage] = useState(initialPage)
  const [documents, setDocuments] = useState<QPDocument[]>(initialDocuments)
  const [pagination, setPagination] = useState<Pagination>(initialPagination)
  const [isLoading, setIsLoading] = useState(false)
  const [alert, setAlert] = useState<{ type: AlertType; message: string } | null>(null)

  const cacheRef = useRef<
    Map<string, { documents: QPDocument[]; pagination: Pagination }>
  >(new Map())
  const abortRef = useRef<AbortController | null>(null)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const seededRef = useRef(false)

  if (!seededRef.current && initialDocuments.length > 0) {
    cacheRef.current.set(buildCacheKey(initialQuery, initialPage), {
      documents: initialDocuments,
      pagination: initialPagination,
    })
    seededRef.current = true
  }

  const syncUrlWithoutReload = useCallback(
    (newQuery: string, newPage: number) => {
      if (typeof window === "undefined") return
      const params = new URLSearchParams()
      if (newQuery.trim()) params.set("search", newQuery.trim())
      if (newPage > 1) params.set("page", String(newPage))
      const qs = params.toString()
      const nextUrl = qs ? `${pathname}?${qs}` : pathname
      window.history.replaceState(null, "", nextUrl)
    },
    [pathname]
  )

  const fetchPage = useCallback(
    async (q: string, p: number, opts?: { prefetch?: boolean }) => {
      const key = buildCacheKey(q, p)
      const cached = cacheRef.current.get(key)
      if (cached) {
        if (!opts?.prefetch) {
          setDocuments(cached.documents)
          setPagination(cached.pagination)
          setIsLoading(false)
        }
        return cached
      }

      if (!opts?.prefetch) {
        abortRef.current?.abort()
        abortRef.current = new AbortController()
        setIsLoading(true)
      }

      const params = new URLSearchParams({
        search: q,
        page: String(p),
        limit: String(ROWS_PER_PAGE),
      })

      try {
        const res = await fetch(`/api/documents?${params.toString()}`, {
          signal: opts?.prefetch ? undefined : abortRef.current?.signal,
        })
        const result = await res.json()
        if (result?.success && result?.data) {
          const entry = {
            documents: result.data.documents as QPDocument[],
            pagination: result.data.pagination as Pagination,
          }
          cacheRef.current.set(key, entry)
          if (!opts?.prefetch) {
            setDocuments(entry.documents)
            setPagination(entry.pagination)
          }
          return entry
        }
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return null
        if (!opts?.prefetch) {
          console.error("Failed to fetch documents:", err)
        }
      } finally {
        if (!opts?.prefetch) {
          setIsLoading(false)
        }
      }
      return null
    },
    []
  )

  useEffect(() => {
    const total = Math.max(1, pagination.totalPages || 1)
    if (currentPage < total) {
      const nextKey = buildCacheKey(query, currentPage + 1)
      if (!cacheRef.current.has(nextKey)) {
        const timer = setTimeout(() => {
          fetchPage(query, currentPage + 1, { prefetch: true })
        }, 120)
        return () => clearTimeout(timer)
      }
    }
  }, [query, currentPage, pagination.totalPages, fetchPage])

  useEffect(() => {
    if (initialQuery !== urlSearch || initialPage !== urlPage) {
      setInputValue(urlSearch)
      setQuery(urlSearch)
      setCurrentPage(urlPage)
      fetchPage(urlSearch, urlPage)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
      abortRef.current?.abort()
    }
  }, [])

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setInputValue(value)

    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      setQuery(value)
      setCurrentPage(1)
      syncUrlWithoutReload(value, 1)
      fetchPage(value, 1)
    }, DEBOUNCE_MS)
  }

  const handleQuickSearch = (code: string) => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    setInputValue(code)
    setQuery(code)
    setCurrentPage(1)
    syncUrlWithoutReload(code, 1)
    fetchPage(code, 1)
  }

  const handleResetFilters = () => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    setInputValue("")
    setQuery("")
    setCurrentPage(1)
    syncUrlWithoutReload("", 1)
    fetchPage("", 1)
  }

  const handlePageChange = (newPage: number) => {
    const total = Math.max(1, pagination.totalPages || 1)
    const clamped = Math.max(1, Math.min(total, newPage))
    if (clamped === currentPage) return
    setCurrentPage(clamped)
    syncUrlWithoutReload(query, clamped)
    fetchPage(query, clamped)
  }

  const handleCopyCode = (code: string) => {
    if (!code || !navigator.clipboard) return
    navigator.clipboard.writeText(code).then(
      () => setAlert({ type: "success", message: `Copied "${code}"` }),
      () => setAlert({ type: "error", message: "Could not copy code" })
    )
  }

  const totalRows = pagination.totalDocuments
  const totalPages = Math.max(1, pagination.totalPages || 1)
  const startItem = totalRows === 0 ? 0 : (currentPage - 1) * ROWS_PER_PAGE + 1
  const endItem = Math.min(currentPage * ROWS_PER_PAGE, totalRows)
  const pageNumbers = getPageNumbers(currentPage, totalPages)

  return (
    <>
      <div className="rounded-2xl border border-gray-200/90 dark:border-zinc-800 bg-white dark:bg-[#141417] shadow-lg shadow-slate-900/5 dark:shadow-black/40 overflow-hidden">
        {/* Clean Card Toolbar */}
        <div className="p-4 sm:p-5 border-b border-gray-100 dark:border-zinc-800 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
              <FileText className="h-4 w-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
              <span>
                Total papers:{" "}
                <strong className="font-bold text-gray-900 dark:text-white tabular-nums">
                  {totalRows.toLocaleString()}
                </strong>
              </span>
              {query.trim() && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="ml-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                >
                  Reset
                </button>
              )}
            </div>

            <div className="relative w-full sm:w-96">
              <Search className="h-4 w-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="qp-main-search-input"
                type="text"
                placeholder="Search by subject, code, or department..."
                value={inputValue}
                onChange={handleSearchChange}
                className="w-full h-10 pl-10 pr-9 rounded-xl text-sm bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 text-gray-900 dark:text-gray-50 placeholder:text-gray-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 transition-all"
              />
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin text-indigo-500 absolute right-3 top-1/2 -translate-y-1/2" />
              ) : inputValue ? (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  aria-label="Clear search"
                  className="p-1 rounded-md text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              ) : null}
            </div>
          </div>

          {/* Subtle Quick-Pick Subject Codes */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium text-gray-400 mr-1">
              Quick search:
            </span>
            {POPULAR_CODES.map((code) => {
              const active = inputValue.trim().toUpperCase() === code
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => handleQuickSearch(code)}
                  className={`px-2.5 py-0.5 rounded-md font-mono text-[11px] font-semibold border transition-colors cursor-pointer ${
                    active
                      ? "bg-slate-900 text-white border-slate-900 dark:bg-indigo-500 dark:border-indigo-500"
                      : "bg-gray-50 dark:bg-zinc-900 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-zinc-800 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400"
                  }`}
                >
                  {code}
                </button>
              )
            })}
          </div>
        </div>

        {/* Desktop Table (clean institutional hierarchy) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-900 dark:bg-zinc-900 text-white text-[11px] font-semibold uppercase tracking-wider">
                <th className="py-3 pl-5 pr-3 w-14">S.No</th>
                <th className="py-3 px-3 whitespace-nowrap">Exam Period</th>
                <th className="py-3 px-3 whitespace-nowrap">Dept</th>
                <th className="py-3 px-3 whitespace-nowrap text-center">Sem</th>
                <th className="py-3 px-3 whitespace-nowrap">Code</th>
                <th className="py-3 px-3">Subject Name</th>
                <th className="py-3 pl-3 pr-5 text-right whitespace-nowrap">Paper</th>
              </tr>
            </thead>
            <tbody
              className={`divide-y divide-gray-100 dark:divide-zinc-800/80 transition-opacity ${
                isLoading ? "opacity-55" : "opacity-100"
              }`}
            >
              {documents.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center">
                    <Inbox className="h-8 w-8 text-gray-300 dark:text-zinc-600 mx-auto mb-2" />
                    <p className="text-sm font-semibold text-gray-700 dark:text-gray-200">
                      No question papers found
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      Try searching a different subject name or code.
                    </p>
                  </td>
                </tr>
              ) : (
                documents.map((qp, index) => {
                  const rowNum = startItem + index
                  const subjectHref = `/subject/${
                    qp.subjectSlug || generateFallbackSlug(qp.subject_name, qp.code)
                  }`

                  return (
                    <tr
                      key={qp._id}
                      className="even:bg-slate-50/70 dark:even:bg-white/[0.015] hover:bg-indigo-50/60 dark:hover:bg-indigo-500/10 transition-colors"
                    >
                      <td className="py-3.5 pl-5 pr-3 text-xs font-mono text-gray-500 dark:text-gray-400 tabular-nums">
                        {rowNum}
                      </td>
                      <td className="py-3.5 px-3 text-xs font-mono font-bold text-gray-800 dark:text-gray-200 whitespace-nowrap">
                        {qp.exam_period || "—"}
                      </td>
                      <td className="py-3.5 px-3 text-xs font-semibold text-gray-700 dark:text-gray-300 whitespace-nowrap">
                        {qp.department}
                      </td>
                      <td className="py-3.5 px-3 text-center whitespace-nowrap">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-sky-50 text-sky-700 border border-sky-200/70 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30">
                          Sem {qp.semester}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        {qp.code ? (
                          <button
                            type="button"
                            onClick={() => handleCopyCode(qp.code!)}
                            title="Click to copy code"
                            className="inline-flex items-center px-2 py-0.5 rounded-md font-mono text-xs font-semibold bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-zinc-700 hover:border-indigo-400 cursor-pointer transition-colors"
                          >
                            {qp.code}
                          </button>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="py-3.5 px-3 max-w-xs lg:max-w-md">
                        <Link
                          href={subjectHref}
                          className="text-sm font-semibold text-gray-900 dark:text-gray-100 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors line-clamp-1"
                        >
                          {formatSubjectName(qp.subject_name)}
                        </Link>
                      </td>
                      <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <a
                            href={qp.file_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Open PDF in browser"
                            className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-medium text-gray-700 dark:text-gray-200 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>View</span>
                          </a>
                          <a
                            href={qp.file_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            download={`Arivon-${qp.pdf_filename}`}
                            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-emerald-600/20 bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30 dark:hover:bg-emerald-600 dark:hover:text-white text-xs font-semibold transition-colors"
                          >
                            <Download className="h-3.5 w-3.5" />
                            <span>Download</span>
                          </a>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Stacked Cards (zero horizontal scrolling) */}
        <div
          className={`md:hidden divide-y divide-gray-100 dark:divide-zinc-800/80 transition-opacity ${
            isLoading ? "opacity-55" : "opacity-100"
          }`}
        >
          {documents.length === 0 ? (
            <div className="py-14 px-6 text-center">
              <Inbox className="h-8 w-8 text-gray-300 dark:text-zinc-600 mx-auto mb-2" />
              <p className="text-sm font-semibold text-gray-700 dark:text-gray-200">
                No question papers found
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Try another subject name or code.
              </p>
            </div>
          ) : (
            documents.map((qp) => {
              const subjectHref = `/subject/${
                qp.subjectSlug || generateFallbackSlug(qp.subject_name, qp.code)
              }`
              return (
                <div key={qp._id} className="p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {qp.code && (
                      <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-slate-200">
                        {qp.code}
                      </span>
                    )}
                    <span className="font-mono text-[11px] font-bold text-gray-700 dark:text-gray-300">
                      {qp.exam_period || "—"}
                    </span>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300">
                      {qp.department} · Sem {qp.semester}
                    </span>
                  </div>

                  <Link
                    href={subjectHref}
                    className="block text-sm font-bold text-gray-900 dark:text-gray-50 hover:text-indigo-600 dark:hover:text-indigo-400"
                  >
                    {formatSubjectName(qp.subject_name)}
                  </Link>

                  <div className="flex items-center gap-2 pt-0.5">
                    <a
                      href={qp.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 inline-flex items-center justify-center gap-1.5 h-9 rounded-lg border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-semibold text-gray-700 dark:text-gray-200"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View PDF
                    </a>
                    <a
                      href={qp.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      download={`Arivon-${qp.pdf_filename}`}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 h-9 rounded-lg bg-emerald-600 text-white text-xs font-semibold"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download
                    </a>
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* Always-Visible Pagination Bar */}
        <div className="px-4 sm:px-5 py-3.5 border-t border-gray-100 dark:border-zinc-800 bg-gray-50/70 dark:bg-zinc-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs text-gray-500 dark:text-gray-400 text-center sm:text-left tabular-nums">
            Showing <strong className="text-gray-800 dark:text-gray-200">{startItem}–{endItem}</strong> of{" "}
            <strong className="text-gray-800 dark:text-gray-200">{totalRows.toLocaleString()}</strong>
          </p>

          <div className="flex items-center justify-center gap-1">
            <button
              id="pagination-prev-btn"
              type="button"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={isLoading || currentPage <= 1}
              aria-label="Previous page"
              className="h-8 w-8 rounded-lg border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 flex items-center justify-center text-gray-600 dark:text-gray-300 hover:border-indigo-400 disabled:opacity-40 cursor-pointer transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            {pageNumbers.map((item, idx) =>
              item === "..." ? (
                <span
                  key={`ellipsis-${idx}`}
                  className="px-1.5 text-xs text-gray-400 select-none"
                >
                  …
                </span>
              ) : (
                <button
                  key={item}
                  type="button"
                  onClick={() => handlePageChange(item)}
                  disabled={isLoading}
                  className={`h-8 min-w-8 px-2 rounded-lg text-xs font-mono font-semibold border transition-colors cursor-pointer ${
                    item === currentPage
                      ? "bg-slate-900 text-white border-slate-900 dark:bg-indigo-500 dark:border-indigo-500"
                      : "bg-white dark:bg-zinc-900 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-zinc-700 hover:border-indigo-400"
                  }`}
                >
                  {item}
                </button>
              )
            )}

            <button
              id="pagination-next-btn"
              type="button"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={isLoading || currentPage >= totalPages}
              aria-label="Next page"
              className="h-8 w-8 rounded-lg border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 flex items-center justify-center text-gray-600 dark:text-gray-300 hover:border-indigo-400 disabled:opacity-40 cursor-pointer transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <Alertcard
        open={!!alert}
        type={alert?.type ?? "info"}
        message={alert?.message ?? ""}
        onClose={() => setAlert(null)}
      />
    </>
  )
}

export function QPSearchTable(props: QPSearchTableProps) {
  return (
    <React.Suspense
      fallback={
        <div className="text-center py-12 text-sm text-gray-500 dark:text-gray-400">
          Loading question papers...
        </div>
      }
    >
      <SearchTableContent {...props} />
    </React.Suspense>
  )
}

export default QPSearchTable
