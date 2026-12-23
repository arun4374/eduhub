import { NextResponse } from "next/server"
import { getSessionUser } from "@/lib/auth"
import dbConnect from "@/lib/dbConnect"
import User from "@/models/user"
import Profile from "@/models/profile"
import Report from "@/models/Report"
import Contribution from "@/models/Contribution"
import ActivityLog from "@/models/ActivityLog"
import { logAccountActivity } from "@/lib/activity"

export async function GET() {
  try {
    const session = await getSessionUser()
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
    }

    await dbConnect()
    const userDoc = await User.findById(session.userId)
      .select("name email profilePicture lastLogin createdAt")
      .lean()

    const email = ((userDoc as any)?.email || session.email).toLowerCase().trim()

    const [profileDoc, reports, contributions, activityLogs] = await Promise.all([
      userDoc ? Profile.findOne({ userId: (userDoc as any)._id }).lean() : null,
      Report.find({ email })
        .select("ticketId category pageUrl description status createdAt")
        .sort({ createdAt: -1 })
        .lean(),
      Contribution.find({ contributorEmail: email })
        .select(
          "submissionId materialType department regulation semester subjectCode subjectName status createdAt"
        )
        .sort({ createdAt: -1 })
        .lean(),
      ActivityLog.find({ email })
        .select("action title detail href createdAt")
        .sort({ createdAt: -1 })
        .limit(100)
        .lean(),
    ])

    await logAccountActivity({
      userId: session.userId,
      email,
      action: "data_export",
      title: "Exported account data",
      detail: "Downloaded personal JSON archive",
    })

    const payload = {
      exportedAt: new Date().toISOString(),
      account: {
        name: (userDoc as any)?.name || session.name,
        email,
        lastLogin: (userDoc as any)?.lastLogin || null,
        createdAt: (userDoc as any)?.createdAt || null,
      },
      profile: {
        department: (profileDoc as any)?.department || "",
        semester: (profileDoc as any)?.semester || "",
        institute: (profileDoc as any)?.institute || "",
        studyData: (profileDoc as any)?.studyData || null,
      },
      bookmarks: (profileDoc as any)?.bookmarks || [],
      reports,
      contributions,
      activityLogs,
    }

    return new NextResponse(JSON.stringify(payload, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": 'attachment; filename="arivon-account-data.json"',
        "Cache-Control": "no-store",
      },
    })
  } catch (error) {
    console.error("GET /api/profile/export error:", error)
    return NextResponse.json(
      { message: "Failed to export account data" },
      { status: 500 }
    )
  }
}
