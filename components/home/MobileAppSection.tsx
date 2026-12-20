'use client'

import React, { useState, useEffect } from "react"
import Image from "next/image"
import {
  Smartphone,
  FileText,
  BookOpen,
  Calculator,
  Bell,
  Users,
  CheckCircle2,
} from "lucide-react"
import { motion } from "motion/react"

const features = [
  {
    icon: FileText,
    title: "Question Papers",
    description: "Quick access to past exams anytime.",
  },
  {
    icon: BookOpen,
    title: "Notes & Syllabus",
    description: "Organized by branch and semester.",
  },
  {
    icon: Calculator,
    title: "Smart Calculators",
    description: "GPA, CGPA & attendance in one tap.",
  },
  {
    icon: Bell,
    title: "Instant Updates",
    description: "Circulars and exam alerts on time.",
  },
]

const mockups = [
  {
    id: "left",
    src: "/App/Notification.jpg",
    darkSrc: "/App/Notification_page_dark.jpg",
    alt: "Arivon App Notifications Screen",
    className:
      "w-[155px] sm:w-[180px] lg:w-[195px] -translate-x-24 sm:-translate-x-32 translate-y-6 -rotate-12 z-0 opacity-90",
    hoverY: 16,
    delay: 0.2,
  },
  {
    id: "right",
    src: "/App/Tools.jpg",
    darkSrc: "/App/Tool_page_dark.jpg",
    alt: "Arivon App Tools Screen",
    className:
      "w-[155px] sm:w-[180px] lg:w-[195px] translate-x-24 sm:translate-x-32 translate-y-6 rotate-12 z-0 opacity-90",
    hoverY: 16,
    delay: 0.3,
  },
  {
    id: "center",
    src: "/App/Home_page.jpg",
    darkSrc: "/App/Home_page_dark.jpg",
    alt: "Arivon App Home Screen",
    className: "w-[185px] sm:w-[215px] lg:w-[235px] z-10",
    hoverY: -8,
    delay: 0.1,
  },
]

