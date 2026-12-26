'use client'

import React, { useEffect, useState } from "react"
import { usePathname } from "next/navigation"
import { Navbar } from "@/components/layout/Navbar"
import { Footer } from "@/components/layout/Footer"
import { BackToTopButton } from "@/components/shared/BackToTopButton"
import { LiveUpdatesFloatingButton } from "@/components/shared/LiveUpdatesFloatingButton"
import { LiveUpdateToast } from "@/components/shared/LiveUpdateToast"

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
