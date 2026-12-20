'use client'

import React from "react"
import Link from "next/link"
import { DEPARTMENTS } from "@/config/departments"
import { ChevronRight, Laptop, Cpu, Zap, Settings, Building, type LucideProps } from "lucide-react"

// Map icon names from the config to actual React components.
// This keeps the config serializable and avoids errors in Server Components.
const iconMap: Record<typeof DEPARTMENTS[number]['iconName'], React.ComponentType<LucideProps>> = {
  Laptop,
  Cpu,
  Zap,
  Settings,
  Building,
};

export function DepartmentGrid() {

  return (
    <section id="departments-section" className="py-16 md:py-20 bg-gray-50/70 dark:bg-[#0B0B0D] transition-colors duration-200 border-y border-gray-200/80 dark:border-zinc-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section header */}
        <div className="text-center md:text-left mb-10">
          <h2 className="text-2xl md:text-3xl font-extrabold text-[#111827] dark:text-[#F9FAFB] tracking-tight">
             Browse by Department
          </h2>
          <p className="text-base text-[#6B7280] dark:text-[#9CA3AF] mt-2 max-w-2xl">
            Find curated notes, question papers, and syllabus details organized for your engineering branch.
          </p>
        </div>

        {/* Responsive Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
          {DEPARTMENTS.map((dept) => {
            const IconComponent = iconMap[dept.iconName];
            return (
              <Link
                id={`department-card-${dept.slug}`}
                key={dept.slug}
                href={`/department/${dept.slug}`}
                className="group relative flex flex-col justify-between p-5 rounded-3xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] hover:border-indigo-300 dark:hover:border-indigo-500/50 hover:shadow-lg hover:shadow-gray-900/5 dark:hover:shadow-black/30 transition-all duration-300 hover:-translate-y-0.5 overflow-hidden"
              >
                {/* Decorative background icon */}
                <div className="absolute z-0 -top-4 -right-4 text-gray-100 dark:text-white/[0.04] transition-transform duration-500 ease-out group-hover:scale-125 group-hover:-rotate-12">
                  <div className="h-28 w-28">
                    {IconComponent && <IconComponent className="h-full w-full" />}
                  </div>
                </div>

                {/* Card Content */}
                <div className="relative z-10">
                  {/* Branch Icon badge */}
                  <div className="p-3 bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 rounded-2xl w-fit transition-all duration-300 group-hover:scale-105 group-hover:bg-indigo-100 dark:group-hover:bg-indigo-500/25">
                    {IconComponent && <IconComponent className="h-6 w-6" />}
                  </div>
                  
                  {/* Branch details */}
                  <h3 className="font-extrabold text-lg text-[#111827] dark:text-[#F9FAFB] mt-4">
                    {dept.shortName}
                  </h3>
                  <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF] leading-snug mt-1">
                    {dept.fullName}
                  </p>
                </div>

                {/* "View" link at the bottom */}
                <div className="relative z-10 mt-5 flex items-center gap-1 text-sm font-semibold text-indigo-600 dark:text-indigo-400 group-hover:gap-1.5 transition-all">
                  <span>View Resources</span>
                  <ChevronRight className="h-4 w-4" />
                </div>
              </Link>
            )
          })}
        </div>

      </div>
    </section>
  )
}
