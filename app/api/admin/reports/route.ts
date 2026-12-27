import { NextRequest, NextResponse } from "next/server"
import dbConnect from "@/lib/dbConnect"
import Report, { REPORT_STATUSES, type ReportStatus } from "@/models/Report"
import { getAdminSession } from "@/lib/auth"
import { logAdminAction } from "@/lib/adminAudit"

export async function GET(req: NextRequest) {
  try {
    const admin = await getAdminSession("reports")
    if (!admin) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 })
    }

    await dbConnect()
    const status = req.nextUrl.searchParams.get("status")
    const filter: { status?: ReportStatus } =
      status && REPORT_STATUSES.includes(status as ReportStatus)
        ? { status: status as ReportStatus }
        : {}

    const reports = await Report.find(filter)
      .sort({ createdAt: -1 })
      .limit(100)
      .lean()

    return NextResponse.json({ success: true, reports })
  } catch (error) {
    console.error("GET /api/admin/reports error:", error)
    return NextResponse.json(
      { success: false, message: "Failed to load reports" },
      { status: 500 }
    )
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = await getAdminSession("reports")
    if (!admin) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 })
    }

    const body = await req.json()
    const ticketId = String(body?.ticketId || "").trim()
    const status = String(body?.status || "").trim() as ReportStatus
    const note = body?.note ? String(body.note).trim().slice(0, 300) : undefined

    if (!ticketId || !REPORT_STATUSES.includes(status)) {
      return NextResponse.json(
        { success: false, message: "Invalid ticketId or status" },
        { status: 400 }
      )
    }

    await dbConnect()
    const updated = await Report.findOneAndUpdate(
      { ticketId },
      {
        $set: { status },
        $push: {
          statusHistory: {
            status,
            changedAt: new Date(),
            note: note || `Updated by admin (${admin.email})`,
          },
        },
      },
      { new: true }
    ).lean()

    if (!updated) {
      return NextResponse.json(
        { success: false, message: "Report not found" },
        { status: 404 }
      )
    }

    await logAdminAction(admin, {
      action: "update_status",
      section: "reports",
      target: String((updated as any).ticketId || ""),
      details: `Status → ${(updated as any).status}`,
    })
    return NextResponse.json({ success: true, report: updated })
  } catch (error) {
    console.error("PATCH /api/admin/reports error:", error)
    return NextResponse.json(
      { success: false, message: "Failed to update report" },
      { status: 500 }
    )
  }
}
