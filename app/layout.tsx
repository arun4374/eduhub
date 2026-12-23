import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { ThemeProvider } from '@/components/layout/ThemeProvider'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { BackToTopButton } from '@/components/shared/BackToTopButton'
import { LiveUpdatesFloatingButton } from '@/components/shared/LiveUpdatesFloatingButton'
import { LiveUpdateToast } from '@/components/shared/LiveUpdateToast'
import { Analytics } from "@vercel/analytics/next"
import { SITE_URL } from '@/config/site'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'Arivon - Anna University Study Materials, QP, Notes & Syllabus',
  description: 'Access Anna University question papers, lecture notes, syllabus checklists, and CGPA calculators for all engineering departments. Built for CSE, ECE, EEE, MECH, and CIVIL branches.',
  keywords: 'Anna University, Question Papers, Engineering Notes, Regulation 2021, Syllabus, CSE, ECE, EEE, MECH, CIVIL',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '48x48', type: 'image/x-icon' },
      { url: '/favicon-48x48.png', sizes: '48x48', type: 'image/png' },
      { url: '/favicon-96x96.png', sizes: '96x96', type: 'image/png' },
      { url: '/icon-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon-512x512.png', sizes: '512x512', type: 'image/png' },
    ],
    shortcut: '/favicon.ico',
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  other: {
    'google-adsense-account': 'ca-pub-3699335518824613',
  },
}


export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const siteStructuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'Arivon',
      url: 'https://www.myarivon.in',
      logo: 'https://www.myarivon.in/icon-512x512.png',
      description:
        'Free Anna University study materials hub offering question papers, lecture notes, syllabus checklists, and student calculators.',
      email: 'support@myarivon.in',
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Arivon',
      url: 'https://www.myarivon.in',
      potentialAction: {
        '@type': 'SearchAction',
        target: 'https://www.myarivon.in/question-papers?search={search_term_string}',
        'query-input': 'required name=search_term_string',
      },
    },
  ]

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-3699335518824613"
          crossOrigin="anonymous"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteStructuredData) }}
        />
      </head>
      <body className={`${inter.className} flex flex-col min-h-screen bg-white dark:bg-[#0F0F0F] text-[#111827] dark:text-[#F9FAFB] antialiased selection:bg-indigo-500/20 transition-colors duration-200`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
        >
          {/* Main Top Header Navbar */}
          <Navbar />
          
          {/* Central content canvas */}
          <main className="flex-grow">
            {children}
          </main>
          
          {/* Standard Page Footer */}
          <Footer />

          {/* Floating Live Exam Updates Button */}
          <LiveUpdatesFloatingButton />

          {/* Global Live Update Toast Notification */}
          <LiveUpdateToast />

          {/* Back to Top button */}
          <BackToTopButton />
        </ThemeProvider>
        <Analytics/>
      </body>
    </html>
  )
}
