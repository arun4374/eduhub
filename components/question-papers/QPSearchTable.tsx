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
  Copy,
  Loader2,
  Eye,
} from "lucide-react"
import type { Document } from "@/data/mock-documents"
import { Button } from "@/components/ui/button"
import { Alertcard, type AlertType } from "@/components/ui/Alertcard"
import { PdfPreviewModal } from "@/components/shared/PdfPreviewModal"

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
  const [previewDoc, setPreviewDoc] = useState<QPDocument | null>(null)

  // Client-side cache so switching back/forth between pages & queries is instant (0ms)
  const cacheRef = useRef<
    Map<string, { documents: QPDocument[]; pagination: Pagination }>
  >(new Map())
  const abortRef = useRef<AbortController | null>(null)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const seededRef = useRef(false)

  // Seed initial SSR results into cache once
  if (!seededRef.current && initialDocuments.length > 0) {
    cacheRef.current.set(buildCacheKey(initialQuery, initialPage), {
      documents: initialDocuments,
      pagination: initialPagination,
    })
    seededRef.current = true
  }

  // Sync URL cleanly WITHOUT triggering a duplicate Next.js SSR round-trip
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

  // Fetch a page (checks cache first, supports silent background prefetch)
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

  // Prefetch next page quietly so clicking "Next" feels instant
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

  // Handle initial mismatch if URL params differed from SSR props
  useEffect(() => {
    if (initialQuery !== urlSearch || initialPage !== urlPage) {
      setInputValue(urlSearch)
      setQuery(urlSearch)
      setCurrentPage(urlPage)
      fetchPage(urlSearch, urlPage)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Cleanup timers/requests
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
      () => {
        setAlert({ type: "success", message: `Copied "${code}" to clipboard` })
      },
      () => {
        setAlert({ type: "error", message: "Failed to copy to clipboard" })
      }
    )
  }

  const totalRows = pagination.totalDocuments
  const totalPages = Math.max(1, pagination.totalPages || 1)
  const startItem = totalRows === 0 ? 0 : (currentPage - 1) * ROWS_PER_PAGE + 1
  const endItem = Math.min(currentPage * ROWS_PER_PAGE, totalRows)
  const pageNumbers = getPageNumbers(currentPage, totalPages)

  return (
    <div className="space-y-4">
      {/* Search Toolbar */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2 rounded-2xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] px-4 focus-within:border-indigo-500 dark:focus-within:border-indigo-400 focus-within:ring-4 focus-within:ring-indigo-500/10 transition-all shadow-sm">
          <Search className="h-4 w-4 text-gray-400 shrink-0" />
          <input
            id="qp-main-search-input"
            type="text"
            placeholder="Search by subject name, code, or exam period (e.g. CS3401, ND-2024)..."
            value={inputValue}
            onChange={handleSearchChange}
            className="w-full h-12 bg-transparent text-sm text-gray-900 dark:text-gray-50 placeholder:text-gray-400 dark:placeholder:text-gray-500 outline-none"
          />
          {isLoading && (
            <Loader2 className="h-4 w-4 animate-spin text-indigo-500 shrink-0" />
          )}
          {inputValue && (
            <button
              type="button"
              onClick={handleResetFilters}
              aria-label="Clear search"
              className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer shrink-0"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Popular Codes + Live Count */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-gray-400 dark:text-gray-500 mr-1">
              Popular:
            </span>
            {POPULAR_CODES.map((code) => {
              const active = inputValue.trim().toUpperCase() === code
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => handleQuickSearch(code)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold border transition-colors cursor-pointer ${
                    active
                      ? "bg-indigo-600 text-white border-indigo-600 dark:bg-indigo-500 dark:border-indigo-500"
                      : "bg-white dark:bg-zinc-900 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-zinc-800 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400"
                  }`}
                >
                  {code}
                </button>
              )
            })}
          </div>

          <span className="text-xs text-gray-500 dark:text-gray-400 font-mono">
            {totalRows > 0
              ? `Showing ${startItem}–${endItem} of ${totalRows}`
              : "0 papers"}
          </span>
        </div>
      </div>

      {/* Main Table Card */}
      <div className="rounded-2xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] overflow-hidden shadow-sm">
        {/* Desktop Table with Clean Header */}
        <div className="hidden md:block overflow-x-auto">
          <table id="query-qp-results-table" className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-900/80 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                <th className="py-3 pl-5 pr-3 whitespace-nowrap">Exam Period</th>
                <th className="py-3 px-3 whitespace-nowrap">Dept</th>
                <th className="py-3 px-3 text-center whitespace-nowrap">Sem</th>
                <th className="py-3 px-3 whitespace-nowrap">Code</th>
                <th className="py-3 px-3 w-full">Subject Name</th>
                <th className="py-3 pl-3 pr-5 text-right whitespace-nowrap">Paper</th>
              </tr>
            </thead>
            <tbody
              className={`divide-y divide-gray-100 dark:divide-zinc-800/80 transition-opacity duration-150 ${
                isLoading ? "opacity-55 pointer-events-none" : "opacity-100"
              }`}
            >
              {documents.length > 0 ? (
                documents.map((qp) => {
                  const subjectSlug =
                    qp.subjectSlug || generateFallbackSlug(qp.subject_name, qp.code)
                  return (
                    <tr
                      id={`row-qp-item-${qp._id}`}
                      key={qp._id}
                      className="hover:bg-gray-50/80 dark:hover:bg-white/[0.025] transition-colors"
                    >
                      <td className="py-3 pl-5 pr-3 font-mono text-xs text-gray-600 dark:text-gray-400 whitespace-nowrap">
                        {qp.exam_period || "—"}
                      </td>
                      <td className="py-3 px-3 text-xs font-semibold text-gray-700 dark:text-gray-300 whitespace-nowrap">
                        {qp.department || "—"}
                      </td>
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        {qp.semester ? (
                          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-gray-100 dark:bg-zinc-800 text-[11px] font-bold text-gray-700 dark:text-gray-300">
                            {qp.semester}
                          </span>
                        ) : (
                          <span className="text-xs text-gray-400">—</span>
                        )}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        {qp.code ? (
                          <button
                            type="button"
                            onClick={() => handleCopyCode(qp.code || "")}
                            title={`Click to copy "${qp.code}"`}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-mono text-xs font-semibold bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-500/25 transition-colors cursor-pointer"
                          >
                            {qp.code}
                            <Copy className="h-2.5 w-2.5 opacity-55" />
                          </button>
                        ) : (
                          <span className="text-xs text-gray-400">—</span>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        {subjectSlug ? (
                          <Link
                            href={`/subject/${subjectSlug}`}
                            className="text-sm font-medium text-gray-900 dark:text-gray-100 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors line-clamp-1"
                          >
                            {qp.subject_name}
                          </Link>
                        ) : (
                          <span className="text-sm font-medium text-gray-900 dark:text-gray-100 line-clamp-1">
                            {qp.subject_name}
                          </span>
                        )}
                      </td>
                      <td className="py-3 pl-3 pr-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setPreviewDoc(qp)}
                            title="Preview PDF"
                            className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-gray-200 dark:border-zinc-700 text-xs font-medium text-gray-700 dark:text-gray-200 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>Preview</span>
                          </button>
                          <a
                            id={`query-download-link-${qp._id}`}
                            href={qp.file_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            download={`Arivon-${qp.pdf_filename}`}
                            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white text-xs font-semibold transition-colors"
                          >
                            <Download className="h-3.5 w-3.5" />
                            <span>PDF</span>
                          </a>
                        </div>
                      </td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan={6} className="py-14 px-6 text-center">
                    <Inbox className="h-8 w-8 text-gray-300 dark:text-zinc-600 mx-auto mb-2.5" />
                    <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                      No question papers found
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      Try another subject name, code, or clear your search.
                    </p>
                    <Button
                      id="empty-reset-btn"
                      variant="outline"
                      size="sm"
                      onClick={handleResetFilters}
                      className="mt-4 h-8 rounded-lg text-xs cursor-pointer"
                    >
                      Clear Search
                    </Button>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Compact Rows */}
        <div
          className={`md:hidden divide-y divide-gray-100 dark:divide-zinc-800/80 transition-opacity duration-150 ${
            isLoading ? "opacity-55 pointer-events-none" : "opacity-100"
          }`}
        >
          {documents.length > 0 ? (
            documents.map((qp) => {
              const subjectSlug =
                qp.subjectSlug || generateFallbackSlug(qp.subject_name, qp.code)
              return (
                <div
                  key={qp._id}
                  className="p-4 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {qp.code && (
                        <button
                          type="button"
                          onClick={() => handleCopyCode(qp.code || "")}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-mono text-[11px] font-semibold bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 cursor-pointer"
                        >
                          {qp.code}
                        </button>
                      )}
                      {qp.semester && (
                        <span className="text-[11px] font-semibold px-1.5 py-0.5 rounded bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-gray-300">
                          S{qp.semester}
                        </span>
                      )}
                      <span className="text-[11px] font-mono text-gray-500 dark:text-gray-400">
                        {qp.exam_period}
                      </span>
                    </div>
                    {subjectSlug ? (
                      <Link
                        href={`/subject/${subjectSlug}`}
                        className="text-sm font-medium text-gray-900 dark:text-gray-100 hover:text-indigo-600 dark:hover:text-indigo-400 block truncate"
                      >
                        {qp.subject_name}
                      </Link>
                    ) : (
                      <span className="text-sm font-medium text-gray-900 dark:text-gray-100 block truncate">
                        {qp.subject_name}
                      </span>
                    )}
                    {qp.department && (
                      <p className="text-[11px] text-gray-500 dark:text-gray-400">
                        {qp.department}
                        {qp.regulation ? ` · Reg ${qp.regulation}` : ""}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setPreviewDoc(qp)}
                      aria-label={`Preview ${qp.subject_name}`}
                      className="inline-flex items-center justify-center h-8 w-8 rounded-lg border border-gray-200 dark:border-zinc-700 text-gray-700 dark:text-gray-200 hover:border-indigo-400 hover:text-indigo-600 transition-colors cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </button>
                    <a
                      href={qp.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      download={`Arivon-${qp.pdf_filename}`}
                      className="inline-flex items-center gap-1 h-8 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 text-white text-xs font-semibold shrink-0"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>PDF</span>
                    </a>
                  </div>
                </div>
              )
            })
          ) : (
            <div className="py-12 px-6 text-center">
              <Inbox className="h-8 w-8 text-gray-300 dark:text-zinc-600 mx-auto mb-2.5" />
              <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                No question papers found
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={handleResetFilters}
                className="mt-4 h-8 rounded-lg text-xs cursor-pointer"
              >
                Clear Search
              </Button>
            </div>
          )}
        </div>

        {/* Always-Visible Pagination Footer with Numbered Page Jumps */}
        <div className="px-4 sm:px-5 py-3 border-t border-gray-200 dark:border-zinc-800 bg-gray-50/70 dark:bg-zinc-900/50 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-mono text-gray-500 dark:text-gray-400 select-none">
            Page {currentPage} of {totalPages}
          </span>

          <div className="flex items-center gap-1.5">
            <Button
              id="pagination-prev-btn"
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={isLoading || currentPage <= 1}
              className="inline-flex items-center gap-1 text-xs px-2.5 h-8 rounded-lg border-gray-200 dark:border-zinc-700 cursor-pointer"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Prev</span>
            </Button>

            {/* Numbered Page Buttons (desktop/tablet) */}
            <div className="hidden sm:flex items-center gap-1">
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
                    className={`h-8 min-w-8 px-2 rounded-lg text-xs font-mono font-semibold transition-colors cursor-pointer ${
                      item === currentPage
                        ? "bg-indigo-600 text-white dark:bg-indigo-500"
                        : "text-gray-600 dark:text-gray-400 hover:bg-gray-200/70 dark:hover:bg-zinc-800"
                    }`}
                  >
                    {item}
                  </button>
                )
              )}
            </div>

            <Button
              id="pagination-next-btn"
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={isLoading || currentPage >= totalPages}
              className="inline-flex items-center gap-1 text-xs px-2.5 h-8 rounded-lg border-gray-200 dark:border-zinc-700 cursor-pointer"
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </div>

      <Alertcard
        open={!!alert}
        type={alert?.type ?? "info"}
        message={alert?.message ?? ""}
        onClose={() => setAlert(null)}
      />

      <PdfPreviewModal
        open={!!previewDoc}
        title={
          previewDoc
            ? `${previewDoc.subject_name}${previewDoc.code ? ` (${previewDoc.code})` : ""} — ${previewDoc.exam_period}`
            : ""
        }
        fileUrl={previewDoc?.file_url || ""}
        filename={previewDoc?.pdf_filename}
        onClose={() => setPreviewDoc(null)}
      />
    </div>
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
