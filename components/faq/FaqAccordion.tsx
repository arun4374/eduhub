'use client'

import React, { useState } from "react"
import { ChevronDown } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

export interface FaqItem {
  id: string
  category: "Resources" | "Calculators" | "Account" | "Contributing" | "General"
  question: string
  answer: string
}

const CATEGORIES: ("All" | FaqItem["category"])[] = [
  "All",
  "Resources",
  "Calculators",
  "Account",
  "Contributing",
  "General",
]

export function FaqAccordion({ items }: { items: FaqItem[] }) {
  const [selectedCategory, setSelectedCategory] = useState<
    "All" | FaqItem["category"]
  >("All")
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null)

  const filtered =
    selectedCategory === "All"
      ? items
      : items.filter((item) => item.category === selectedCategory)

  const handleToggle = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id))
  }

  return (
    <div className="space-y-6">
      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {CATEGORIES.map((category) => {
          const active = selectedCategory === category
          return (
            <button
              key={category}
              type="button"
              onClick={() => {
                setSelectedCategory(category)
                setOpenId(null)
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                active
                  ? "bg-indigo-600 text-white border-indigo-600 dark:bg-indigo-500 dark:border-indigo-500"
                  : "bg-white dark:bg-[#161618] text-gray-600 dark:text-gray-400 border-gray-200 dark:border-zinc-800 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400"
              }`}
            >
              {category}
            </button>
          )
        })}
      </div>

      {/* Accordion List */}
      <div className="rounded-3xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] divide-y divide-gray-200/80 dark:divide-zinc-800/80 overflow-hidden shadow-sm">
        {filtered.map((item) => {
          const isOpen = openId === item.id
          return (
            <div key={item.id}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => handleToggle(item.id)}
                className="w-full flex items-center justify-between gap-4 px-5 sm:px-6 py-4 sm:py-5 text-left hover:bg-gray-50/70 dark:hover:bg-white/[0.025] transition-colors cursor-pointer"
              >
                <div className="space-y-1 min-w-0">
                  <span className="inline-block text-[10px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    {item.category}
                  </span>
                  <h2 className="text-sm sm:text-base font-semibold text-gray-900 dark:text-gray-50 leading-snug">
                    {item.question}
                  </h2>
                </div>
                <ChevronDown
                  className={`h-4.5 w-4.5 text-gray-400 shrink-0 transition-transform duration-200 ${
                    isOpen ? "rotate-180 text-indigo-600 dark:text-indigo-400" : ""
                  }`}
                />
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <p className="px-5 sm:px-6 pb-5 text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                      {item.answer}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )
        })}
      </div>
    </div>
  )
}
