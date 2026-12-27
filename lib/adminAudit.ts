import dbConnect from "@/lib/dbConnect"
import AdminAuditLog from "@/models/AdminAuditLog"
import type { SessionPayload } from "@/lib/auth"

export async function logAdminAction(
  admin: SessionPayload,
  entry: {
    action: string
    section: string
    target?: string
    details?: string
  }
) {
  try {
    await dbConnect()
    await AdminAuditLog.create({
      actorEmail: admin.email,
      actorName: admin.name || "",
      action: entry.action,
      section: entry.section,
      target: (entry.target || "").slice(0, 160),
      details: (entry.details || "").slice(0, 400),
    })
  } catch (err) {
    console.error("Failed to write admin audit log:", err)
  }
}
