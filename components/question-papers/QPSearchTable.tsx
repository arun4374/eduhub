'use client'

import React, { useState, useEffect, useRef, useTransition } from "react"
import Link from "next/link"
import { useSearchParams, useRouter, usePathname } from "next/navigation"
import {
  Search,
  Download,
  Inbox,
  ChevronLeft,
  ChevronRight,
  X,
  Copy,
} from "lucide-react"
import { motion, AnimatePresence } from "motion/react"
import type { Document } from "@/data/mock-documents"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Alertcard, type AlertType } from "@/components/ui/Alertcard"

type QPDocument = Document & { code?: string; slug?: string }

type QPSearchTableProps = {
  initialQuery?: string
  initialPage?: number
  initialDocuments?: QPDocument[]
  initialPagination?: {
    currentPage?: number
    totalPages: number
    totalDocuments: number
  }
}

const DEBOUNCE_MS = 400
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

function SearchTableContent({
  initialQuery = "",
  initialPage = 1,
  initialDocuments = [],
  initialPagination = { totalPages: 1, totalDocuments: 0 },
}: QPSearchTableProps) {
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()

  const urlSearch = searchParams.get("search") || ""
  const urlPage = parseInt(searchParams.get("page") || "1", 10)

  const [inputValue, setInputValue] = useState(initialQuery)
  const [query, setQuery] = useState(initialQuery)
  const [currentPage, setCurrentPage] = useState(initialPage)
  const [isPending, startTransition] = useTransition()
  const rowsPerPage = 5

  const [documents, setDocuments] = useState<QPDocument[]>(initialDocuments)
  const [pagination, setPagination] = useState(initialPagination)
  const [isLoading, setIsLoading] = useState(false)
  const [alert, setAlert] = useState<{
    type: AlertType
    message: string
  } | null>(null)

  const hasHydratedFromServer = useRef(
    initialQuery === urlSearch && initialPage === urlPage
  )
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const isInternalNav = useRef(false)

  useEffect(() => {
    if (isInternalNav.current) {
      isInternalNav.current = false
      return
    }
    setInputValue(urlSearch)
    setQuery(urlSearch)
    setCurrentPage(urlPage)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlSearch, urlPage])

  useEffect(() => {
    if (hasHydratedFromServer.current) {
      hasHydratedFromServer.current = false
      return
    }

    const fetchDocuments = async () => {
      setIsLoading(true)
      const params = new URLSearchParams({
        search: query,
        page: currentPage.toString(),
        limit: rowsPerPage.toString(),
      })

      try {
        const response = await fetch(`/api/documents?${params.toString()}`)
        const result = await response.json()

        if (result.success) {
          setDocuments(result.data.documents)
          setPagination(result.data.pagination)
        } else {
          console.error("Error from API:", result.error)
          setDocuments([])
          setPagination({ totalPages: 1, totalDocuments: 0 })
        }
      } catch (error) {
        console.error("Failed to fetch documents:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchDocuments()
  }, [query, currentPage])

  const updateUrlParams = (
    newQuery: string,
    newPage: number,
    options?: { scroll?: boolean }
  ) => {
    isInternalNav.current = true
    const params = new URLSearchParams(searchParams)
    if (newQuery) {
      params.set("search", newQuery)
    } else {
      params.delete("search")
    }
    params.set("page", String(newPage))
    startTransition(() => {
      router.replace(`${pathname}?${params.toString()}`, options)
    })
  }

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setInputValue(value)

    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      setQuery(value)
      setCurrentPage(1)
      updateUrlParams(value, 1)
    }, DEBOUNCE_MS)
  }

  const handleQuickSearch = (code: string) => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    setInputValue(code)
    setQuery(code)
    setCurrentPage(1)
    updateUrlParams(code, 1)
  }

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [])

  const handleResetFilters = () => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    setInputValue("")
    setQuery("")
    setCurrentPage(1)
    updateUrlParams("", 1)
  }

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage)
    updateUrlParams(query, newPage, { scroll: false })
  }

  const handleCopyCode = (code: string) => {
    if (!code || !navigator.clipboard) return
    navigator.clipboard.writeText(code).then(
      () => {
        setAlert({ type: "success", message: `Copied "${code}" to clipboard` })
      },
      (err) => {
        console.error("Failed to copy text: ", err)
        setAlert({ type: "error", message: "Failed to copy to clipboard" })
      }
    )
  }

  const busy = isLoading || isPending
  const totalRows = pagination.totalDocuments
  const totalPages = Math.max(1, pagination.totalPages)

  const renderSkeletonRows = () => (
    <div className="divide-y divide-gray-100 dark:divide-zinc-800/80">
      {Array.from({ length: rowsPerPage }).map((_, i) => (
        <div
          key={i}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 sm:px-5 py-3.5 animate-pulse"
        >
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className="h-6 w-20 rounded-md bg-gray-200 dark:bg-zinc-800 shrink-0" />
            <div className="space-y-1.5 flex-1 max-w-sm">
              <div className="h-4 w-3/4 rounded bg-gray-200 dark:bg-zinc-800" />
              <div className="h-3 w-1/3 rounded bg-gray-200 dark:bg-zinc-800" />
            </div>
          </div>
          <div className="h-8 w-full sm:w-24 rounded-lg bg-gray-200 dark:bg-zinc-800 shrink-0" />
        </div>
      ))}
    </div>
  )

  return (
    <div className="space-y-5">
      {/* Search Bar & Quick Chips */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 rounded-2xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] px-3.5 focus-within:border-indigo-500 dark:focus-within:border-indigo-400 focus-within:ring-4 focus-within:ring-indigo-500/10 transition-all">
          <Search className="h-4 w-4 text-gray-400 dark:text-gray-500 shrink-0" />
          <Input
            id="qp-main-search-input"
            type="text"
            placeholder="Search subject name or code (e.g. CS3401, OS)..."
            value={inputValue}
            onChange={handleSearchChange}
            className="border-none bg-transparent h-11 w-full ring-0 focus-visible:ring-0 px-1 shadow-none text-sm text-gray-900 dark:text-gray-50 placeholder:text-gray-400 dark:placeholder:text-gray-500"
          />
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

        {/* Popular Subject Code Chips */}
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5 px-0.5">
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
                    : "bg-transparent text-gray-600 dark:text-gray-400 border-gray-200 dark:border-zinc-800 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400"
                }`}
              >
                {code}
              </button>
            )
          })}
        </div>
      </div>

      {/* Results Meta */}
      <div className="flex items-center justify-between px-1 text-xs text-gray-500 dark:text-gray-400">
        {busy ? (
          <span className="h-3.5 w-28 rounded bg-gray-200 dark:bg-zinc-800 animate-pulse" />
        ) : (
          <span>
            <strong className="font-semibold text-gray-900 dark:text-gray-100">
              {totalRows}
            </strong>{" "}
            {totalRows === 1 ? "paper" : "papers"}
            {query.trim() ? (
              <>
                {" "}
                for{" "}
                <span className="font-medium text-indigo-600 dark:text-indigo-400">
                  &ldquo;{query.trim()}&rdquo;
                </span>
              </>
            ) : null}
          </span>
        )}
        <span className="font-mono text-[11px]">
          Page {currentPage} / {totalPages}
        </span>
      </div>

      {/* Minimal Unified Card (Pagination stays visible even while loading) */}
      <div className="rounded-2xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] overflow-hidden">
        {busy ? (
          renderSkeletonRows()
        ) : documents.length > 0 ? (
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`${query}-page-${currentPage}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15, ease: "easeOut" }}
              className="divide-y divide-gray-100 dark:divide-zinc-800/80"
            >
              {documents.map((qp) => {
                const slug =
                  qp.slug || generateFallbackSlug(qp.subject_name, qp.code)
                return (
                  <div
                    id={`row-qp-item-${qp._id}`}
                    key={qp._id}
                    className="group flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 sm:px-5 py-3.5 hover:bg-gray-50/70 dark:hover:bg-white/[0.025] transition-colors"
                  >
                    {/* Left: Code + Subject + Compact Meta */}
                    <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-4 min-w-0 flex-1">
                      <div className="flex items-center gap-2 shrink-0 sm:w-24">
                        {qp.code && (
                          <button
                            type="button"
                            onClick={() => handleCopyCode(qp.code || "")}
                            title={`Copy "${qp.code}"`}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-mono text-[11px] font-semibold bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-500/25 transition-colors cursor-pointer"
                          >
                            {qp.code}
                            <Copy className="h-2.5 w-2.5 opacity-55" />
                          </button>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        {slug ? (
                          <Link
                            href={`/question-papers/${slug}`}
                            className="font-medium text-sm text-gray-900 dark:text-gray-100 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors block truncate"
                          >
                            {qp.subject_name}
                          </Link>
                        ) : (
                          <span className="font-medium text-sm text-gray-900 dark:text-gray-100 block truncate">
                            {qp.subject_name}
                          </span>
                        )}
                        <div className="flex flex-wrap items-center gap-x-2 text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">
                          <span className="font-mono">{qp.exam_period}</span>
                          {qp.department && (
                            <>
                              <span className="text-gray-300 dark:text-zinc-700">
                                ·
                              </span>
                              <span>{qp.department}</span>
                            </>
                          )}
                          {qp.regulation && (
                            <>
                              <span className="text-gray-300 dark:text-zinc-700">
                                ·
                              </span>
                              <span>Reg {qp.regulation}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Right: Minimal Download Action */}
                    <a
                      id={`query-download-link-${qp._id}`}
                      href={qp.file_url}
                      target="_blank"
                      download={`Arivon-${qp.pdf_filename}`}
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 h-8 px-3 rounded-lg border border-gray-200 dark:border-zinc-700 text-xs font-medium text-gray-700 dark:text-gray-200 hover:border-indigo-400 hover:text-indigo-600 hover:bg-indigo-50/50 dark:hover:border-indigo-500/60 dark:hover:text-indigo-300 dark:hover:bg-indigo-500/10 transition-colors shrink-0"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>PDF</span>
                    </a>
                  </div>
                )
              })}
            </motion.div>
          </AnimatePresence>
        ) : (
          <div
            id="empty-search-state"
            className="text-center py-14 px-6 select-none"
          >
            <Inbox className="h-8 w-8 text-gray-300 dark:text-zinc-600 mx-auto mb-3" />
            <h3 className="font-semibold text-sm text-gray-900 dark:text-gray-50 mb-1">
              No question papers found
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 max-w-xs mx-auto">
              Try another subject name, pick a code above, or clear your search.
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
          </div>
        )}

        {/* Always-Visible Pagination Footer */}
        <div className="px-4 sm:px-5 py-3 border-t border-gray-100 dark:border-zinc-800/80 flex items-center justify-between bg-gray-50/60 dark:bg-zinc-900/40">
          <span className="text-xs text-gray-500 dark:text-gray-400 select-none font-mono">
            Page {currentPage} of {totalPages}
          </span>
          <div className="flex items-center gap-2">
            <Button
              id="pagination-prev-btn"
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={busy || currentPage <= 1}
              className="inline-flex items-center gap-1 text-xs px-3 h-8 rounded-lg border-gray-200 dark:border-zinc-700 cursor-pointer"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>Prev</span>
            </Button>
            <Button
              id="pagination-next-btn"
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={busy || currentPage >= totalPages}
              className="inline-flex items-center gap-1 text-xs px-3 h-8 rounded-lg border-gray-200 dark:border-zinc-700 cursor-pointer"
            >
              <span>Next</span>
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
