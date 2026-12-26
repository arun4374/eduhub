// lib/documents.ts
import "server-only"
import type { Document } from "@/data/mock-documents"
export type { Document }
import dbConnect from "@/lib/dbConnect"
import DocumentModel from "../models/document" // Assuming a Mongoose model exists at /models/document.js
import SubjectModel from "../models/subject"
import { unstable_cache } from "next/cache"

const ALLOWED_URL_SCHEMES = ["http:", "https:"]

export function isSafeFileUrl(url: string): boolean {
  try {
    const parsed = new URL(url)
    return ALLOWED_URL_SCHEMES.includes(parsed.protocol)
  } catch {
    return false
  }
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/\s+/g, "-") // Replace spaces with -
    .replace(/[^\w-]+/g, "") // Remove all non-word chars
    .replace(/--+/g, "-") // Replace multiple - with single -
    .replace(/^-+/, "") // Trim - from start of text
    .replace(/-+$/, "") // Trim - from end of text
}

export const createSlug = (doc: { subject_name: string; code: string; exam_period: string }): string => {
  // Creates a unique, human-readable slug for a question paper.
  // e.g., "design-and-analysis-of-algorithms-cs3401-nd-2025"
  return slugify(`${doc.subject_name}-${doc.code}-${doc.exam_period}`)
}

// This function fetches data directly from the database.
const _getQuestionPapers = async (): Promise<(Document & { code?: string })[]> => {
  await dbConnect()
  // Using .lean() for performance, as we only need plain JS objects.
  const documents = await DocumentModel.find({}).lean()

  // The result from Mongoose needs to be serialized correctly.
  // Specifically, `_id` needs to be converted from an ObjectId to a string.
  const serializedDocs = documents.map((doc: any) => {
    return {
      ...doc,
      // The slug field is now expected to be on the document from the DB
      _id: doc._id.toString(),
    }
  })

  return serializedDocs as (Document & { code?: string })[]
}

// The original fetch used `next: { revalidate: 300 }`.
// We replicate this caching behavior for the direct DB call using `unstable_cache`.
// This prevents hitting the DB on every request for data that rarely changes.
export const getQuestionPapers = unstable_cache(
  _getQuestionPapers,
  ["all_documents"], // A unique cache key for this data
  {
    revalidate: 300, // Revalidate every 5 minutes
    tags: ["documents"],
  }
)

const _findDocBySlug = async (slug: string): Promise<(Document & { code?: string }) | null> => {
  if (!slug) return null

  await dbConnect()
  // This assumes the 'slug' field is now part of your DocumentModel schema and is indexed.
  const document = await DocumentModel.findOne({ slug, type: "question_paper" }).lean()

  if (!document) {
    return null
  }

  // Serialize the document, converting ObjectId to string
  return {
    ...document,
    _id: document._id.toString(),
  } as (Document & { code?: string })
}

// Cache individual document lookups. The slug is part of the cache key.
export const findDocBySlug = unstable_cache(
  _findDocBySlug,
  ["document_by_slug"], // Cache key prefix
  { revalidate: 300, tags: ["documents"] } // Revalidate every 5 minutes
)

const _getRelatedDocuments = async (
  docId: string,
  code: string,
  department: string,
  semester: string
): Promise<(Document & { code?: string; slug?: string })[]> => {
  await dbConnect()

  // 1. Find papers with the same subject code (highest priority)
  const sameSubjectPapers = await DocumentModel.find({
    type: "question_paper",
    code: code,
    _id: { $ne: docId },
  })
    .limit(4)
    .lean()

  const needed = 4 - sameSubjectPapers.length

  let sameSemesterPapers: any[] = []
  if (needed > 0) {
    // 2. Find papers from the same department and semester, excluding already found ones
    const excludeIds = [docId, ...sameSubjectPapers.map((p) => p._id)]
    sameSemesterPapers = await DocumentModel.find({
      type: "question_paper",
      department: department,
      semester: semester,
      _id: { $nin: excludeIds },
    })
      .limit(needed)
      .lean()
  }

  const combined = [...sameSubjectPapers, ...sameSemesterPapers]

  // Serialize results, ensuring _id is a string
  return combined.map((d: any) => ({
    ...d,
    _id: d._id.toString(),
  }))
}

