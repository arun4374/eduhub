import type { Metadata } from "next"
import { SITE_URL } from "@/config/site"

export const metadata: Metadata = {
  title: "Anna University Semester GPA Calculator (R2021) | Arivon",
  description:
    "Calculate your Anna University semester GPA instantly by entering subject credits and letter grades (O, A+, A, B+, B, C) under Regulation 2021.",
  alternates: {
    canonical: `${SITE_URL}/tools/gpa-calculator`,
  },
  openGraph: {
    title: "Anna University Semester GPA Calculator (R2021) | Arivon",
    description:
      "Instant Anna University semester GPA calculator using Regulation 2021 grade points and subject credits.",
    url: `${SITE_URL}/tools/gpa-calculator`,
    type: "website",
  },
}

export default function GpaCalculatorLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
