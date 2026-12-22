'use client'

import { usePathname, useRouter, useSearchParams } from "next/navigation"

interface RegulationSelectorProps {
  regulations: string[]
  currentRegulation: string
}

export function RegulationSelector({
  regulations,
  currentRegulation,
}: RegulationSelectorProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const handleSelect = (newRegulation: string) => {
    if (newRegulation === currentRegulation) return
    const current = new URLSearchParams(Array.from(searchParams.entries()))
    current.set("regulation", newRegulation)
    const query = current.toString()
    router.push(`${pathname}${query ? `?${query}` : ""}`)
  }

  if (regulations.length <= 1) {
    return null
  }

  return (
    <div
      role="tablist"
      aria-label="Select regulation"
      className="inline-flex items-center p-1 rounded-full bg-gray-100 dark:bg-zinc-900 border border-gray-200/80 dark:border-zinc-800 shrink-0"
    >
      {regulations.map((reg) => {
        const active = reg === currentRegulation
        return (
          <button
            key={reg}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => handleSelect(reg)}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
              active
                ? "bg-white dark:bg-zinc-800 text-gray-900 dark:text-gray-50 shadow-sm"
                : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
            }`}
          >
            Reg {reg}
          </button>
        )
      })}
    </div>
  )
}
