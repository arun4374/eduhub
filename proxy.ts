import { NextRequest, NextResponse } from "next/server"

const ADMIN_HOSTS = new Set(["admin.myarivon.in", "admin.localhost:3000", "admin.localhost"])

export function proxy(request: NextRequest) {
  const host = (request.headers.get("host") || "").toLowerCase().trim()
  const { pathname } = request.nextUrl

  const isAdminHost = ADMIN_HOSTS.has(host) || host.startsWith("admin.myarivon.in")
  if (!isAdminHost) {
    return NextResponse.next()
  }

  // Allow API routes, static assets, icons, and login flow directly on the admin subdomain
  if (
    pathname.startsWith("/api/") ||
    pathname.startsWith("/_next/") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/assets/") ||
    pathname.startsWith("/favicon") ||
    pathname.startsWith("/icon-") ||
    pathname === "/apple-touch-icon.png" ||
    pathname === "/app_icon.png" ||
    pathname === "/robots.txt"
  ) {
    return NextResponse.next()
  }

  // Serve the admin console at root (and any sub-path) of admin.myarivon.in
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return NextResponse.next()
  }

  const rewriteUrl = request.nextUrl.clone()
  rewriteUrl.pathname = "/admin"
  return NextResponse.rewrite(rewriteUrl)
}

export const config = {
  matcher: ["/((?!_next/static|_next/image).*)"],
}
