'use client'

import React from "react"
import Link from "next/link"
import Image from "next/image"
import { DEPARTMENTS, type DepartmentConfig } from "@/config/departments"
import {
  ArrowUpRight,
  Laptop,
  Cpu,
  Zap,
  Settings,
  Building,
  Globe,
  Brain,
  Shield,
  type LucideProps,
} from "lucide-react"

const iconMap: Record<
  DepartmentConfig["iconName"],
  React.ComponentType<LucideProps>
> = {
  Laptop,
  Cpu,
  Zap,
  Settings,
  Building,
  Globe,
  Brain,
  Shield,
}

function DepartmentCard({ dept }: { dept: DepartmentConfig }) {
  const Icon = iconMap[dept.iconName]

  return (
    <Link
      id={`department-card-${dept.slug}`}
      href={`/department/${dept.slug}`}
      className="group flex flex-col overflow-hidden rounded-3xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] hover:border-indigo-300 dark:hover:border-indigo-500/50 hover:shadow-xl hover:shadow-gray-900/5 dark:hover:shadow-black/40 transition-all duration-300 hover:-translate-y-0.5"
    >
      {/* Cover Image */}
      <div className="relative h-32 w-full overflow-hidden bg-gray-100 dark:bg-zinc-900">
        <Image
          src={dept.bannerImage}
          alt={`${dept.fullName} Engineering`}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 33vw, 20vw"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/20 to-transparent" />

        {/* Icon Badge */}
        <div className="absolute top-3 left-3 p-2 rounded-xl bg-white/90 dark:bg-zinc-900/85 backdrop-blur-md text-indigo-600 dark:text-indigo-400 shadow-sm ring-1 ring-black/5 dark:ring-white/10">
          {Icon && <Icon className="h-4 w-4" />}
        </div>

        {/* Short Name Pill */}
        <span className="absolute bottom-3 left-3 px-2.5 py-0.5 rounded-full text-xs font-bold tracking-wide bg-white/90 dark:bg-zinc-900/85 backdrop-blur-md text-gray-900 dark:text-gray-100">
          {dept.shortName}
        </span>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <h3 className="font-bold text-base text-gray-900 dark:text-gray-50 leading-snug group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
            {dept.fullName}
          </h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-2 leading-relaxed">
            Notes, syllabus &amp; past question papers
          </p>
        </div>

        <div className="mt-4 pt-3 border-t border-gray-100 dark:border-zinc-800/80 flex items-center justify-between text-xs font-semibold text-indigo-600 dark:text-indigo-400">
          <span>Explore branch</span>
          <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </div>
      </div>
    </Link>
  )
}

export function DepartmentGrid() {
  return (
    <section
      id="departments-section"
      className="py-16 md:py-20 bg-gray-50/70 dark:bg-[#0B0B0D] transition-colors duration-200 border-y border-gray-200/80 dark:border-zinc-800/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-gray-50 tracking-tight">
              Browse by Department
            </h2>
            <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 mt-2 max-w-2xl">
              Curated notes, question papers, and syllabus checklists organized
              for your engineering branch.
            </p>
          </div>

          <Link
            href="/department"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors shrink-0"
          >
            <span>All departments</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Responsive Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
          {DEPARTMENTS.map((dept) => (
            <DepartmentCard key={dept.slug} dept={dept} />
          ))}
        </div>
      </div>
    </section>
  )
}
