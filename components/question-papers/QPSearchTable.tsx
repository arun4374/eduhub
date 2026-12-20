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
  FileText,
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

  const QPSkeleton = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between px-1 animate-pulse">
        <div className="h-4 w-24 rounded bg-gray-200 dark:bg-zinc-800" />
        <div className="h-4 w-20 rounded bg-gray-200 dark:bg-zinc-800" />
      </div>
      <div className="rounded-3xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] divide-y divide-gray-200/80 dark:divide-zinc-800/80 overflow-hidden">
        {Array.from({ length: rowsPerPage }).map((_, i) => (
          <div
            key={i}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-5 sm:px-6 py-4 animate-pulse"
          >
            <div className="flex items-center gap-3.5 flex-1">
              <div className="h-9 w-9 rounded-xl bg-gray-200 dark:bg-zinc-800 shrink-0" />
              <div className="space-y-2 flex-1 max-w-md">
                <div className="h-4 w-3/4 rounded bg-gray-200 dark:bg-zinc-800" />
                <div className="h-3 w-1/2 rounded bg-gray-200 dark:bg-zinc-800" />
              </div>
            </div>
            <div className="h-9 w-full sm:w-28 rounded-xl bg-gray-200 dark:bg-zinc-800" />
          </div>
        ))}
      </div>
    </div>
  )

  const totalRows = pagination.totalDocuments
  const totalPages = pagination.totalPages

  return (
    <div className="space-y-6">
      {/* Search Bar & Quick Chips */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 rounded-2xl border border-gray-200 dark:border-zinc-800 bg-white/90 dark:bg-[#161618]/90 backdrop-blur-md p-1.5 pl-4 shadow-lg shadow-indigo-500/5 focus-within:border-indigo-500 dark:focus-within:border-indigo-400 focus-within:ring-4 focus-within:ring-indigo-500/10 transition-all">
          <Search className="h-5 w-5 text-gray-400 dark:text-gray-500 shrink-0" />
          <Input
            id="qp-main-search-input"
            type="text"
            placeholder="Search by subject name or code (e.g. CS3401, OS)..."
            value={inputValue}
            onChange={handleSearchChange}
            className="border-none bg-transparent h-11 w-full ring-0 focus-visible:ring-0 px-2 shadow-none text-sm sm:text-base text-gray-900 dark:text-gray-50 placeholder:text-gray-400 dark:placeholder:text-gray-500"
          />
          {inputValue && (
            <button
              type="button"
              onClick={handleResetFilters}
              aria-label="Clear search"
              className="p-2 rounded-xl text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer shrink-0"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Popular Subject Code Chips */}
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 px-1">
          <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
            Popular:
          </span>
          {POPULAR_CODES.map((code) => {
            const active = inputValue.trim().toUpperCase() === code
            return (
              <button
                key={code}
                type="button"
                onClick={() => handleQuickSearch(code)}
                className={`px-3 py-1 rounded-full text-xs font-mono font-semibold border transition-colors cursor-pointer ${
                  active
                    ? "bg-indigo-600 text-white border-indigo-600 dark:bg-indigo-500 dark:border-indigo-500"
                    : "bg-gray-50 dark:bg-zinc-900 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-zinc-800 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400"
                }`}
              >
                {code}
              </button>
            )
          })}
        </div>
      </div>

      {/* Results Area */}
      {isLoading || isPending ? (
        <QPSkeleton />
      ) : (
        <div className="space-y-4">
          {/* Meta Bar */}
          <div className="flex items-center justify-between px-1 text-xs sm:text-sm text-gray-500 dark:text-gray-400">
            <span>
              <strong className="font-semibold text-gray-900 dark:text-gray-100">
                {totalRows}
              </strong>{" "}
              {totalRows === 1 ? "paper found" : "papers found"}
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
            {totalPages > 1 && (
              <span className="font-mono text-xs">
                Page {currentPage} / {totalPages}
              </span>
            )}
          </div>

          {documents.length > 0 ? (
            <div className="rounded-3xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] overflow-hidden shadow-sm">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={`${query}-page-${currentPage}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                  className="divide-y divide-gray-200/80 dark:divide-zinc-800/80"
                >
                  {documents.map((qp) => {
                    const slug =
                      qp.slug || generateFallbackSlug(qp.subject_name, qp.code)
                    return (
                      <div
                        id={`row-qp-item-${qp._id}`}
                        key={qp._id}
                        className="group flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-5 sm:px-6 py-4 hover:bg-gray-50/80 dark:hover:bg-white/[0.025] transition-colors"
                      >
                        {/* Left: Icon + Info */}
                        <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                          <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 shrink-0">
                            <FileText className="h-4 w-4" />
                          </div>

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              {slug ? (
                                <Link
                                  href={`/question-papers/${slug}`}
                                  className="font-semibold text-sm sm:text-base text-gray-900 dark:text-gray-50 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                                >
                                  {qp.subject_name}
                                </Link>
                              ) : (
                                <span className="font-semibold text-sm sm:text-base text-gray-900 dark:text-gray-50">
                                  {qp.subject_name}
                                </span>
                              )}

                              {qp.code && (
                                <button
                                  type="button"
                                  onClick={() => handleCopyCode(qp.code || "")}
                                  title={`Copy "${qp.code}"`}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-mono text-[11px] font-semibold bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-500/25 transition-colors cursor-pointer shrink-0"
                                >
                                  {qp.code}
                                  <Copy className="h-2.5 w-2.5 opacity-60" />
                                </button>
                              )}
                            </div>

                            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-gray-500 dark:text-gray-400">
                              <span className="font-mono">{qp.exam_period}</span>
                              {qp.department && (
                                <>
                                  <span className="text-gray-300 dark:text-zinc-700">
                                    •
                                  </span>
                                  <span>{qp.department}</span>
                                </>
                              )}
                              {qp.regulation && (
                                <>
                                  <span className="text-gray-300 dark:text-zinc-700">
                                    •
                                  </span>
                                  <span>Reg {qp.regulation}</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Right: Download Button */}
                        <a
                          id={`query-download-link-${qp._id}`}
                          href={qp.file_url}
                          target="_blank"
                          download={`Arivon-${qp.pdf_filename}`}
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-xl border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-900/70 text-xs font-semibold text-gray-700 dark:text-gray-200 hover:border-indigo-400 hover:text-indigo-600 hover:bg-indigo-50/60 dark:hover:border-indigo-500/60 dark:hover:text-indigo-300 dark:hover:bg-indigo-500/10 transition-colors shrink-0 sm:ml-4"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>Download</span>
                        </a>
                      </div>
                    )
                  })}
                </motion.div>
              </AnimatePresence>

              {/* Pagination Footer */}
              {totalPages > 1 && (
                <div className="px-5 sm:px-6 py-4 border-t border-gray-200/80 dark:border-zinc-800/80 flex items-center justify-between bg-gray-50/60 dark:bg-zinc-900/40">
                  <span className="text-xs sm:text-sm font-medium text-gray-500 dark:text-gray-400 select-none font-mono">
                    Page {currentPage} of {totalPages}
                  </span>
                  <div className="flex items-center gap-2">
                    <Button
                      id="pagination-prev-btn"
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 1 || isLoading || isPending}
                      className="flex items-center gap-1 text-xs sm:text-sm px-3 h-9 rounded-xl border-gray-200 dark:border-zinc-700 cursor-pointer"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      <span>Prev</span>
                    </Button>
                    <Button
                      id="pagination-next-btn"
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={
                        currentPage === totalPages || isLoading || isPending
                      }
                      className="flex items-center gap-1 text-xs sm:text-sm px-3 h-9 rounded-xl border-gray-200 dark:border-zinc-700 cursor-pointer"
                    >
                      <span>Next</span>
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div
              id="empty-search-state"
              className="text-center py-16 px-6 border border-dashed border-gray-300 dark:border-zinc-800 bg-gray-50/70 dark:bg-[#161618] rounded-3xl select-none"
            >
              <div className="w-12 h-12 rounded-2xl bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 flex items-center justify-center mx-auto mb-4">
                <Inbox className="h-6 w-6 text-gray-400" />
              </div>
              <h3 className="font-bold text-base text-gray-900 dark:text-gray-50 mb-1">
                No question papers found
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm mx-auto leading-relaxed">
                Try another subject name, select one of the popular codes above,
                or clear your search.
              </p>
              <Button
                id="empty-reset-btn"
                variant="default"
                size="sm"
                onClick={handleResetFilters}
                className="mt-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white cursor-pointer"
              >
                Clear Search
              </Button>
            </div>
          )}
        </div>
      )}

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
