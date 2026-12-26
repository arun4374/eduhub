import React from "react"
import type { Metadata } from "next"
import { SITE_URL } from "@/config/site"
import { HeroSection } from "@/components/home/HeroSection"
import { ContinueStudyingSection } from "@/components/home/ContinueStudyingSection"
import { DepartmentGrid } from "@/components/home/DepartmentGrid"
import { RecentQPSection } from "@/components/home/RecentQPSection"
import { ToolsSection } from "@/components/home/ToolsSection"
import { MobileAppSection } from "@/components/home/MobileAppSection"
import { ContributeSection } from "@/components/home/ContributeSection"
import { AdSlot } from "@/components/shared/AdSlot"

export const metadata: Metadata = {
  title: "Arivon — Anna University Question Papers, Notes, Syllabus & Calculators",
  description:
    "Free Anna University study hub for CSE, ECE, EEE, MECH, CIVIL, IT, AI & DS, and Cyber Security students. Download previous year question papers, lecture notes, Regulation 2025 & 2021 syllabus, and use GPA/CGPA calculators.",
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    title: "Arivon — Anna University Question Papers, Notes, Syllabus & Calculators",
    description:
      "Download Anna University previous year question papers, lecture notes, syllabus checklists, and use free GPA, CGPA, and attendance calculators.",
    url: SITE_URL,
    siteName: "Arivon",
    type: "website",
  },
}

export default function HomePage() {
  return (
    <div id="home-page-container" className="flex flex-col min-h-screen">

      {/* Main Educational Search Hero */}
      <HeroSection />

      {/* Recently Viewed Subjects (Quick Resume) */}
      <ContinueStudyingSection />

      {/* Engineering Branch Directory Grid */}
      <DepartmentGrid />

      {/* Recently Published Semester Exams */}
      <RecentQPSection />

      {/* Optional Slim Horizontal Ad Slot (renders only when ads are enabled) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 w-full empty:hidden">
        <AdSlot slot={process.env.NEXT_PUBLIC_AD_SLOT_HOME} variant="banner" />
      </div>

      {/* Utilities Bench & Calculators */}
      <ToolsSection />

      {/* Mobile App Section */}
      <MobileAppSection />

      {/* Community Contribution CTA */}
      <ContributeSection />

    </div>
  )
}

