'use client'

import React, { useState, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { useTheme } from "next-themes"
import { Search, Sun, Moon, Menu, X, ArrowRight, ChevronDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Subject } from "@/data/mock-subjects"
import { DEPARTMENTS } from "@/config/departments"

export function Navbar() {
  const pathname = usePathname()
  const { theme, setTheme, resolvedTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [allSubjects, setAllSubjects] = useState<Subject[]>([])
  const [subjectsLoading, setSubjectsLoading] = useState(true)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Fetch subjects for instant search modal
  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        setSubjectsLoading(true)
        const response = await fetch("/api/subjects")
        if (!response.ok) throw new Error("Failed to fetch subjects")
        const data: Subject[] = await response.json()
        setAllSubjects(data)
      } catch (error) {
        console.error("Error fetching subjects:", error)
      } finally {
        setSubjectsLoading(false)
      }
    }
    fetchSubjects()
  }, [])

  // Close overlays on route change
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSearchOpen(false)
    setMobileMenuOpen(false)
    setSearchQuery("")
  }, [pathname])

  // Keyboard shortcuts: Ctrl/Cmd+K to open search, Escape to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        setSearchOpen(true)
        setMobileMenuOpen(false)
      } else if (e.key === "Escape") {
        setSearchOpen(false)
        setMobileMenuOpen(false)
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [])

  const toggleTheme = () => {
    if (!mounted) return
    const currentTheme = theme === "system" ? resolvedTheme : theme
    setTheme(currentTheme === "dark" ? "light" : "dark")
  }

  const filteredSubjects =
    searchQuery && !subjectsLoading
      ? allSubjects
          .filter(
            (sub) =>
              sub.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
              sub.code.toLowerCase().includes(searchQuery.toLowerCase())
          )
          .slice(0, 5)
      : []

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Questions", href: "/question-papers" },
    { name: "Department", href: "/department" },
    { name: "CGPA Calc", href: "/tools/cgpa-calculator" },
  ]

  const isActive = (path: string) => {
    if (path === "/") return pathname === "/"
    return pathname.startsWith(path)
  }

  return (
    <>
      <header
        id="main-header"
        className="sticky top-0 z-50 w-full px-4 sm:px-6 pt-3 sm:pt-4 pointer-events-none"
      >
        <div className="pointer-events-auto max-w-5xl mx-auto h-14 px-3 sm:px-4 rounded-full border border-gray-200/80 dark:border-zinc-800/80 bg-white/80 dark:bg-[#141416]/80 backdrop-blur-xl shadow-lg shadow-gray-900/5 dark:shadow-black/30 flex items-center justify-between gap-3 transition-colors duration-200">
          {/* Logo Brand */}
          <Link
            id="nav-brand"
            href="/"
            className="flex items-center gap-2.5 pl-1 pr-2 group shrink-0"
          >
            <div className="w-8 h-8 overflow-hidden rounded-full ring-1 ring-gray-200/70 dark:ring-zinc-700/70">
              <Image
                src="/app_icon.png"
                alt="Arivon Logo"
                width={32}
                height={32}
                className="transition-transform duration-200 scale-125 group-hover:scale-[1.32]"
              />
            </div>
            <span className="font-bold text-lg tracking-tight text-gray-900 dark:text-gray-50">
              Ariv<span className="text-indigo-600 dark:text-indigo-400">on</span>
            </span>
          </Link>

          {/* Desktop Navigation Pills */}
          <nav
            id="desktop-nav"
            className="hidden md:flex items-center gap-1"
          >
            {navLinks.map((link) => {
              const active = isActive(link.href)

              if (link.name === "Department") {
                return (
                  <div key={link.href} className="relative group">
                    <Link
                      id="nav-link-departments"
                      href="/department"
                      className={`px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors flex items-center gap-1 ${
                        active
                          ? "bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 font-semibold"
                          : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-gray-100/80 dark:hover:bg-zinc-800/70"
                      }`}
                    >
                      {link.name}
                      <ChevronDown className="h-3.5 w-3.5 transition-transform duration-200 group-hover:rotate-180" />
                    </Link>

                    <div className="absolute top-full left-1/2 -translate-x-1/2 pt-3 opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-all duration-200 z-20">
                      <div className="bg-white/95 dark:bg-[#161618]/95 backdrop-blur-xl rounded-2xl border border-gray-200/80 dark:border-zinc-800 w-56 p-1.5 shadow-xl shadow-gray-900/10 dark:shadow-black/40">
                        {DEPARTMENTS.map((dept) => (
                          <Link
                            key={dept.slug}
                            href={`/department/${dept.slug}`}
                            className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl hover:bg-indigo-50 dark:hover:bg-indigo-500/10 transition-colors"
                          >
                            <span className="font-medium text-sm text-gray-900 dark:text-gray-100">
                              {dept.fullName}
                            </span>
                            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-gray-400">
                              {dept.shortName}
                            </span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                )
              }

              return (
                <Link
                  id={`nav-link-${link.name.toLowerCase().replace(/\s+/g, "-")}`}
                  key={link.href}
                  href={link.href}
                  className={`px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors ${
                    active
                      ? "bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 font-semibold"
                      : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-gray-100/80 dark:hover:bg-zinc-800/70"
                  }`}
                >
                  {link.name}
                </Link>
              )
            })}
          </nav>

          {/* Action Tools */}
          <div id="nav-actions" className="flex items-center gap-1.5 shrink-0">
            {/* Search Trigger */}
            <button
              id="search-toggle-btn"
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search Subjects"
              className="inline-flex items-center gap-2 h-9 px-2.5 lg:px-3.5 rounded-full border border-transparent lg:border-gray-200/80 lg:dark:border-zinc-700/80 bg-transparent lg:bg-gray-50/80 lg:dark:bg-zinc-900/70 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <Search className="h-4 w-4 shrink-0" />
              <span className="hidden lg:inline text-xs font-medium">Search</span>
              <kbd className="hidden lg:inline-flex items-center rounded border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-1.5 py-0.5 text-[10px] font-medium text-gray-500 dark:text-gray-400 leading-none">
                Ctrl K
              </kbd>
            </button>

            {/* Dark Mode Toggle */}
            <Button
              id="theme-toggle-btn"
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="relative h-9 w-9 rounded-full text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-zinc-800 [&_svg]:size-4"
            >
              <Sun className="absolute transition-all duration-300 rotate-90 scale-0 dark:rotate-0 dark:scale-100 text-amber-500" />
              <Moon className="absolute transition-all duration-300 rotate-0 scale-100 dark:-rotate-90 dark:scale-0" />
              <span className="sr-only">Toggle theme</span>
            </Button>

            {/* Mobile Menu Toggle */}
            <Button
              id="mobile-menu-toggle-btn"
              variant="ghost"
              size="icon"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden h-9 w-9 rounded-full text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-zinc-800 [&_svg]:size-4"
              aria-label="Menu"
            >
              {mobileMenuOpen ? <X /> : <Menu />}
            </Button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div
          id="mobile-menu-overlay"
          className="fixed inset-0 z-40 bg-black/25 backdrop-blur-sm md:hidden px-4 pt-20 animate-in fade-in-50"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            id="mobile-menu-drawer"
            className="max-w-lg mx-auto rounded-3xl bg-white/95 dark:bg-[#141416]/95 backdrop-blur-xl p-4 border border-gray-200/80 dark:border-zinc-800 shadow-2xl animate-in slide-in-from-top-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-col gap-1">
              {navLinks.map((link) => {
                const active = isActive(link.href)
                return (
                  <Link
                    id={`mobile-nav-link-${link.name.toLowerCase().replace(/\s+/g, "-")}`}
                    key={link.href}
                    href={link.href}
                    className={`text-base font-medium px-4 py-3 rounded-2xl transition-colors ${
                      active
                        ? "bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 font-semibold"
                        : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-zinc-800/70"
                    }`}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {link.name}
                  </Link>
                )
              })}
            </div>
            <div className="mt-3 pt-3 border-t border-gray-200 dark:border-zinc-800 text-center text-xs text-gray-500 dark:text-gray-400">
              Arivon • Anna University Education Hub
            </div>
          </div>
        </div>
      )}

      {/* Global Search Overlay Modal */}
      {searchOpen && (
        <div
          id="search-modal-overlay"
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-md flex items-start justify-center pt-24 sm:pt-28 px-4"
          onClick={() => setSearchOpen(false)}
        >
          <div
            id="search-modal-container"
            className="bg-white dark:bg-[#151517] w-full max-w-2xl rounded-3xl border border-gray-200 dark:border-zinc-800 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 sm:p-5 flex items-center justify-between border-b border-gray-200 dark:border-zinc-800">
              <div className="flex items-center gap-3 flex-1">
                <Search className="h-5 w-5 text-gray-400 dark:text-gray-500 shrink-0" />
                <Input
                  id="search-overlay-input"
                  type="text"
                  placeholder="Type subject name or code (e.g. CS3401, OS)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="border-none bg-transparent h-10 ring-0 focus-visible:ring-0 px-0 shadow-none text-base sm:text-lg w-full"
                  autoFocus
                />
              </div>
              <Button
                id="close-search-modal-btn"
                variant="ghost"
                size="icon"
                onClick={() => setSearchOpen(false)}
                className="h-9 w-9 rounded-full text-gray-500 dark:text-gray-400 [&_svg]:size-5"
              >
                <X />
              </Button>
            </div>

            <div className="p-4 max-h-[400px] overflow-y-auto">
              {subjectsLoading ? (
                <div className="text-center py-8 text-sm text-gray-500 dark:text-gray-400">
                  Loading subjects...
                </div>
              ) : searchQuery ? (
                filteredSubjects.length > 0 ? (
                  <div className="flex flex-col gap-1.5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 px-3 mb-1">
                      Matching Subjects ({filteredSubjects.length})
                    </p>
                    {filteredSubjects.map((sub) => (
                      <Link
                        id={`search-result-link-${sub.code.toLowerCase()}`}
                        key={sub._id}
                        href={`/subject/${sub.slug}`}
                        className="flex items-center justify-between p-3.5 rounded-2xl hover:bg-indigo-50/70 dark:hover:bg-indigo-500/10 text-gray-900 dark:text-gray-100 transition-colors"
                        onClick={() => setSearchOpen(false)}
                      >
                        <div>
                          <div className="font-semibold text-sm sm:text-base flex items-center gap-2">
                            <span className="text-xs px-2 py-0.5 bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 rounded-md font-bold">
                              {sub.code}
                            </span>
                            {sub.name}
                          </div>
                          <div className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">
                            {sub.department} • Semester {sub.semester} • Regulation {sub.regulation}
                          </div>
                        </div>
                        <ArrowRight className="h-5 w-5 text-indigo-500 shrink-0" />
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-sm text-gray-500 dark:text-gray-400">
                    No subjects found for &quot;{searchQuery}&quot;
                  </div>
                )
              ) : (
                <div className="py-6 px-2 text-sm text-gray-500 dark:text-gray-400">
                  <p className="font-medium mb-3">Try searching for popular codes:</p>
                  <div className="flex flex-wrap gap-2">
                    {["CS3401", "CS3451", "EC3452", "EE3301", "CE3351"].map((code) => (
                      <button
                        key={code}
                        onClick={() => setSearchQuery(code)}
                        className="text-sm px-3.5 py-1.5 bg-gray-50 dark:bg-zinc-900 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 text-gray-900 dark:text-gray-100 rounded-full border border-gray-200 dark:border-zinc-800 hover:border-indigo-400 transition-colors cursor-pointer"
                      >
                        {code}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
