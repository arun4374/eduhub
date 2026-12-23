import { NextRequest, NextResponse } from "next/server"
import { getSessionUser } from "@/lib/auth"
import dbConnect from "@/lib/dbConnect"
import Profile from "@/models/profile"
import { logAccountActivity } from "@/lib/activity"

export async function GET() {
  try {
    const session = await getSessionUser()
    if (!session) {
      return NextResponse.json(
        { authenticated: false, studyData: null },
        { headers: { "Cache-Control": "no-store" } }
      )
    }

    await dbConnect()
    const profile = await Profile.findOne({ userId: session.userId })
      .select("studyData")
      .lean()

    return NextResponse.json(
      {
        authenticated: true,
        studyData: (profile as any)?.studyData || null,
      },
      { headers: { "Cache-Control": "no-store" } }
    )
  } catch (error) {
    console.error("GET /api/tools-sync error:", error)
    return NextResponse.json(
      { authenticated: false, studyData: null },
      { status: 500 }
    )
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await getSessionUser()
    if (!session) {
      return NextResponse.json(
        { success: false, message: "Sign in required to sync to cloud." },
        { status: 401 }
      )
    }

    const body = await req.json()
    await dbConnect()

    const updates: Record<string, any> = {
      "studyData.updatedAt": new Date(),
    }
    const syncedParts: string[] = []

    if (Array.isArray(body?.cgpaRows)) {
      updates["studyData.cgpaRows"] = body.cgpaRows.slice(0, 16).map((r: any) => ({
        id: String(r.id || ""),
        label: String(r.label || ""),
        gpa: String(r.gpa || ""),
        credits: String(r.credits || ""),
      }))
      updates["studyData.cgpaValue"] =
        typeof body.cgpaValue === "number" ? body.cgpaValue : null
      syncedParts.push(
        typeof body.cgpaValue === "number"
          ? `CGPA (${body.cgpaValue.toFixed(2)})`
          : "CGPA rows"
      )
    }

    if (
      body?.attendanceConducted !== undefined ||
      body?.attendanceAttended !== undefined
    ) {
      updates["studyData.attendanceConducted"] = String(
        body.attendanceConducted || ""
      )
      updates["studyData.attendanceAttended"] = String(
        body.attendanceAttended || ""
      )
      updates["studyData.attendancePercentage"] =
        typeof body.attendancePercentage === "number"
          ? body.attendancePercentage
          : null
      syncedParts.push(
        typeof body.attendancePercentage === "number"
          ? `Attendance (${body.attendancePercentage.toFixed(1)}%)`
          : "Attendance"
      )
    }

    const profile = await Profile.findOneAndUpdate(
      { userId: session.userId },
      { $set: updates, $setOnInsert: { userId: session.userId } },
      { new: true, upsert: true }
    ).lean()

    if (syncedParts.length > 0) {
      await logAccountActivity({
        userId: session.userId,
        email: session.email,
        action: "study_sync",
        title: `Synced ${syncedParts.join(" & ")} to cloud`,
        href: "/profile",
      })
    }

    return NextResponse.json({
      success: true,
      studyData: (profile as any)?.studyData || null,
    })
  } catch (error) {
    console.error("PATCH /api/tools-sync error:", error)
    return NextResponse.json(
      { success: false, message: "Failed to sync study data." },
      { status: 500 }
    )
  }
}
