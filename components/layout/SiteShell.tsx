'use client'

import React, { useEffect, useState } from "react"
import dynamic from "next/dynamic"
import { usePathname } from "next/navigation"
import { Navbar } from "@/components/layout/Navbar"
import { Footer } from "@/components/layout/Footer"

// Defer non-critical floating widgets so they don't bloat the initial JS bundle
const BackToTopButton = dynamic(
  () =>
    import("@/components/shared/BackToTopButton").then((m) => m.BackToTopButton),
  { ssr: false }
)
const LiveUpdatesFloatingButton = dynamic(
  () =>
    import("@/components/shared/LiveUpdatesFloatingButton").then(
      (m) => m.LiveUpdatesFloatingButton
    ),
  { ssr: false }
)
const LiveUpdateToast = dynamic(
  () =>
    import("@/components/shared/LiveUpdateToast").then((m) => m.LiveUpdateToast),
  { ssr: false }
)

export function SiteShell({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const [isAdminHost, setIsAdminHost] = useState(false)

  useEffect(() => {
    const host = window.location.hostname.toLowerCase()
    if (host.startsWith("admin.myarivon.in") || host.startsWith("admin.localhost")) {
      setIsAdminHost(true)
    }
  }, [])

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