export function MobileAppSection() {
  const [interestCount, setInterestCount] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [registered, setRegistered] = useState(false)

  const featureId = "mobile_app_launch"

  useEffect(() => {
    const fetchInterestData = async () => {
      setIsLoading(true)
      try {
        const response = await fetch(`/api/interest?featureId=${featureId}`)
        const data = await response.json()
        if (data.success) {
          setInterestCount(data.count)
        }
      } catch (error) {
        console.error("Failed to fetch interest data:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchInterestData()
  }, [])

  const handleRegisterInterest = async () => {
    if (registered) return
    setRegistered(true)
    setInterestCount((prev) => prev + 1)
    if (isLoading) setIsLoading(false)

    try {
      const response = await fetch("/api/interest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ featureId }),
      })
      const data = await response.json()
      if (response.ok && data.success) {
        setInterestCount(data.count)
      } else {
        setRegistered(false)
        setInterestCount((prev) => Math.max(0, prev - 1))
        console.error("Failed to register interest:", data.message)
      }
    } catch (error) {
      setRegistered(false)
      setInterestCount((prev) => Math.max(0, prev - 1))
      console.error("An error occurred while registering interest:", error)
    }
  }

  return (
    <section
      id="mobile-app-section"
      className="py-16 md:py-24 bg-white dark:bg-[#0F0F0F] transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2rem] border border-gray-200 dark:border-zinc-800 bg-gradient-to-br from-gray-50 via-white to-indigo-50/60 dark:from-[#151518] dark:via-[#121215] dark:to-indigo-950/25">
          {/* Decorative ambient glow */}
          <div className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-indigo-500/10 dark:bg-indigo-500/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-violet-500/10 dark:bg-violet-500/10 blur-3xl" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center p-8 sm:p-12 lg:p-16">
            {/* Left: Content */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5 }}
              className="lg:col-span-6 text-center lg:text-left"
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 text-xs font-semibold border border-indigo-200/70 dark:border-indigo-500/30 mb-6">
                <Smartphone className="h-3.5 w-3.5" />
                <span>Arivon Mobile App</span>
                <span className="h-1 w-1 rounded-full bg-indigo-400" />
                <span className="text-indigo-600/80 dark:text-indigo-300/80">
                  Coming Soon
                </span>
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-extrabold tracking-tight leading-[1.15] text-gray-900 dark:text-gray-50">
                Your campus, right in{" "}
                <span className="bg-gradient-to-r from-indigo-600 to-violet-600 dark:from-indigo-400 dark:to-violet-400 bg-clip-text text-transparent">
                  your pocket.
                </span>
              </h2>

              <p className="mt-4 text-base text-gray-600 dark:text-gray-400 leading-relaxed max-w-lg mx-auto lg:mx-0">
                Access Anna University question papers, curated notes, and
                essential student utilities seamlessly from your phone.
              </p>

              {/* 2x2 Feature Grid */}
              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-left max-w-lg mx-auto lg:mx-0">
                {features.map((feature) => {
                  const Icon = feature.icon
                  return (
                    <div
                      key={feature.title}
                      className="flex items-start gap-3 p-3.5 rounded-2xl bg-white/80 dark:bg-zinc-900/60 border border-gray-200/70 dark:border-zinc-800/80"
                    >
                      <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 shrink-0">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 leading-tight">
                          {feature.title}
                        </h3>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 leading-snug">
                          {feature.description}
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Action Row (No APK button) */}
              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                {!registered ? (
                  <button
                    id="mobile-app-interest-btn"
                    type="button"
                    onClick={handleRegisterInterest}
                    aria-label="Notify me when Arivon launches on Google Play"
                    className="group inline-flex items-center rounded-xl transition-transform duration-200 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer"
                  >
                    <Image
                      src="/App/GetItOnGooglePlay.svg"
                      alt="Get it on Google Play"
                      width={186}
                      height={54}
                      priority
                    />
                  </button>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-sm font-semibold"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>Thanks! You&apos;re on the early-access list.</span>
                  </motion.div>
                )}

                <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/80 dark:bg-zinc-900/70 border border-gray-200/80 dark:border-zinc-800 text-xs font-medium text-gray-600 dark:text-gray-400">
                  <Users className="h-3.5 w-3.5 text-indigo-500 shrink-0" />
                  {isLoading ? (
                    <span className="h-3.5 w-24 rounded bg-gray-200 dark:bg-zinc-800 animate-pulse" />
                  ) : (
                    <span>
                      <strong className="font-semibold text-gray-900 dark:text-gray-100">
                        {interestCount.toLocaleString("en-IN")}
                      </strong>{" "}
                      students waiting
                    </span>
                  )}
                </div>
              </div>
            </motion.div>

            {/* Right: Clean Fanned Device Showcase */}
            <div className="lg:col-span-6 relative h-[380px] sm:h-[450px] lg:h-[490px] flex items-center justify-center">
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="h-64 w-64 sm:h-80 sm:w-80 rounded-full bg-indigo-500/15 dark:bg-indigo-500/20 blur-3xl" />
              </div>

              {mockups.map((mockup) => (
                <div
                  key={mockup.id}
                  className={`absolute ${mockup.className}`}
                >
                  <motion.div
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    whileHover={{ y: -6 }}
                    viewport={{ once: true, margin: "-60px" }}
                    transition={{
                      duration: 0.65,
                      delay: mockup.delay,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="relative w-full aspect-[9/19] rounded-[1.85rem] sm:rounded-[2.25rem] border-[6px] border-gray-900 dark:border-zinc-800 bg-gray-900 overflow-hidden shadow-2xl shadow-gray-900/25 dark:shadow-black/60 ring-1 ring-black/5 dark:ring-white/10"
                  >
                    {/* Light mode screenshot */}
                    <Image
                      src={mockup.src}
                      alt={mockup.alt}
                      fill
                      sizes="(max-width: 640px) 185px, 235px"
                      className="object-cover block dark:hidden"
                    />
                    {/* Dark mode screenshot */}
                    <Image
                      src={mockup.darkSrc}
                      alt={mockup.alt}
                      fill
                      sizes="(max-width: 640px) 185px, 235px"
                      className="object-cover hidden dark:block"
                    />
                  </motion.div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
