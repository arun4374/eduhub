import React from "react"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Hash } from "lucide-react"

interface TagsSectionProps {
  tags: string[]
  departmentSlug?: string
  subjectContext?: boolean
}

const DEPT_MAP: Record<string, string> = {
  cse: "cse",
  ece: "ece",
  eee: "eee",
  mech: "mech",
  civil: "civil",
  it: "it",
  aids: "aids",
  "ai&ds": "aids",
  cyber: "cyber",
}

function resolveTagHref(
  tag: string,
  departmentSlug?: string,
  subjectContext?: boolean
): string {
  const clean = tag.trim()
  const lower = clean.toLowerCase()

  // Department code tags (e.g. "CSE", "ECE")
  if (DEPT_MAP[lower]) {
    return `/department/${DEPT_MAP[lower]}`
  }

  // Semester tags (e.g. "Sem 4", "4th Semester")
  const semMatch =
    lower.match(/^sem(?:ester)?\s*(\d)$/) ||
    lower.match(/^(\d)(?:st|nd|rd|th)\s*semester$/)
  if (semMatch) {
    const sem = semMatch[1]
    return departmentSlug
      ? `/department/${departmentSlug}?sem=${sem}`
      : `/department`
  }

  // Regulation tags (e.g. "Regulation 2021", "R2021")
  const regMatch =
    lower.match(/^regulation\s*(20\d{2})$/) || lower.match(/^r(20\d{2})$/)
  if (regMatch) {
    const reg = regMatch[1]
    return departmentSlug
      ? `/department/${departmentSlug}?regulation=${reg}`
      : `/question-papers?search=${reg}`
  }

  // Material category tags
  if (lower.includes("important") || lower.includes("part a") || lower.includes("mark")) {
    return "/important-questions"
  }
  if (lower.includes("syllabus")) {
    return subjectContext
      ? "#syllabus"
      : departmentSlug
      ? `/department/${departmentSlug}`
      : "/department"
  }
  if (lower.includes("note")) {
    return subjectContext
      ? "#notes"
      : departmentSlug
      ? `/department/${departmentSlug}`
      : "/department"
  }
  if (lower === "question papers" || lower === "qp" || lower === "anna university") {
    return subjectContext ? "#qp" : "/question-papers"
  }

  // Subject codes (e.g. CS3401, EE8691) -> exact QP search
  if (/^[a-z]{2,4}\d{3,4}$/i.test(clean)) {
    return `/question-papers?search=${encodeURIComponent(clean.toUpperCase())}`
  }

  // Fallback: search question papers
  return `/question-papers?search=${encodeURIComponent(clean)}`
}

export function TagsSection({
  tags,
  departmentSlug,
  subjectContext = false,
}: TagsSectionProps) {
  if (!tags || tags.length === 0) return null

  return (
    <div
      id="tags-section-wrapper"
      className="p-5 sm:p-6 rounded-2xl border border-[#E5E7EB] dark:border-[#2A2A2A] bg-white dark:bg-[#1A1A1A] transition-colors duration-200"
    >
      <h3 className="text-xs font-bold uppercase tracking-wider text-[#111827] dark:text-[#F9FAFB] mb-3.5 flex items-center gap-2">
        <Hash className="h-4 w-4 text-indigo-500" />
        Related Tags
      </h3>

      <div className="flex flex-wrap gap-2">
        {tags.map((tag, idx) => (
          <Link
            id={`tag-element-${tag.toLowerCase().replace(/\s+/g, "-")}`}
            key={`${tag}-${idx}`}
            href={resolveTagHref(tag, departmentSlug, subjectContext)}
            className="group"
          >
            <Badge
              variant="outline"
              className="py-1 px-3 border-[#E5E7EB] dark:border-[#2A2A2A] text-[#6B7280] dark:text-[#9CA3AF] bg-white dark:bg-transparent hover:bg-indigo-600 hover:text-white dark:hover:bg-indigo-600 dark:hover:text-white hover:border-transparent transition-all cursor-pointer rounded-lg text-xs"
            >
              {tag}
            </Badge>
          </Link>
        ))}
      </div>
    </div>
  )
}
