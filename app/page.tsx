import React from "react"
import { HeroSection } from "@/components/home/HeroSection"
import { DepartmentGrid } from "@/components/home/DepartmentGrid"
import { RecentQPSection } from "@/components/home/RecentQPSection"
import { ToolsSection } from "@/components/home/ToolsSection"
import { MobileAppSection } from "@/components/home/MobileAppSection"
import { ContributeSection } from "@/components/home/ContributeSection"
import { AdSlot } from "@/components/shared/AdSlot"

export default function HomePage() {
  return (
    <div id="home-page-container" className="flex flex-col min-h-screen">

      {/* Main Educational Search Hero */}
      <HeroSection />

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

