import { NextResponse } from "next/server"
import { getSessionUser, isUserAdmin } from "@/lib/auth"
import dbConnect from "@/lib/dbConnect"
import User from "@/models/user"
import Profile from "@/models/profile"

export async function GET() {
  try {
    const session = await getSessionUser()
    if (!session) {
      return NextResponse.json(
        { authenticated: false, user: null },
        { headers: { "Cache-Control": "no-store" } }
      )
    }

    await dbConnect()
    const user = await User.findOne({
      _id: session.userId,
      isDeleted: { $ne: true },
    })
      .select("name email profilePicture")
      .lean()

    if (!user) {
      return NextResponse.json(
        { authenticated: false, user: null },
        { headers: { "Cache-Control": "no-store" } }
      )
    }

    const profile = await Profile.findOne({ userId: (user as any)._id }).lean()

    const email = (user as any).email || session.email
    return NextResponse.json(
      {
        authenticated: true,
        user: {
          userId: String((user as any)._id),
          name: (user as any).name || session.name,
          email,
          picture: (user as any).profilePicture || session.picture || "",
          department: (profile as any)?.department || "",
          semester: (profile as any)?.semester || "",
          institute: (profile as any)?.institute || "",
          isAdmin: await isUserAdmin(email),
        },
      },
      { headers: { "Cache-Control": "no-store" } }
    )
  } catch (error) {
    console.error("GET /api/auth/session error:", error)
    return NextResponse.json(
      { authenticated: false, user: null },
      { headers: { "Cache-Control": "no-store" } }
    )
  }
}