export const getRelatedDocuments = unstable_cache(
  _getRelatedDocuments,
  ["related_documents"],
  { revalidate: 300, tags: ["documents"] }
)

// ADD THIS to your existing lib/documents.ts, below getRelatedDocuments.
// Uses the same dbConnect / DocumentModel / unstable_cache pattern as the
// rest of the file. Matches your real route.ts filter fields and sort order.

export type SearchDocumentsResult = {
  documents: (Document & { code?: string; slug?: string; subjectSlug?: string })[]
  pagination: { currentPage: number; totalPages: number; totalDocuments: number }
}

// Escapes regex special characters so searches like "C++" or "(OS)" don't
// throw — this was the cause of the 500 errors your route.ts could hit on
// certain input.
function escapeRegex(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

// Lightweight in-memory TTL cache for search queries (60s) to avoid
// hitting MongoDB repeatedly for the same query/page while staying fresh.
const searchCache = new Map<string, { value: SearchDocumentsResult; expiresAt: number }>()
const SEARCH_CACHE_TTL_MS = 60_000
const SEARCH_CACHE_MAX_ENTRIES = 200

export function clearDocumentSearchCache(): void {
  searchCache.clear()
}

const _searchQuestionPapers = async ({
  query,
  page = 1,
  limit = 10,
}: {
  query: string
  page?: number
  limit?: number
}): Promise<SearchDocumentsResult> => {
  const safePage = Math.max(1, Math.floor(page) || 1)
  const safeLimit = Math.min(50, Math.max(1, Math.floor(limit) || 10))
  const trimmed = query.trim()

  const cacheKey = `${trimmed.toLowerCase()}::${safePage}::${safeLimit}`
  const now = Date.now()
  const cached = searchCache.get(cacheKey)
  if (cached && cached.expiresAt > now) {
    return cached.value
  }

  await dbConnect()

  const skip = (safePage - 1) * safeLimit
  const filter: Record<string, any> = { type: "question_paper" }

  if (trimmed) {
    // Fast path: full or prefix subject-code searches (e.g. "CS3401", "EC84")
    // use an anchored regex on `code` instead of a 4-field $or regex scan.
    if (/^[A-Za-z]{2,4}\d{0,4}$/.test(trimmed)) {
      const codePrefix = new RegExp(`^${escapeRegex(trimmed)}`, "i")
      filter.$or = [{ code: codePrefix }, { subject_name: new RegExp(escapeRegex(trimmed), "i") }]
    } else {
      const searchRegex = new RegExp(escapeRegex(trimmed), "i")
      filter.$or = [
        { subject_name: searchRegex },
        { code: searchRegex },
        { exam_period: searchRegex },
        { regulation: searchRegex },
        { department: searchRegex },
      ]
    }
  }

const examPeriodSortValue = (raw?: string): number => {
  if (!raw) return 0
  const s = raw.toUpperCase().trim()
  const yearMatch = s.match(/(20\d{2}|19\d{2})/)
  const year = yearMatch ? parseInt(yearMatch[1], 10) : 0
  let session = 0
  if (/(^|[\s\-\/])(ND|NOV|DEC)/.test(s)) session = 2
  else if (/(^|[\s\-\/])(AM|APR|MAY)/.test(s)) session = 1
  return year * 10 + session
}

  const [allMatching, totalDocuments] = await Promise.all([
    DocumentModel.find(filter)
      .select("_id subjectId subject_name code slug exam_period department semester regulation file_url pdf_filename type createdAt")
      .sort({ createdAt: -1 })
      .lean(),
    DocumentModel.countDocuments(filter),
  ])

  // Default sort: newest Exam Period first (e.g. ND-2025 > AM-2025 > ND-2024),
  // falling back to createdAt newest-first when exam periods match.
  const sortedDocs = [...allMatching].sort((a: any, b: any) => {
    const diff = examPeriodSortValue(b.exam_period) - examPeriodSortValue(a.exam_period)
    if (diff !== 0) return diff
    return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
  })

  const documents = sortedDocs.slice(skip, skip + safeLimit)

  // Batch-resolve the real Subject slug for these 10 rows in a single indexed $in query
  const subjectIds = Array.from(
    new Set(documents.map((d: any) => d.subjectId).filter(Boolean).map(String))
  )
  const subjectSlugMap = new Map<string, string>()
  if (subjectIds.length > 0) {
    const subjects = await SubjectModel.find({ _id: { $in: subjectIds } })
      .select("_id slug")
      .lean()
    for (const s of subjects as any[]) {
      if (s.slug) subjectSlugMap.set(String(s._id), s.slug)
    }
  }

  const enrichedDocs = documents.map((d: any) => ({
    ...d,
    subjectSlug: d.subjectId ? subjectSlugMap.get(String(d.subjectId)) : undefined,
  }))

  const serializedDocs = JSON.parse(JSON.stringify(enrichedDocs)) as (Document & {
    code?: string
    slug?: string
    subjectSlug?: string
  })[]

  const result: SearchDocumentsResult = {
    documents: serializedDocs,
    pagination: {
      currentPage: safePage,
      totalDocuments,
      totalPages: Math.max(1, Math.ceil(totalDocuments / safeLimit)),
    },
  }

  if (searchCache.size >= SEARCH_CACHE_MAX_ENTRIES) {
    const oldestKey = searchCache.keys().next().value
    if (oldestKey) searchCache.delete(oldestKey)
  }
  searchCache.set(cacheKey, { value: result, expiresAt: now + SEARCH_CACHE_TTL_MS })

  return result
}

export const searchQuestionPapers = _searchQuestionPapers

// Used by generateMetadata to decide whether a search query looks like a
// real Anna University subject code (e.g. CS3491) vs free text, so only
// clean, canonical-looking queries get marked indexable.
export function looksLikeSubjectCode(query: string): boolean {
  return /^[A-Za-z]{2,4}\d{4}$/.test(query.trim())
}

// Counts real question papers per department directly from MongoDB.
const _getQuestionPaperCountsByDepartment = async (): Promise<Record<string, number>> => {
  await dbConnect()

  const rows: { _id: string | null; count: number }[] = await DocumentModel.aggregate([
    { $match: { type: "question_paper" } },
    {
      $group: {
        _id: { $toUpper: "$department" },
        count: { $sum: 1 },
      },
    },
  ])

  const counts: Record<string, number> = {}
  for (const row of rows) {
    if (row._id) {
      counts[row._id] = row.count
    }
  }
  return counts
}

export const getQuestionPaperCountsByDepartment: () => Promise<Record<string, number>> =
  unstable_cache(
    _getQuestionPaperCountsByDepartment,
    ["qp_counts_by_department"],
    { revalidate: 300, tags: ["documents"] }
  )

// Fetches the newest unique-by-subject question papers from MongoDB for the homepage.
const _getRecentQuestionPapers = async (
  limit = 5
): Promise<(Document & { code?: string; slug?: string })[]> => {
  await dbConnect()

  const docs = await DocumentModel.find({ type: "question_paper" })
    .sort({ createdAt: -1 })
    .limit(limit * 4)
    .lean()

  const unique: any[] = []
  const seen = new Set<string>()

  for (const doc of docs as any[]) {
    const key = String(doc.subjectId || doc.code || doc._id)
    if (!seen.has(key)) {
      unique.push(doc)
      seen.add(key)
    }
    if (unique.length >= limit) break
  }

  return JSON.parse(JSON.stringify(unique)) as (Document & {
    code?: string
    slug?: string
  })[]
}

export const getRecentQuestionPapers = unstable_cache(
  _getRecentQuestionPapers,
  ["recent_question_papers"],
  { revalidate: 300, tags: ["documents"] }
)