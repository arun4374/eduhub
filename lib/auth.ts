import "server-only"
import crypto from "crypto"
import { cookies } from "next/headers"
import type { NextResponse } from "next/server"
import {
  ALL_ADMIN_PERMISSIONS,
  sanitizeAdminPermissions,
  type AdminPermission,
} from "@/lib/adminPermissions"

export const SESSION_COOKIE_NAME = "arivon_session"
export const OAUTH_STATE_COOKIE_NAME = "arivon_oauth_state"
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30 // 30 days

export interface SessionPayload {
  userId: string
  email: string
  name: string
  picture?: string
  exp: number
}

function getAuthSecret(): string {
  const secret = process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET
  if (secret) return secret
  if (process.env.NODE_ENV !== "production") {
    return "arivon-dev-insecure-session-secret"
  }
  throw new Error("AUTH_SECRET environment variable is not configured.")
}

export function sanitizeNextPath(raw?: string | null, fallback = "/profile"): string {
  if (!raw || typeof raw !== "string") return fallback
  const trimmed = raw.trim()
  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.startsWith("/\\")
  ) {
    return fallback
  }
  return trimmed
}

export function hasValidMobileAppSecret(req: Request): boolean {
  const provided = req.headers.get("x-app-secret") || ""
  const expected =
    process.env.MOBILE_API_SECRET || process.env.CONTACT_API_SECRET || ""
  if (!provided || !expected) return false
  const a = Buffer.from(provided)
  const b = Buffer.from(expected)
  if (a.length !== b.length) return false
  return crypto.timingSafeEqual(a, b)
}

function base64UrlEncode(input: Buffer | string): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "")
}

function base64UrlDecode(input: string): string {
  const pad = input.length % 4 === 0 ? "" : "=".repeat(4 - (input.length % 4))
  return Buffer.from(input.replace(/-/g, "+").replace(/_/g, "/") + pad, "base64").toString("utf8")
}

export function signSessionToken(
  payload: Omit<SessionPayload, "exp">
): string {
  const fullPayload: SessionPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SECONDS,
  }
  const body = base64UrlEncode(JSON.stringify(fullPayload))
  const sig = base64UrlEncode(
    crypto.createHmac("sha256", getAuthSecret()).update(body).digest()
  )
  return `${body}.${sig}`
}

export function verifySessionToken(token: string): SessionPayload | null {
  try {
    const parts = token.split(".")
    if (parts.length !== 2) return null
    const [body, sig] = parts

    const expectedSig = base64UrlEncode(
      crypto.createHmac("sha256", getAuthSecret()).update(body).digest()
    )
    const a = Buffer.from(sig)
    const b = Buffer.from(expectedSig)
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return null
    }

    const parsed = JSON.parse(base64UrlDecode(body)) as SessionPayload
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null
    }
    return parsed
  } catch {
    return null
  }
}

export async function getSessionUser(): Promise<SessionPayload | null> {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value
    if (!token) return null
    return verifySessionToken(token)
  } catch {
    return null
  }
}

function getCookieDomain(): string | undefined {
  const domain = process.env.COOKIE_DOMAIN?.trim()
  return domain || undefined
}

export function attachSessionCookie(
  res: NextResponse,
  payload: Omit<SessionPayload, "exp">
) {
  const token = signSessionToken(payload)
  const domain = getCookieDomain()
  res.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
    ...(domain ? { domain } : {}),
  })
}

export function clearSessionCookie(res: NextResponse) {
  const isProd = process.env.NODE_ENV === "production"
  const secureFlag = isProd ? "; Secure" : ""
  const base = `${SESSION_COOKIE_NAME}=; Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; SameSite=Lax${secureFlag}`

  // Clear host-only cookie (e.g., www.myarivon.in or admin.myarivon.in)
  res.headers.append("Set-Cookie", base)

  // Clear configured COOKIE_DOMAIN and common root domain variants so no stale cookie survives
  const domains = new Set<string>()
  const configured = getCookieDomain()
  if (configured) {
    domains.add(configured)
    domains.add(configured.startsWith(".") ? configured.slice(1) : `.${configured}`)
  }
  if (isProd) {
    domains.add(".myarivon.in")
    domains.add("myarivon.in")
  }
  for (const d of domains) {
    res.headers.append("Set-Cookie", `${base}; Domain=${d}`)
  }
}

export function getAdminEmails(): string[] {
  const raw = process.env.ADMIN_EMAILS || ""
  return raw
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
}

export function isAdminEmail(email?: string | null): boolean {
  if (!email) return false
  const admins = getAdminEmails()
  if (admins.length === 0) return false
  return admins.includes(email.trim().toLowerCase())
}

export interface AdminAccessInfo {
  isSuperAdmin: boolean
  isAdmin: boolean
  permissions: AdminPermission[]
}

export async function getAdminAccess(
  email?: string | null
): Promise<AdminAccessInfo> {
  if (!email) {
    return { isSuperAdmin: false, isAdmin: false, permissions: [] }
  }
  const normalized = email.trim().toLowerCase()
  if (isAdminEmail(normalized)) {
    return {
      isSuperAdmin: true,
      isAdmin: true,
      permissions: [...ALL_ADMIN_PERMISSIONS],
    }
  }
  try {
    const { default: dbConnect } = await import("@/lib/dbConnect")
    const { default: User } = await import("@/models/user")
    await dbConnect()
    const doc = (await User.findOne({
      email: normalized,
      role: "admin",
      isDeleted: { $ne: true },
    })
      .select("role adminPermissions")
      .lean()) as { role?: string; adminPermissions?: string[] } | null
    if (!doc) {
      return { isSuperAdmin: false, isAdmin: false, permissions: [] }
    }
    const permissions = sanitizeAdminPermissions(doc.adminPermissions)
    return {
      isSuperAdmin: false,
      isAdmin: true,
      permissions,
    }
  } catch {
    return { isSuperAdmin: false, isAdmin: false, permissions: [] }
  }
}

export async function isUserAdmin(email?: string | null): Promise<boolean> {
  const access = await getAdminAccess(email)
  return access.isAdmin
}

export async function getAdminSession(
  requiredPermission?: AdminPermission
): Promise<SessionPayload | null> {
  const session = await getSessionUser()
  if (!session) return null
  const access = await getAdminAccess(session.email)
  if (!access.isAdmin) return null
  if (
    requiredPermission &&
    !access.isSuperAdmin &&
    !access.permissions.includes(requiredPermission)
  ) {
    return null
  }
  return session
}
