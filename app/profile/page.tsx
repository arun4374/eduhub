import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { Bookmark, UploadCloud, Bug, ArrowUpRight } from "lucide-react"
import { getSessionUser } from "@/lib/auth"
import dbConnect from "@/lib/dbConnect"
import User from "@/models/user"
import Profile from "@/models/profile"
import Report from "@/models/Report"
import Contribution from "@/models/Contribution"
import { ProfileForm } from "@/components/profile/ProfileForm"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "My Profile | Arivon",
  description: "Manage your Arivon student profile, saved bookmarks, contributions, and reports.",
  robots: { index: false },
}

const STATUS_PILL: Record<string, string> = {
  pending:
    "bg-amber-50 text-amber-700 border-amber-200/70 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30",
  in_progress:
    "bg-sky-50 text-sky-700 border-sky-200/70 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30",
  resolved:
    "bg-emerald-50 text-emerald-700 border-emerald-200/70 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30",
  approved:
    "bg-emerald-50 text-emerald-700 border-emerald-200/70 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30",
  closed:
    "bg-gray-100 text-gray-600 border-gray-200 dark:bg-zinc-800 dark:text-gray-400 dark:border-zinc-700",
  rejected:
    "bg-red-50 text-red-700 border-red-200/70 dark:bg-red-500/15 dark:text-red-300 dark:border-red-500/30",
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
  let reports: { ticketId: string; category: string; status: string; createdAt: string }[] = []
  let contributions: {
    submissionId: string
    subjectCode: string
    subjectName: string
    materialType: string
    status: string
    createdAt: string
  }[] = []

  try {
    await dbConnect()
    const userDoc = await User.findById(session.userId)
      .select("name email profilePicture")
      .lean()

    const userEmail = ((userDoc as any)?.email || session.email).toLowerCase().trim()

    const [profileDoc, reportDocs, contributionDocs] = await Promise.all([
      userDoc ? Profile.findOne({ userId: (userDoc as any)._id }).lean() : null,
      Report.find({ email: userEmail })
        .select("ticketId category status createdAt")
        .sort({ createdAt: -1 })
        .limit(10)
        .lean(),
      Contribution.find({ contributorEmail: userEmail })
        .select("submissionId subjectCode subjectName materialType status createdAt")
        .sort({ createdAt: -1 })
        .limit(10)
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
    }

    reports = JSON.parse(JSON.stringify(reportDocs || []))
    contributions = JSON.parse(JSON.stringify(contributionDocs || []))
  } catch (error) {
    console.error("ProfilePage DB fetch failed:", error)
  }

  return (
    <main className="relative min-h-[75vh] bg-white dark:bg-[#0F0F0F] transition-colors duration-200 overflow-hidden">
      <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-72 w-[48rem] rounded-full bg-gradient-to-tr from-indigo-500/10 via-violet-500/10 to-sky-500/5 dark:from-indigo-500/15 dark:via-violet-500/10 dark:to-sky-500/5 blur-3xl" />

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16 sm:pt-32 sm:pb-20 space-y-8">
        <div className="space-y-2">
          <div className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-500/30">
            Account
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-gray-50 tracking-tight">
            My Profile
          </h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">
            Manage your branch, saved subjects, contributions, and reported tickets.
          </p>
        </div>

        <ProfileForm initialUser={initialUser} />

        {/* Saved Bookmarks */}
        <section className="p-6 sm:p-7 rounded-3xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-zinc-800/80">
            <div className="flex items-center gap-2.5">
              <span className="p-2 rounded-xl bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400">
                <Bookmark className="h-4 w-4" />
              </span>
              <h2 className="text-base font-bold text-gray-900 dark:text-gray-50">
                Saved Subjects &amp; Papers
              </h2>
            </div>
            <span className="text-xs font-mono text-gray-500 dark:text-gray-400">
              {bookmarks.length}
            </span>
          </div>

          {bookmarks.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {bookmarks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-gray-50/70 dark:bg-zinc-900/50 border border-gray-200/70 dark:border-zinc-800 hover:border-indigo-400 transition-colors"
                >
                  <div className="min-w-0">
                    {item.code && (
                      <span className="inline-block font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 mb-1">
                        {item.code}
                      </span>
                    )}
                    <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 truncate">
                      {item.title}
                    </p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-gray-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 shrink-0" />
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
              No saved items yet. Click <strong>Save</strong> on any subject page
              to bookmark it here.
            </p>
          )}
        </section>

        {/* My Activity: Contributions & Reports */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Contributions */}
          <section className="p-6 rounded-3xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-zinc-800/80">
              <div className="flex items-center gap-2.5">
                <span className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400">
                  <UploadCloud className="h-4 w-4" />
                </span>
                <h2 className="text-base font-bold text-gray-900 dark:text-gray-50">
                  My Contributions
                </h2>
              </div>
              <Link
                href="/contribute"
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                + New
              </Link>
            </div>

            {contributions.length > 0 ? (
              <div className="space-y-2.5">
                {contributions.map((c) => (
                  <div
                    key={c.submissionId}
                    className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-gray-50/70 dark:bg-zinc-900/50 border border-gray-200/60 dark:border-zinc-800"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-mono font-bold text-gray-800 dark:text-gray-200 truncate">
                        {c.subjectCode} · {c.subjectName}
                      </p>
                      <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">
                        {c.submissionId}
                      </p>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border capitalize shrink-0 ${
                        STATUS_PILL[c.status] || STATUS_PILL.pending
                      }`}
                    >
                      {c.status}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-gray-500 dark:text-gray-400">
                No study material submissions yet.
              </p>
            )}
          </section>

          {/* Reports */}
          <section className="p-6 rounded-3xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-zinc-800/80">
              <div className="flex items-center gap-2.5">
                <span className="p-2 rounded-xl bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400">
                  <Bug className="h-4 w-4" />
                </span>
                <h2 className="text-base font-bold text-gray-900 dark:text-gray-50">
                  My Issue Reports
                </h2>
              </div>
              <Link
                href="/report"
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                + Report
              </Link>
            </div>

            {reports.length > 0 ? (
              <div className="space-y-2.5">
                {reports.map((r) => (
                  <Link
                    key={r.ticketId}
                    href={`/report/status?ticketId=${r.ticketId}`}
                    className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-gray-50/70 dark:bg-zinc-900/50 border border-gray-200/60 dark:border-zinc-800 hover:border-indigo-400 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-mono font-bold text-gray-800 dark:text-gray-200">
                        {r.ticketId}
                      </p>
                      <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5 capitalize">
                        {r.category.replace("_", " ")} ·{" "}
                        {new Date(r.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border capitalize shrink-0 ${
                        STATUS_PILL[r.status] || STATUS_PILL.pending
                      }`}
                    >
                      {r.status.replace("_", " ")}
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-xs text-gray-500 dark:text-gray-400">
                No issue reports submitted with this email.
              </p>
            )}
          </section>
        </div>
      </div>
    </main>
  )
}
