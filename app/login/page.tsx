import type { Metadata } from "next"
import Link from "next/link"
import Image from "next/image"
import { redirect } from "next/navigation"
import { ArrowLeft, AlertCircle } from "lucide-react"
import { getSessionUser } from "@/lib/auth"

export const metadata: Metadata = {
  title: "Sign In (Optional) | Arivon",
  description:
    "Sign in optionally with Google to save your Anna University department, semester, bookmarks, and study tools across devices.",
  robots: { index: false },
}

const ERROR_MESSAGES: Record<string, string> = {
  oauth_not_configured:
    "Google Sign-In is not configured yet (missing GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET).",
  access_denied:
    "Google sign-in was cancelled. You can continue browsing without signing in.",
  invalid_state: "Login session expired. Please try signing in again.",
  token_exchange_failed:
    "Could not complete Google verification. Please try again.",
  userinfo_failed: "Could not read your Google profile. Please try again.",
  server_error: "Something went wrong on our end. Please try again.",
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>
}) {
  const session = await getSessionUser()
  if (session) {
    redirect("/profile")
  }

  const params = await searchParams
  const errorMessage = params?.error
    ? ERROR_MESSAGES[params.error] || "Unable to sign in right now."
    : null
  const nextUrl =
    params?.next && params.next.startsWith("/") ? params.next : "/profile"

  return (
    <main className="relative min-h-[82vh] flex items-center justify-center bg-white dark:bg-[#0F0F0F] px-4 sm:px-6 pt-28 pb-16 sm:pt-32 sm:pb-20 overflow-hidden">
      <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-80 w-[40rem] rounded-full bg-gradient-to-tr from-indigo-500/12 via-violet-500/8 to-sky-500/8 dark:from-indigo-500/18 dark:via-violet-500/12 dark:to-sky-500/10 blur-3xl" />

      <div className="relative z-10 w-full max-w-sm space-y-5">
        <div className="p-7 sm:p-8 rounded-3xl border border-gray-200/90 dark:border-zinc-800 bg-white/90 dark:bg-[#161618]/90 backdrop-blur-xl shadow-xl shadow-gray-900/5 dark:shadow-black/40 space-y-6 text-center">
          {/* App Icon + Simple Title */}
          <div className="space-y-3">
            <div className="mx-auto w-12 h-12 rounded-2xl overflow-hidden border border-gray-200/80 dark:border-zinc-700/80 shadow-sm">
              <Image
                src="/app_icon.png"
                alt="Arivon"
                width={48}
                height={48}
                className="w-full h-full object-cover scale-110"
              />
            </div>
            <div className="space-y-1.5">
              <h1 className="text-2xl font-extrabold text-gray-900 dark:text-gray-50 tracking-tight">
                Sign in to Arivon
              </h1>
              <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
                Optional Google sign-in to sync your saved subjects, CGPA, and
                attendance across devices.
              </p>
            </div>
          </div>

          {errorMessage && (
            <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-red-50/80 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 text-xs text-red-700 dark:text-red-300 text-left">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Google Sign-In Button */}
          <a
            href={`/api/auth/google?next=${encodeURIComponent(nextUrl)}`}
            className="w-full h-12 px-5 rounded-2xl border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-gray-50 dark:hover:bg-zinc-800 hover:border-indigo-400 dark:hover:border-indigo-500/60 flex items-center justify-center gap-3 text-sm font-semibold text-gray-900 dark:text-gray-100 shadow-sm transition-all"
          >
            <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            <span>Continue with Google</span>
          </a>

          <p className="text-[11px] text-gray-400 dark:text-gray-500 leading-relaxed">
            No password needed. Deactivated accounts are automatically restored
            if you sign back in within 30 days.
          </p>
        </div>

        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Continue without signing in</span>
          </Link>
        </div>
      </div>
    </main>
  )
}
