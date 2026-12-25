import "server-only"
import crypto from "crypto"
import dbConnect from "@/lib/dbConnect"
import User from "@/models/user"

interface ServiceAccountCreds {
  projectId: string
  clientEmail: string
  privateKey: string
}

export interface PushResult {
  configured: boolean
  totalTokens: number
  sent: number
  failed: number
  reason?: string
}

function getServiceAccount(): ServiceAccountCreds | null {
  const rawJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON?.trim()
  if (rawJson) {
    try {
      const parsed = JSON.parse(rawJson)
      if (parsed.project_id && parsed.client_email && parsed.private_key) {
        return {
          projectId: parsed.project_id,
          clientEmail: parsed.client_email,
          privateKey: String(parsed.private_key).replace(/\\n/g, "\n"),
        }
      }
    } catch {
      console.warn("Invalid FIREBASE_SERVICE_ACCOUNT_JSON")
    }
  }

  const projectId = process.env.FIREBASE_PROJECT_ID?.trim()
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL?.trim()
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n").trim()

  if (projectId && clientEmail && privateKey) {
    return { projectId, clientEmail, privateKey }
  }

  return null
}

function base64Url(input: string | Buffer): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "")
}

async function getGoogleAccessToken(creds: ServiceAccountCreds): Promise<string> {
  const now = Math.floor(Date.now() / 1000)
  const header = base64Url(JSON.stringify({ alg: "RS256", typ: "JWT" }))
  const claim = base64Url(
    JSON.stringify({
      iss: creds.clientEmail,
      scope: "https://www.googleapis.com/auth/firebase.messaging",
      aud: "https://oauth2.googleapis.com/token",
      iat: now,
      exp: now + 3600,
    })
  )

  const signingInput = `${header}.${claim}`
  const signer = crypto.createSign("RSA-SHA256")
  signer.update(signingInput)
  signer.end()
  const signature = base64Url(signer.sign(creds.privateKey))
  const assertion = `${signingInput}.${signature}`

  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
  })

  if (!res.ok) {
    const errText = await res.text()
    throw new Error(`FCM OAuth token error: ${errText}`)
  }

  const data = await res.json()
  return data.access_token
}

export async function sendMobilePushNotification({
  title,
  body,
  data = {},
}: {
  title: string
  body: string
  data?: Record<string, string>
}): Promise<PushResult> {
  try {
    await dbConnect()
    const users = await User.find({
      isDeleted: { $ne: true },
      "fcmTokens.0": { $exists: true },
    })
      .select("fcmTokens")
      .lean()

    const tokenToUserIds = new Map<string, string[]>()
    for (const u of users as any[]) {
      if (!Array.isArray(u.fcmTokens)) continue
      for (const entry of u.fcmTokens) {
        const tok = String(entry?.token || "").trim()
        if (!tok) continue
        const list = tokenToUserIds.get(tok) || []
        list.push(String(u._id))
        tokenToUserIds.set(tok, list)
      }
    }

    const tokens = Array.from(tokenToUserIds.keys())
    if (tokens.length === 0) {
      return {
        configured: Boolean(getServiceAccount()),
        totalTokens: 0,
        sent: 0,
        failed: 0,
        reason: "No registered mobile device tokens found.",
      }
    }

    const creds = getServiceAccount()
    if (!creds) {
      return {
        configured: false,
        totalTokens: tokens.length,
        sent: 0,
        failed: 0,
        reason: "Firebase credentials not configured.",
      }
    }

    const accessToken = await getGoogleAccessToken(creds)
    const endpoint = `https://fcm.googleapis.com/v1/projects/${creds.projectId}/messages:send`

    let sent = 0
    let failed = 0
    const invalidTokens: string[] = []

    const BATCH_SIZE = 20
    for (let i = 0; i < tokens.length; i += BATCH_SIZE) {
      const batch = tokens.slice(i, i + BATCH_SIZE)
      const results = await Promise.all(
        batch.map(async (token) => {
          try {
            const res = await fetch(endpoint, {
              method: "POST",
              headers: {
                Authorization: `Bearer ${accessToken}`,
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                message: {
                  token,
                  notification: {
                    title: title.slice(0, 120),
                    body: body.slice(0, 240),
                  },
                  data: Object.fromEntries(
                    Object.entries(data).map(([k, v]) => [k, String(v ?? "")])
                  ),
                },
              }),
            })

            if (res.ok) return { ok: true, token }

            const errJson = await res.json().catch(() => ({}))
            const statusStr = JSON.stringify(errJson)
            if (statusStr.includes("UNREGISTERED")) {
              invalidTokens.push(token)
            }
            return { ok: false, token }
          } catch {
            return { ok: false, token }
          }
        })
      )

      for (const r of results) {
        if (r.ok) sent++
        else failed++
      }
    }

    // Prune dead tokens so future sends stay fast
    if (invalidTokens.length > 0) {
      await User.updateMany(
        { "fcmTokens.token": { $in: invalidTokens } },
        { $pull: { fcmTokens: { token: { $in: invalidTokens } } } }
      ).catch(() => {})
    }

    return {
      configured: true,
      totalTokens: tokens.length,
      sent,
      failed,
    }
  } catch (error: any) {
    console.error("sendMobilePushNotification error:", error)
    return {
      configured: Boolean(getServiceAccount()),
      totalTokens: 0,
      sent: 0,
      failed: 0,
      reason: error?.message || "Push send failed",
    }
  }
}
