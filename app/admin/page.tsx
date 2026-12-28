import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { getSessionUser, getAdminAccess, isAdminEmail } from "@/lib/auth"
import { AdminDeniedView } from "@/components/admin/AdminDeniedView"
import {
  ALL_ADMIN_PERMISSIONS,
  sanitizeAdminPermissions,
} from "@/lib/adminPermissions"
import dbConnect from "@/lib/dbConnect"
import Contribution from "@/models/Contribution"
import Report from "@/models/Report"
import User from "@/models/user"
import Profile from "@/models/profile"
import Update from "@/models/updates"
import DocumentModel from "@/models/document"
import Subject from "@/models/subject"
import ForumPost from "@/models/ForumPost"
import Video from "@/models/Video"
import ImportantQuestion from "@/models/ImportantQuestion"
import AdminAuditLog from "@/models/AdminAuditLog"
import { AdminDashboard } from "@/components/admin/AdminDashboard"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Admin Dashboard | Arivon",
  description: "Moderation dashboard for Arivon contributions and issue reports.",
  robots: { index: false },
}

export default async function AdminPage() {
  const session = await getSessionUser()
  if (!session) {
    redirect("/login?next=/admin")
  }

  const access = await getAdminAccess(session.email)
  if (!access.isAdmin) {
    return <AdminDeniedView email={session.email} />
  }

  const can = (perm: (typeof ALL_ADMIN_PERMISSIONS)[number]) =>
    access.isSuperAdmin || access.permissions.includes(perm)

  await dbConnect()

  const [
    contributionsRaw,
    reportsRaw,
    totalUsers,
    updatesRaw,
    usersRaw,
    documentsRaw,
    subjectsRaw,
    forumRaw,
    videosRaw,
    importantRaw,
    auditLogsRaw,
  ] = await Promise.all([
    can("contributions")
      ? Contribution.find({}).sort({ createdAt: -1 }).limit(100).lean()
      : Promise.resolve([]),
    can("reports")
      ? Report.find({}).sort({ createdAt: -1 }).limit(100).lean()
      : Promise.resolve([]),
    can("users")
      ? User.countDocuments({ isDeleted: { $ne: true } })
      : Promise.resolve(0),
    can("updates")
      ? Update.find({}).sort({ createdAt: -1 }).limit(50).lean()
      : Promise.resolve([]),
    can("users")
      ? User.find({})
          .select(
            "name email profilePicture lastLogin createdAt isDeleted deletedAt role adminPermissions"
          )
          .sort({ lastLogin: -1, createdAt: -1 })
          .limit(200)
          .lean()
      : Promise.resolve([]),
    can("documents")
      ? DocumentModel.find({}).sort({ createdAt: -1 }).lean()
      : Promise.resolve([]),
    can("subjects") || can("documents") || can("important_questions")
      ? Subject.find({})
          .select("code name department semester regulation slug description syllabus_markdown")
          .sort({ department: 1, semester: 1, code: 1 })
          .lean()
      : Promise.resolve([]),
    can("forum")
      ? ForumPost.find({}).sort({ isPinned: -1, createdAt: -1 }).limit(100).lean()
      : Promise.resolve([]),
    can("videos")
      ? Video.find({}).sort({ createdAt: -1 }).lean()
      : Promise.resolve([]),
    can("important_questions")
      ? ImportantQuestion.find({}).sort({ updatedAt: -1 }).lean()
      : Promise.resolve([]),
    access.isSuperAdmin
      ? AdminAuditLog.find({}).sort({ createdAt: -1 }).limit(100).lean()
      : Promise.resolve([]),
  ])

  const userIds = (usersRaw as any[]).map((u) => u._id)
  const profilesRaw =
    can("users") && userIds.length > 0
      ? await Profile.find({ userId: { $in: userIds } })
          .select("userId department semester institute bookmarks")
          .lean()
      : []
  const profileMap = new Map<string, any>()
  for (const p of profilesRaw as any[]) {
    profileMap.set(String(p.userId), p)
  }

  const initialContributions = (contributionsRaw as any[]).map((c) => ({
    submissionId: c.submissionId,
    contributorName: c.contributorName,
    contributorEmail: c.contributorEmail,
    materialType: c.materialType,
    department: c.department,
    regulation: c.regulation,
    semester: c.semester,
    subjectCode: c.subjectCode,
    subjectName: c.subjectName,
    externalLink: c.externalLink || "",
    fileName: c.fileName || "",
    notes: c.notes || "",
    status: c.status,
    createdAt: c.createdAt ? new Date(c.createdAt).toISOString() : "",
  }))

  const initialReports = (reportsRaw as any[]).map((r) => ({
    ticketId: r.ticketId,
    name: r.name || "",
    email: r.email || "",
    category: r.category,
    pageUrl: r.pageUrl,
    description: r.description,
    status: r.status,
    createdAt: r.createdAt ? new Date(r.createdAt).toISOString() : "",
  }))

  const initialUpdates = (updatesRaw as any[]).map((u) => ({
    _id: String(u._id),
    title: u.title || "Announcement",
    description: u.description || u.message || "",
    content: u.content || u.message || "",
    type: u.type || "news",
    link: u.link || "",
    isImportant: Boolean(u.isImportant),
    createdAt: u.createdAt ? new Date(u.createdAt).toISOString() : "",
  }))

  const initialUsers = (usersRaw as any[]).map((u) => {
    const p = profileMap.get(String(u._id))
    const isSuper = isAdminEmail(u.email)
    return {
      _id: String(u._id),
      name: u.name || "Student",
      email: u.email,
      profilePicture: u.profilePicture || "",
      lastLogin: u.lastLogin ? new Date(u.lastLogin).toISOString() : "",
      createdAt: u.createdAt ? new Date(u.createdAt).toISOString() : "",
      isDeleted: Boolean(u.isDeleted),
      deletedAt: u.deletedAt ? new Date(u.deletedAt).toISOString() : null,
      department: p?.department || "",
      semester: p?.semester || "",
      institute: p?.institute || "",
      bookmarkCount: Array.isArray(p?.bookmarks) ? p.bookmarks.length : 0,
      isSuperAdmin: isSuper,
      isAdmin: isSuper || u.role === "admin",
      adminPermissions: isSuper
        ? [...ALL_ADMIN_PERMISSIONS]
        : sanitizeAdminPermissions(u.adminPermissions),
    }
  })

  const initialDocuments = (documentsRaw as any[]).map((d) => ({
    _id: String(d._id),
    subjectId: String(d.subjectId),
    type: d.type,
    slug: d.slug || "",
    subject_name: d.subject_name,
    code: d.code,
    file_url: d.file_url,
    pdf_filename: d.pdf_filename,
    exam_period: d.exam_period || "",
    regulation: d.regulation,
    department: d.department,
    semester: d.semester,
    addedDate: d.addedDate || "",
    createdAt: d.createdAt ? new Date(d.createdAt).toISOString() : "",
  }))

  const initialSubjects = (subjectsRaw as any[]).map((s) => ({
    _id: String(s._id),
    code: s.code,
    name: s.name,
    department: s.department,
    semester: s.semester,
    regulation: s.regulation,
    slug: s.slug,
    description: s.description || "",
    syllabus_markdown: s.syllabus_markdown || "",
  }))

  const initialForumPosts = (forumRaw as any[]).map((p) => ({
    _id: String(p._id),
    title: p.title,
    slug: p.slug,
    category: p.category,
    department: p.department || "",
    subjectCode: p.subjectCode || "",
    authorName: p.authorName,
    authorEmail: p.authorEmail,
    replyCount: Array.isArray(p.replies) ? p.replies.length : 0,
    upvoteCount: Array.isArray(p.upvotes) ? p.upvotes.length : 0,
    isPinned: Boolean(p.isPinned),
    isLocked: Boolean(p.isLocked),
    isSolved: Boolean(p.isSolved),
    createdAt: p.createdAt ? new Date(p.createdAt).toISOString() : "",
  }))

  const initialVideos = (videosRaw as any[]).map((v) => ({
    _id: String(v._id),
    title: v.title,
    topic: v.topic,
    youtubeUrl: v.youtubeUrl,
    videoId: v.videoId || "",
    playlistId: v.playlistId || "",
    isPlaylist: Boolean(v.isPlaylist),
    channelName: v.channelName || "YouTube",
    department: v.department || "ALL",
    semester: v.semester || "",
    subjectCode: v.subjectCode || "",
    unit: v.unit || "",
    duration: v.duration || "",
    createdAt: v.createdAt ? new Date(v.createdAt).toISOString() : "",
  }))

  const initialAuditLogs = (auditLogsRaw as any[]).map((l) => ({
    _id: String(l._id),
    actorEmail: l.actorEmail,
    actorName: l.actorName || "",
    action: l.action,
    section: l.section,
    target: l.target || "",
    details: l.details || "",
    createdAt: l.createdAt ? new Date(l.createdAt).toISOString() : "",
  }))

  const initialImportantQuestions = (importantRaw as any[]).map((iq) => ({
    _id: String(iq._id),
    title: iq.title,
    slug: iq.slug,
    subjectCode: iq.subjectCode,
    subjectName: iq.subjectName,
    department: iq.department,
    semester: iq.semester || "",
    regulation: iq.regulation || "2021",
    examSession: iq.examSession || "",
    authorName: iq.authorName || "Arivon Team",
    description: iq.description || "",
    units: Array.isArray(iq.units) ? iq.units : [],
    partC: Array.isArray(iq.partC) ? iq.partC : [],
    syllabusMarkdown: iq.syllabusMarkdown || "",
    tags: Array.isArray(iq.tags) ? iq.tags : [],
    views: Number(iq.views || 0),
    isPublished: iq.isPublished !== false,
    updatedAt: iq.updatedAt ? new Date(iq.updatedAt).toISOString() : "",
  }))

  return (
    <AdminDashboard
      adminEmail={session.email}
      isSuperAdmin={access.isSuperAdmin}
      adminPermissions={access.permissions}
      totalUsers={totalUsers}
      initialContributions={initialContributions}
      initialReports={initialReports}
      initialUpdates={initialUpdates}
      initialUsers={initialUsers}
      initialDocuments={initialDocuments}
      initialSubjects={initialSubjects}
      initialForumPosts={initialForumPosts}
      initialVideos={initialVideos}
      initialImportantQuestions={initialImportantQuestions}
      initialAuditLogs={initialAuditLogs}
    />
  )
}
