import type { Metadata } from "next"
import Link from "next/link"
import { Mail, MapPin, Clock, AlertCircle, ArrowUpRight } from "lucide-react"
import { ContactFormWrapper } from "@/components/contact/ContactFormWrapper"

export const metadata: Metadata = {
  title: "Contact Us | Arivon",
  description:
    "Get in touch with the Arivon team. We'd love to hear your questions, feedback, or suggestions.",
  alternates: {
    canonical: "https://www.myarivon.in/contact",
  },
}

export default function ContactPage() {
  return (
    <main className="relative min-h-[70vh] bg-white dark:bg-[#0F0F0F] transition-colors duration-200 overflow-hidden">
      {/* Subtle top radial glow */}
      <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-72 w-[48rem] rounded-full bg-gradient-to-tr from-indigo-500/10 via-violet-500/10 to-sky-500/5 dark:from-indigo-500/15 dark:via-violet-500/10 dark:to-sky-500/5 blur-3xl" />

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-12 sm:pt-32 sm:pb-16">
        {/* Centered Header */}
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
          <div className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-500/30">
            Support
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-gray-50 tracking-tight">
            Contact Us
          </h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 leading-relaxed">
            Have a question, suggestion, or feedback? Send us a message and our
            team will get back to you promptly.
          </p>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left: Contact Info */}
          <div className="lg:col-span-5 space-y-4">
            <div className="p-6 rounded-3xl border border-gray-200 dark:border-zinc-800 bg-gray-50/70 dark:bg-[#161618] space-y-6">
              <div>
                <h2 className="text-lg font-bold text-gray-900 dark:text-gray-50">
                  Get in touch
                </h2>
                <p className="mt-1 text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                  Reach out directly through email or use the form beside this
                  card.
                </p>
              </div>

              <div className="space-y-4">
                <div className="flex items-start gap-3.5">
                  <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 shrink-0">
                    <Mail className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                      Email
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                      For support and general inquiries
                    </p>
                    <a
                      href="mailto:support@myarivon.in"
                      className="inline-block mt-1 text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 hover:underline"
                    >
                      support@myarivon.in
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 shrink-0">
                    <Clock className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                      Response Time
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                      Typically within 24–48 hours
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="p-2.5 rounded-xl bg-sky-50 dark:bg-sky-500/15 text-sky-600 dark:text-sky-400 shrink-0">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                      Location
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                      Tamil Nadu, India
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick link to Report an Issue */}
            <Link
              href="/report"
              className="group flex items-center justify-between gap-3 p-5 rounded-3xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] hover:border-indigo-300 dark:hover:border-indigo-500/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400 shrink-0">
                  <AlertCircle className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                    Found a broken PDF or bug?
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Report it directly for faster resolution.
                  </p>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 text-gray-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
            </Link>
          </div>

          {/* Right: Form Card */}
          <div className="lg:col-span-7 p-6 sm:p-8 rounded-3xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] shadow-sm">
            <ContactFormWrapper />
          </div>
        </div>
      </div>
    </main>
  )
}
