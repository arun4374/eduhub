import { NextRequest, NextResponse } from "next/server"
import dbConnect from "@/lib/dbConnect"
import User from "@/models/user"
import Profile from "@/models/profile"
import {
  attachSessionCookie,
  OAUTH_STATE_COOKIE_NAME,
  sanitizeNextPath,
} from "@/lib/auth"
import { logAccountActivity } from "@/lib/activity"

export async function GET(req: NextRequest) {
  const origin = req.nextUrl.origin
  const code = req.nextUrl.searchParams.get("code")
  const state = req.nextUrl.searchParams.get("state")
  const oauthError = req.nextUrl.searchParams.get("error")
  const storedState = req.cookies.get(OAUTH_STATE_COOKIE_NAME)?.value

  if (oauthError) {
    return NextResponse.redirect(new URL("/login?error=access_denied", origin))
  }

  if (!code || !state || !storedState || state !== storedState) {
    return NextResponse.redirect(new URL("/login?error=invalid_state", origin))
  }

  const clientId = process.env.GOOGLE_CLIENT_ID
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET
  if (!clientId || !clientSecret) {
    return NextResponse.redirect(new URL("/login?error=oauth_not_configured", origin))
  }

  let nextPath = "/profile"
  try {
    const parsedState = JSON.parse(Buffer.from(state, "base64url").toString("utf8"))
    if (typeof parsedState.next === "string") {
      nextPath = sanitizeNextPath(parsedState.next, "/profile")
    }
  } catch {
    nextPath = "/profile"
  }

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: `${origin}/api/auth/google/callback`,
        grant_type: "authorization_code",
      }),
    })

    if (!tokenRes.ok) {
      return NextResponse.redirect(new URL("/login?error=token_exchange_failed", origin))
    }

    const tokenData = await tokenRes.json()
    const userInfoRes = await fetch(
      "https://www.googleapis.com/oauth2/v3/userinfo",
      {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
      }
    )

    if (!userInfoRes.ok) {
      return NextResponse.redirect(new URL("/login?error=userinfo_failed", origin))
    }

    const profileData = await userInfoRes.json()
    const email = String(profileData.email || "").toLowerCase().trim()
    const googleId = String(profileData.sub || "")
    const name = String(profileData.name || email.split("@")[0] || "Student")
    const picture = String(profileData.picture || "")

    if (!email || profileData.email_verified !== true) {
      return NextResponse.redirect(new URL("/login?error=userinfo_failed", origin))
    }

    await dbConnect()

    const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000
    let user = await User.findOne({ email })
    let wasReactivated = false

    if (user?.isDeleted) {
      const deletedTime = user.deletedAt ? new Date(user.deletedAt).getTime() : 0
      if (deletedTime && Date.now() - deletedTime >= THIRTY_DAYS_MS) {
        await Promise.all([
          Profile.deleteOne({ userId: user._id }),
          User.deleteOne({ _id: user._id }),
        ])
        user = null
      } else {
        user.isDeleted = false
        user.deletedAt = null
        wasReactivated = true
      }
    }

    if (user) {
      user.googleId = user.googleId || googleId
      user.name = user.name || name
      if (picture) user.profilePicture = picture
      user.isVerified = true
      user.lastLogin = new Date()
      await user.save()
    } else {
      user = await User.create({
        email,
        name,
        googleId,
        profilePicture: picture,
        isVerified: true,
        lastLogin: new Date(),
      })

      await Profile.create({
        userId: user._id,
        department: null,
        semester: null,
        institute: null,
        dateOfBirth: null,
      })
    }

    const res = NextResponse.redirect(new URL(nextPath, origin))
    res.cookies.set(OAUTH_STATE_COOKIE_NAME, "", { path: "/", maxAge: 0 })
    attachSessionCookie(res, {
      userId: String(user._id),
      email: user.email,
      name: user.name,
      picture: user.profilePicture || picture,
    })

    await logAccountActivity({
      userId: String(user._id),
      email: user.email,
      action: "login",
      title: wasReactivated
        ? "Reactivated account & signed in with Google"
        : "Signed in with Google",
      detail: wasReactivated
        ? "Deactivated account restored within 30-day window"
        : "Web browser session started",
    })

    return res
  } catch (error) {
    console.error("Google OAuth callback error:", error)
    return NextResponse.redirect(new URL("/login?error=server_error", origin))
  }
}
