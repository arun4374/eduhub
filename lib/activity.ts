import "server-only"
import dbConnect from "@/lib/dbConnect"
import ActivityLog, { type ActivityAction } from "@/models/ActivityLog"

export async function logAccountActivity(params: {
  userId?: string
  email: string
  action: ActivityAction
  title: string
  detail?: string
  href?: string
}) {
  try {
    if (!params.email) return
    await dbConnect()
    await ActivityLog.create({
      userId: params.userId || undefined,
      email: params.email.toLowerCase().trim(),
      action: params.action,
      title: params.title,
      detail: params.detail,
      href: params.href,
    })
  } catch (err) {
    console.warn("Activity log skipped:", err)
  }
}
