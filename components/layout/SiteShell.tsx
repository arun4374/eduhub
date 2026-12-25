'use client'

import React from "react"
import { usePathname } from "next/navigation"
import { Navbar } from "@/components/layout/Navbar"
import { Footer } from "@/components/layout/Footer"
import { BackToTopButton } from "@/components/shared/BackToTopButton"
import { LiveUpdatesFloatingButton } from "@/components/shared/LiveUpdatesFloatingButton"
import { LiveUpdateToast } from "@/components/shared/LiveUpdateToast"

export function SiteShell({
  children,
  isAdminHost = false,
}: {
  children: React.ReactNode
  isAdminHost?: boolean
}) {
  const pathname = usePathname()
  const isAdminSurface =
    isAdminHost || pathname === "/admin" || pathname?.startsWith("/admin/")

  if (isAdminSurface) {
    return <div className="min-h-screen w-full">{children}</div>
  }

  return (
    <>
      <Navbar />
      <main className="flex-grow">{children}</main>
      <Footer />
      <LiveUpdatesFloatingButton />
      <LiveUpdateToast />
      <BackToTopButton />
    </>
  )
}
