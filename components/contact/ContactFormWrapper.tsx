"use client"

import { Mail } from "lucide-react"
import { GoogleReCaptchaProvider } from "react-google-recaptcha-v3"
import { ContactForm } from "@/components/contact/ContactForm"

export function ContactFormWrapper() {
  const recaptchaSiteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY

  if (!recaptchaSiteKey) {
    return (
      <div className="py-10 px-6 text-center rounded-2xl bg-gray-50 dark:bg-zinc-900/60 border border-dashed border-gray-300 dark:border-zinc-700 space-y-3">
        <div className="w-11 h-11 rounded-2xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto">
          <Mail className="h-5 w-5" />
        </div>
        <h3 className="text-base font-bold text-gray-900 dark:text-gray-100">
          Contact form is temporarily unavailable
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-400 max-w-sm mx-auto">
          Please configure{" "}
          <code className="px-1.5 py-0.5 rounded bg-gray-200/70 dark:bg-zinc-800 text-xs font-mono">
            NEXT_PUBLIC_RECAPTCHA_SITE_KEY
          </code>{" "}
          or reach out directly via email.
        </p>
        <a
          href="mailto:support@myarivon.in"
          className="inline-flex items-center gap-2 mt-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white text-sm font-semibold transition-colors"
        >
          <Mail className="h-4 w-4" />
          Email support@myarivon.in
        </a>
      </div>
    )
  }

  return (
    <GoogleReCaptchaProvider
      reCaptchaKey={recaptchaSiteKey}
      scriptProps={{ async: true, defer: true, appendTo: "body" }}
    >
      <ContactForm />
    </GoogleReCaptchaProvider>
  )
}
