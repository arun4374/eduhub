import crypto from "crypto"
import { NextRequest, NextResponse } from "next/server"
import { OAUTH_STATE_COOKIE_NAME } from "@/lib/auth"

export async function GET(req: NextRequest) {
  const clientId = process.env.GOOGLE_CLIENT_ID
  const origin = req.nextUrl.origin

  if (!clientId) {
    return NextResponse.redirect(new URL("/login?error=oauth_not_configured", origin))
  }

  const nextParam = req.nextUrl.searchParams.get("next") || "/profile"
  const safeNext = nextParam.startsWith("/") ? nextParam : "/profile"

  const statePayload = JSON.stringify({
    nonce: crypto.randomBytes(16).toString("hex"),
    next: safeNext,
  })
  const encodedState = Buffer.from(statePayload).toString("base64url")

  const redirectUri = `${origin}/api/auth/google/callback`
  const googleAuthUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth")
  googleAuthUrl.searchParams.set("client_id", clientId)
  googleAuthUrl.searchParams.set("redirect_uri", redirectUri)
  googleAuthUrl.searchParams.set("response_type", "code")
  googleAuthUrl.searchParams.set("scope", "openid email profile")
  googleAuthUrl.searchParams.set("state", encodedState)
  googleAuthUrl.searchParams.set("prompt", "select_account")

  const res = NextResponse.redirect(googleAuthUrl.toString())
  res.cookies.set(OAUTH_STATE_COOKIE_NAME, encodedState, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 10, // 10 minutes
  })
  return res
}
