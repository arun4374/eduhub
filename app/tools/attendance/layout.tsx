import type { Metadata } from "next"
import { SITE_URL } from "@/config/site"

export const metadata: Metadata = {
  title: "Attendance Percentage Calculator (75% Rule) | Arivon",
  description:
    "Calculate your current college attendance percentage and find out how many classes you can skip or must attend to maintain Anna University's 75% requirement.",
  alternates: {
    canonical: `${SITE_URL}/tools/attendance`,
  },
  openGraph: {
    title: "Attendance Percentage Calculator (75% Rule) | Arivon",
    description:
      "Track your 75% attendance requirement instantly. Know how many classes to attend or safely skip.",
    url: `${SITE_URL}/tools/attendance`,
    type: "website",
  },
}

export default function AttendanceLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
