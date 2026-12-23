import type { Metadata } from "next"
import { SITE_URL } from "@/config/site"

export const metadata: Metadata = {
  title: "Anna University CGPA Calculator (Regulation 2021) | Arivon",
  description:
    "Calculate your cumulative Anna University CGPA across multiple semesters using semester GPAs and credit weights, with instant classification tier.",
  alternates: {
    canonical: `${SITE_URL}/tools/cgpa-calculator`,
  },
  openGraph: {
    title: "Anna University CGPA Calculator (Regulation 2021) | Arivon",
    description:
      "Compute your cumulative CGPA across semesters with credit weights for Anna University Regulation 2021.",
    url: `${SITE_URL}/tools/cgpa-calculator`,
    type: "website",
  },
}

export default function CgpaCalculatorLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
