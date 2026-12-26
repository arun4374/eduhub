'use client'

import React, { useState, useEffect, useRef } from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname, useRouter } from "next/navigation"
import { useTheme } from "next-themes"
import { Search, Sun, Moon, Menu, X, ArrowRight, ChevronDown, LogIn } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { Button } from "@/components/ui/button"
import { Subject } from "@/data/mock-subjects"
import { DEPARTMENTS } from "@/config/departments"

const POPULAR_CODES = ["CS3401", "CS3451", "EC3452", "EE3301", "CE3351"]

export function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const { theme, setTheme, resolvedTheme } = useTheme()

  const [mounted, setMounted] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [allSubjects, setAllSubjects] = useState<Subject[]>([])
  const [subjectsLoading, setSubjectsLoading] = useState(true)
  const [authUser, setAuthUser] = useState<{
    name: string
    email: string
    picture?: string
  } | null>(null)

  const headerRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Fetch optional session status once on mount (avoids hitting MongoDB on every click)
  useEffect(() => {
    fetch("/api/auth/session", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data?.authenticated && data?.user) {
          setAuthUser(data.user)
        } else {
          setAuthUser(null)
        }
      })
      .catch(() => {})
  }, [])

  // Lazy-load subjects with a 30-minute browser localStorage cache (zero repeat API calls)
  const subjectsFetchedRef = useRef(false)
  useEffect(() => {
    if (!searchOpen || subjectsFetchedRef.current) return
    subjectsFetchedRef.current = true

    const CACHE_KEY = "arivon_subjects_cache_v1"
    const TTL_MS = 30 * 60 * 1000

    try {
      const raw = localStorage.getItem(CACHE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as { data: Subject[]; savedAt: number }
        if (
          Array.isArray(parsed?.data) &&
          typeof parsed?.savedAt === "number" &&
          Date.now() - parsed.savedAt < TTL_MS
        ) {
          setAllSubjects(parsed.data)
          setSubjectsLoading(false)
          return
        }
      }
    } catch {
      // Ignore storage errors and fall back to network fetch
    }

    const fetchSubjects = async () => {
      try {
        setSubjectsLoading(true)
        const response = await fetch("/api/subjects")
        if (!response.ok) throw new Error("Failed to fetch subjects")
        const data: Subject[] = await response.json()
        setAllSubjects(data)
        try {
          localStorage.setItem(
            CACHE_KEY,
            JSON.stringify({ data, savedAt: Date.now() })
          )
        } catch {
          // Ignore quota errors
        }
      } catch (error) {
        console.error("Error fetching subjects:", error)
        subjectsFetchedRef.current = false
      } finally {
        setSubjectsLoading(false)
      }
    }
    fetchSubjects()
  }, [searchOpen])

  // Close overlays on navigation
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSearchOpen(false)
    setMobileMenuOpen(false)
    setSearchQuery("")
  }, [pathname])

  // Auto-focus input when search expands
  useEffect(() => {
    if (searchOpen) {
      const id = setTimeout(() => searchInputRef.current?.focus(), 60)
      return () => clearTimeout(id)
    }
  }, [searchOpen])

  // Keyboard shortcuts: Ctrl/Cmd+K to expand search, Escape to collapse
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

  // Close expanded search when clicking outside the header pill / dropdown
  useEffect(() => {
    if (!searchOpen) return
    const handleClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setSearchOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [searchOpen])

  const toggleTheme = () => {
    if (!mounted) return
    const currentTheme = theme === "system" ? resolvedTheme : theme
    setTheme(currentTheme === "dark" ? "light" : "dark")
  }

  const handleCloseSearch = () => {
    setSearchOpen(false)
    setSearchQuery("")
  }

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      router.push(`/question-papers?search=${encodeURIComponent(searchQuery.trim())}`)
      handleCloseSearch()
    }
  }

  const filteredSubjects =
    searchQuery.trim() && !subjectsLoading
      ? allSubjects
          .filter(
            (sub) =>
              sub.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
              sub.code.toLowerCase().includes(searchQuery.toLowerCase())
          )
          .slice(0, 6)
      : []

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Questions", href: "/question-papers" },
    { name: "Department", href: "/department" },
    { name: "Forum", href: "/forum" },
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
        className="fixed top-0 inset-x-0 z-50 w-full px-4 sm:px-6 pt-3 sm:pt-4 pointer-events-none"
      >
        <div
          ref={headerRef}
          className={`pointer-events-auto relative mx-auto flex items-center justify-center gap-2.5 sm:gap-3 transition-all duration-300 ease-out ${
            searchOpen ? "max-w-3xl" : "max-w-5xl"
          }`}
        >
          {/* Floating Glass Pill (Main Navbar) */}
          <div className="flex-1 min-w-0 h-14 px-3 sm:px-4 rounded-full border border-white/60 dark:border-white/10 bg-white/60 dark:bg-[#141416]/55 backdrop-blur-2xl shadow-lg shadow-gray-900/5 dark:shadow-black/30 ring-1 ring-gray-200/50 dark:ring-white/[0.06] flex items-center justify-between gap-2 sm:gap-3 transition-all duration-300">
            {/* Expanded Inline Search View */}
            {searchOpen ? (
              <form
                onSubmit={handleSearchSubmit}
                className="flex items-center gap-2.5 w-full animate-in fade-in duration-150"
              >
                <Search className="h-4.5 w-4.5 text-indigo-600 dark:text-indigo-400 shrink-0 ml-1" />
                <input
                  ref={searchInputRef}
                  id="header-expanded-search-input"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search subject name or code (e.g. CS3401, OS)..."
                  className="flex-1 h-10 bg-transparent text-sm sm:text-base text-gray-900 dark:text-gray-50 placeholder:text-gray-400 dark:placeholder:text-gray-500 outline-none min-w-0"
                />
                {searchQuery && (
                  <button
                    type="submit"
                    className="hidden sm:inline-flex items-center h-8 px-3.5 rounded-full bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white text-xs font-semibold transition-colors cursor-pointer shrink-0"
                  >
                    Search
                  </button>
                )}
                <button
                  id="close-expanded-search-btn"
                  type="button"
                  onClick={handleCloseSearch}
                  aria-label="Close search"
                  className="h-8 w-8 rounded-full flex items-center justify-center text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer shrink-0"
                >
                  <X className="h-4 w-4" />
                </button>
              </form>
            ) : (
              <>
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
                              <div className="my-1 border-t border-gray-100 dark:border-zinc-800" />
                              <Link
                                href="/syllabus/r2025"
                                className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-500/10 hover:bg-emerald-100/80 dark:hover:bg-emerald-500/20 transition-colors"
                              >
                                <span className="font-semibold text-xs text-emerald-700 dark:text-emerald-300">
                                  Syllabus PDFs (R2025/21/17)
                                </span>
                                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-600 text-white">
                                  NEW
                                </span>
                              </Link>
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
                  {/* Search Box Trigger (expands on click) */}
                  <button
                    id="search-toggle-btn"
                    type="button"
                    onClick={() => {
                      setSearchOpen(true)
                      setMobileMenuOpen(false)
                    }}
                    aria-label="Search subjects"
                    className="inline-flex items-center gap-2 h-9 px-2.5 lg:px-3.5 rounded-full border border-transparent lg:border-gray-200/80 lg:dark:border-zinc-700/80 bg-transparent lg:bg-gray-50/80 lg:dark:bg-zinc-900/70 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                  >
                    <Search className="h-4 w-4 shrink-0" />
                    <span className="hidden lg:inline text-xs font-medium pr-3">
                      Search...
                    </span>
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
              </>
            )}
          </div>

          {/* Separate Floating Sign-in / Profile Pill */}
          {!searchOpen && (
            <div className="hidden sm:flex items-center shrink-0">
              {authUser ? (
                <Link
                  id="nav-profile-btn"
                  href="/profile"
                  aria-label="My Profile"
                  title={authUser.name}
                  className="group inline-flex items-center gap-2 h-12 pl-1.5 pr-3.5 rounded-full border border-white/70 dark:border-white/10 bg-white/75 dark:bg-[#161618]/75 backdrop-blur-2xl shadow-md shadow-gray-900/5 dark:shadow-black/30 ring-1 ring-gray-200/60 dark:ring-white/[0.06] hover:ring-indigo-400/60 dark:hover:ring-indigo-500/50 transition-all shrink-0"
                >
                  {authUser.picture ? (
                    <img
                      src={authUser.picture}
                      alt={authUser.name}
                      className="h-8 w-8 rounded-full object-cover ring-1 ring-gray-200/80 dark:ring-zinc-700"
                    />
                  ) : (
                    <span className="h-8 w-8 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center">
                      {authUser.name.charAt(0).toUpperCase()}
                    </span>
                  )}
                  <span className="text-xs font-semibold text-gray-800 dark:text-gray-100 max-w-[92px] truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {authUser.name.split(" ")[0]}
                  </span>
                </Link>
              ) : (
                <Link
                  id="nav-signin-btn"
                  href="/login"
                  className="group inline-flex items-center gap-2 h-12 pl-2 pr-4 rounded-full border border-white/70 dark:border-white/10 bg-white/80 dark:bg-[#161618]/80 backdrop-blur-2xl shadow-md shadow-gray-900/5 dark:shadow-black/30 ring-1 ring-gray-200/70 dark:ring-white/[0.08] hover:ring-indigo-500/60 dark:hover:ring-indigo-400/60 text-xs font-semibold text-gray-900 dark:text-gray-100 transition-all shrink-0"
                >
                  <span className="h-8 w-8 rounded-full bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                    <LogIn className="h-3.5 w-3.5" />
                  </span>
                  <span>Sign in</span>
                </Link>
              )}
            </div>
          )}

          {/* Floating Results Dropdown beneath the Expanded Search Bar */}
          <AnimatePresence>
            {searchOpen && (
              <motion.div
                id="header-search-dropdown"
                initial={{ opacity: 0, y: -8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.98 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="absolute left-0 right-0 top-full mt-2.5 rounded-3xl border border-gray-200/80 dark:border-zinc-800 bg-white/95 dark:bg-[#151517]/95 backdrop-blur-xl shadow-2xl shadow-gray-900/10 dark:shadow-black/50 overflow-hidden z-30"
              >
                <div className="p-3 sm:p-4 max-h-[380px] overflow-y-auto">
                  {subjectsLoading ? (
                    <div className="text-center py-8 text-sm text-gray-500 dark:text-gray-400">
                      Loading subjects...
                    </div>
                  ) : searchQuery.trim() ? (
                    filteredSubjects.length > 0 ? (
                      <div className="flex flex-col gap-1">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 px-3 pb-1.5">
                          Matching Subjects ({filteredSubjects.length})
                        </p>
                        {filteredSubjects.map((sub) => (
                          <Link
                            id={`search-result-link-${sub.code.toLowerCase()}`}
                            key={sub._id}
                            href={`/subject/${sub.slug}`}
                            onClick={handleCloseSearch}
                            className="flex items-center justify-between gap-3 p-3 rounded-2xl hover:bg-indigo-50/70 dark:hover:bg-indigo-500/10 text-gray-900 dark:text-gray-100 transition-colors"
                          >
                            <div className="min-w-0">
                              <div className="font-semibold text-sm flex items-center gap-2">
                                <span className="text-[11px] px-2 py-0.5 bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 rounded-md font-mono font-bold shrink-0">
                                  {sub.code}
                                </span>
                                <span className="truncate">{sub.name}</span>
                              </div>
                              <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                {sub.department} • Semester {sub.semester} • Reg {sub.regulation}
                              </div>
                            </div>
                            <ArrowRight className="h-4 w-4 text-indigo-500 shrink-0" />
                          </Link>
                        ))}
                        <button
                          type="button"
                          onClick={handleSearchSubmit}
                          className="mt-1.5 w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50/60 dark:bg-indigo-500/10 hover:bg-indigo-100/80 dark:hover:bg-indigo-500/20 transition-colors cursor-pointer"
                        >
                          <span>
                            Search all question papers for &ldquo;{searchQuery.trim()}&rdquo;
                          </span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="text-center py-6 space-y-3">
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          No subjects found for &ldquo;{searchQuery.trim()}&rdquo;
                        </p>
                        <button
                          type="button"
                          onClick={handleSearchSubmit}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition-colors cursor-pointer"
                        >
                          <span>Search question papers instead</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )
                  ) : (
                    <div className="p-2 space-y-3">
                      <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                        Popular Subject Codes
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {POPULAR_CODES.map((code) => (
                          <button
                            key={code}
                            type="button"
                            onClick={() => setSearchQuery(code)}
                            className="text-xs font-mono font-semibold px-3 py-1.5 bg-gray-50 dark:bg-zinc-900 hover:bg-indigo-50 dark:hover:bg-indigo-500/15 text-gray-800 dark:text-gray-200 rounded-full border border-gray-200 dark:border-zinc-800 hover:border-indigo-400 transition-colors cursor-pointer"
                          >
                            {code}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      {/* Subtle Dim Backdrop while Search is Expanded */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={handleCloseSearch}
            className="fixed inset-0 z-40 bg-black/25 backdrop-blur-[2px]"
          />
        )}
      </AnimatePresence>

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
              <Link
                href={authUser ? "/profile" : "/login"}
                onClick={() => setMobileMenuOpen(false)}
                className="text-base font-semibold px-4 py-3 rounded-2xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-between"
              >
                <span>{authUser ? `Profile (${authUser.name})` : "Sign in (Optional)"}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="mt-3 pt-3 border-t border-gray-200 dark:border-zinc-800 text-center text-xs text-gray-500 dark:text-gray-400">
              Arivon &copy; {new Date().getFullYear()}. All rights reserved.
            </div>
          </div>
        </div>
      )}
    </>
  )
}
