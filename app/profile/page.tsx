import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { getSessionUser, isUserAdmin } from "@/lib/auth"
import dbConnect from "@/lib/dbConnect"
import User from "@/models/user"
import Profile from "@/models/profile"
import Report from "@/models/Report"
import Contribution from "@/models/Contribution"
import ActivityLog from "@/models/ActivityLog"
import {
  ProfileDashboard,
  type ActivityEntry,
} from "@/components/profile/ProfileDashboard"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "My Profile & Activity | Arivon",
  description:
    "Manage your Arivon student profile, saved bookmarks, account activity log, contributions, and reports.",
  robots: { index: false },
}

export default async function ProfilePage() {
  const session = await getSessionUser()
  if (!session) {
    redirect("/login?next=/profile")
  }

  let initialUser = {
    name: session.name,
    email: session.email,
    picture: session.picture || "",
    department: "",
    semester: "",
    institute: "",
  }
  let bookmarks: { kind: string; title: string; code?: string; href: string }[] = []
  let reports: {
    ticketId: string
    category: string
    status: string
    createdAt: string
  }[] = []
  let contributions: {
    submissionId: string
    subjectCode: string
    subjectName: string
    materialType: string
    status: string
    createdAt: string
  }[] = []
  let activities: ActivityEntry[] = []
  let studyData: {
    cgpaValue?: number | null
    attendancePercentage?: number | null
    attendanceConducted?: string
    attendanceAttended?: string
    updatedAt?: string | null
  } | null = null
  let recentSubjects: {
    slug: string
    code: string
    name: string
    department?: string
    semester?: number | null
    viewedAt?: string
  }[] = []

  try {
    await dbConnect()
    const userDoc = await User.findById(session.userId)
      .select("name email profilePicture lastLogin")
      .lean()

    const userEmail = ((userDoc as any)?.email || session.email)
      .toLowerCase()
      .trim()

    const [profileDoc, reportDocs, contributionDocs, activityDocs] =
      await Promise.all([
        userDoc ? Profile.findOne({ userId: (userDoc as any)._id }).lean() : null,
        Report.find({ email: userEmail })
          .select("ticketId category status createdAt")
          .sort({ createdAt: -1 })
          .limit(15)
          .lean(),
        Contribution.find({ contributorEmail: userEmail })
          .select("submissionId subjectCode subjectName materialType status createdAt")
          .sort({ createdAt: -1 })
          .limit(15)
          .lean(),
        ActivityLog.find({ email: userEmail })
          .sort({ createdAt: -1 })
          .limit(30)
          .lean(),
      ])

    if (userDoc) {
      initialUser = {
        name: (userDoc as any).name || session.name,
        email: (userDoc as any).email || session.email,
        picture: (userDoc as any).profilePicture || session.picture || "",
        department: (profileDoc as any)?.department || "",
        semester: (profileDoc as any)?.semester || "",
        institute: (profileDoc as any)?.institute || "",
      }
      bookmarks = JSON.parse(
        JSON.stringify((profileDoc as any)?.bookmarks || [])
      )
      if ((profileDoc as any)?.studyData) {
        studyData = JSON.parse(JSON.stringify((profileDoc as any).studyData))
      }
      if (Array.isArray((profileDoc as any)?.recentSubjects)) {
        recentSubjects = JSON.parse(
          JSON.stringify((profileDoc as any).recentSubjects)
        )
      }
    }

    reports = JSON.parse(JSON.stringify(reportDocs || []))
    contributions = JSON.parse(JSON.stringify(contributionDocs || []))
    activities = JSON.parse(JSON.stringify(activityDocs || []))

    // Backfill initial timeline for accounts created before ActivityLog was added
    if (activities.length === 0) {
      const synthetic: ActivityEntry[] = []
      if ((userDoc as any)?.lastLogin) {
        synthetic.push({
          _id: "last-login",
          action: "login",
          title: "Signed in with Google",
          detail: "Last recorded sign-in",
          createdAt: new Date((userDoc as any).lastLogin).toISOString(),
        })
      }
      for (const r of reports) {
        synthetic.push({
          _id: `rep-${r.ticketId}`,
          action: "report_submit",
          title: `Submitted issue report (${r.ticketId})`,
          detail: `Category: ${r.category.replace("_", " ")}`,
          href: `/report/status?ticketId=${r.ticketId}`,
          createdAt: r.createdAt,
        })
      }
      for (const c of contributions) {
        synthetic.push({
          _id: `con-${c.submissionId}`,
          action: "contribution_submit",
          title: `Contributed ${c.subjectCode} · ${c.subjectName}`,
          detail: `Submission ${c.submissionId}`,
          createdAt: c.createdAt,
        })
      }
      activities = synthetic.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
    }
  } catch (error) {
    console.error("ProfilePage DB fetch failed:", error)
  }

  return (
    <main className="relative min-h-[75vh] bg-white dark:bg-[#0F0F0F] transition-colors duration-200 overflow-hidden">
      <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-72 w-[48rem] rounded-full bg-gradient-to-tr from-indigo-500/10 via-violet-500/10 to-sky-500/5 dark:from-indigo-500/15 dark:via-violet-500/10 dark:to-sky-500/5 blur-3xl" />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16 sm:pt-32 sm:pb-20 space-y-8">
        <div className="space-y-2">
          <div className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-500/30">
            Account
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-gray-50 tracking-tight">
            Student Dashboard
          </h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">
            View your activity log, saved items, and academic preferences.
          </p>
        </div>

        <ProfileDashboard
          initialUser={initialUser}
          isAdmin={await isUserAdmin(session.email)}
          bookmarks={bookmarks}
          reports={reports}
          contributions={contributions}
          activities={activities}
          studyData={studyData}
          recentSubjects={recentSubjects}
        />
      </div>
    </main>
  )
}
