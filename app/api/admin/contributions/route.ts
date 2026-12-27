import { NextRequest, NextResponse } from "next/server"
import dbConnect from "@/lib/dbConnect"
import Contribution, {
  CONTRIBUTION_STATUSES,
  type ContributionStatus,
} from "@/models/Contribution"
import { getAdminSession } from "@/lib/auth"
import { logAdminAction } from "@/lib/adminAudit"

export async function GET(req: NextRequest) {
  try {
    const admin = await getAdminSession("contributions")
    if (!admin) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 })
    }

    await dbConnect()
    const status = req.nextUrl.searchParams.get("status")
    const filter: { status?: ContributionStatus } =
      status && CONTRIBUTION_STATUSES.includes(status as ContributionStatus)
        ? { status: status as ContributionStatus }
        : {}

    const contributions = await Contribution.find(filter)
      .sort({ createdAt: -1 })
      .limit(100)
      .lean()

    return NextResponse.json({ success: true, contributions })
  } catch (error) {
    console.error("GET /api/admin/contributions error:", error)
    return NextResponse.json(
      { success: false, message: "Failed to load contributions" },
      { status: 500 }
    )
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = await getAdminSession("contributions")
    if (!admin) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 })
    }

    const body = await req.json()
    const submissionId = String(body?.submissionId || "").trim()
    const status = String(body?.status || "").trim() as ContributionStatus

    if (!submissionId || !CONTRIBUTION_STATUSES.includes(status)) {
      return NextResponse.json(
        { success: false, message: "Invalid submissionId or status" },
        { status: 400 }
      )
    }

    await dbConnect()
    const updated = await Contribution.findOneAndUpdate(
      { submissionId },
      { $set: { status } },
      { new: true }
    ).lean()

    if (!updated) {
      return NextResponse.json(
        { success: false, message: "Contribution not found" },
        { status: 404 }
      )
    }

    await logAdminAction(admin, {
      action: "update_status",
      section: "contributions",
      target: String((updated as any).submissionId || ""),
      details: `Status → ${(updated as any).status}`,
    })
    return NextResponse.json({ success: true, contribution: updated })
  } catch (error) {
    console.error("PATCH /api/admin/contributions error:", error)
    return NextResponse.json(
      { success: false, message: "Failed to update contribution" },
      { status: 500 }
    )
  }
}
