import crypto from "crypto"
import { NextRequest, NextResponse } from "next/server"
import nodemailer from "nodemailer"
import dbConnect from "@/lib/dbConnect"
import Contribution, {
  MATERIAL_TYPES,
  CONTRIBUTION_DEPARTMENTS,
  type MaterialType,
  type ContributionDepartment,
} from "@/models/Contribution"
import { logAccountActivity } from "@/lib/activity"

const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10 MB
const EMAIL_REGEX = /^[\w-.]+@([\w-]+\.)+[\w-]{2,}$/

// Simple in-memory rate limiter (5 submissions / hour / IP)
const rateLimitMap = new Map<string, { count: number; resetAt: number }>()
const RATE_LIMIT = 5
const WINDOW_MS = 60 * 60 * 1000

function isRateLimited(ip: string): boolean {
  const now = Date.now()
  const entry = rateLimitMap.get(ip)
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + WINDOW_MS })
    return false
  }
  if (entry.count >= RATE_LIMIT) return true
  entry.count += 1
  return false
}

function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url)
    return parsed.protocol === "http:" || parsed.protocol === "https:"
  } catch {
    return false
  }
}

const BLOCKED_SHORTENERS = new Set([
  "bit.ly",
  "tinyurl.com",
  "t.co",
  "goo.gl",
  "ow.ly",
  "is.gd",
  "buff.ly",
  "cutt.ly",
  "rb.gy",
])

function isShortenedUrl(url: string): boolean {
  try {
    const host = new URL(url).hostname.toLowerCase().replace(/^www\./, "")
    return BLOCKED_SHORTENERS.has(host)
  } catch {
    return false
  }
}

// Verify real file signature (magic bytes) instead of trusting client MIME type.
function hasValidFileSignature(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 12) return false

  if (mimeType === "application/pdf") {
    // "%PDF-"
    return (
      buffer[0] === 0x25 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x44 &&
      buffer[3] === 0x46 &&
      buffer[4] === 0x2d
    )
  }
  if (mimeType === "image/png") {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    )
  }
  if (mimeType === "image/jpeg" || mimeType === "image/jpg") {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff
  }
  if (mimeType === "image/webp") {
    return (
      buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
      buffer.subarray(8, 12).toString("ascii") === "WEBP"
    )
  }
  if (mimeType === "image/gif") {
    const header = buffer.subarray(0, 6).toString("ascii")
    return header === "GIF87a" || header === "GIF89a"
  }
  return false
}

// Normal question papers/notes should never contain active JS, launch actions, or embedded executables.
const RISKY_PDF_PATTERNS = [
  /\/JavaScript\b/i,
  /\/JS\b/i,
  /\/Launch\b/i,
  /\/OpenAction\b/i,
  /\/EmbeddedFile\b/i,
]

function containsRiskyPdfActions(buffer: Buffer): boolean {
  const sample = buffer.toString("latin1")
  return RISKY_PDF_PATTERNS.some((pattern) => pattern.test(sample))
}

// Optional Google Safe Browsing v4 check (active automatically when GOOGLE_SAFE_BROWSING_API_KEY is set).
async function isUrlFlaggedBySafeBrowsing(url: string): Promise<boolean> {
  const apiKey = process.env.GOOGLE_SAFE_BROWSING_API_KEY
  if (!apiKey) return false

  try {
    const res = await fetch(
      `https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          client: { clientId: "arivon", clientVersion: "1.0.0" },
          threatInfo: {
            threatTypes: [
              "MALWARE",
              "SOCIAL_ENGINEERING",
              "UNWANTED_SOFTWARE",
              "POTENTIALLY_HARMFUL_APPLICATION",
            ],
            platformTypes: ["ANY_PLATFORM"],
            threatEntryTypes: ["URL"],
            threatEntries: [{ url }],
          },
        }),
      }
    )
    if (!res.ok) return false
    const data = await res.json()
    return Array.isArray(data.matches) && data.matches.length > 0
  } catch (err) {
    console.warn("Safe Browsing check skipped:", err)
    return false
  }
}

async function generateUniqueSubmissionId(maxAttempts = 5): Promise<string> {
  for (let i = 0; i < maxAttempts; i++) {
    const candidate = `CON${crypto.randomBytes(3).toString("hex")}`
    const existing = await Contribution.findOne({ submissionId: candidate })
      .select("_id")
      .lean()
    if (!existing) return candidate
  }
  throw new Error("Could not generate a unique submission ID.")
}

export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown"
    if (isRateLimited(ip)) {
      return NextResponse.json(
        {
          success: false,
          message: "Too many submissions. Please try again after an hour.",
        },
        { status: 429 }
      )
    }

    const formData = await req.formData()

    const contributorName = String(formData.get("contributorName") || "").trim()
    const contributorEmail = String(
      formData.get("contributorEmail") || ""
    ).trim()
    const college = String(formData.get("college") || "").trim()
    const materialTypeRaw = String(formData.get("materialType") || "").trim()
    const departmentRaw = String(formData.get("department") || "")
      .trim()
      .toUpperCase()
    const regulation = String(formData.get("regulation") || "").trim()
    const semester = String(formData.get("semester") || "").trim()
    const subjectCode = String(formData.get("subjectCode") || "")
      .trim()
      .toUpperCase()
    const subjectName = String(formData.get("subjectName") || "").trim()
    const examPeriod = String(formData.get("examPeriod") || "").trim()
    const externalLink = String(formData.get("externalLink") || "").trim()
    const notes = String(formData.get("notes") || "").trim()
    const honeypot = String(formData.get("honeypot") || "").trim()
    const file = formData.get("file") as File | null

    // Silently ignore bot submissions
    if (honeypot) {
      return NextResponse.json({
        success: true,
        message: "Thank you for contributing!",
      })
    }

    // Required field validation
    if (!contributorName) {
      return NextResponse.json(
        { success: false, message: "Your name is required." },
        { status: 400 }
      )
    }
    if (!EMAIL_REGEX.test(contributorEmail)) {
      return NextResponse.json(
        { success: false, message: "Please provide a valid email address." },
        { status: 400 }
      )
    }
    if (!MATERIAL_TYPES.includes(materialTypeRaw as MaterialType)) {
      return NextResponse.json(
        { success: false, message: "Please select a valid material type." },
        { status: 400 }
      )
    }
    if (
      !CONTRIBUTION_DEPARTMENTS.includes(
        departmentRaw as ContributionDepartment
      )
    ) {
      return NextResponse.json(
        { success: false, message: "Please select a valid department." },
        { status: 400 }
      )
    }
    if (!regulation || !semester || !subjectCode || !subjectName) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Regulation, semester, subject code, and subject name are required.",
        },
        { status: 400 }
      )
    }

    const hasFile = Boolean(file && file.size > 0)
    if (!hasFile && !externalLink) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Please upload a PDF/image file or provide a valid link (e.g. Google Drive).",
        },
        { status: 400 }
      )
    }

    if (externalLink && !isSafeHttpUrl(externalLink)) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter a valid http:// or https:// link.",
        },
        { status: 400 }
      )
    }

    if (externalLink && isShortenedUrl(externalLink)) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Shortened links (like bit.ly or tinyurl) are not allowed. Please paste the direct Google Drive or PDF link.",
        },
        { status: 400 }
      )
    }

    if (externalLink && (await isUrlFlaggedBySafeBrowsing(externalLink))) {
      return NextResponse.json(
        {
          success: false,
          message:
            "This link was flagged as potentially unsafe and cannot be submitted.",
        },
        { status: 400 }
      )
    }

    const attachments: {
      filename: string
      content: Buffer
      contentType: string
    }[] = []
    let fileName: string | undefined
    let fileSize: number | undefined

    if (hasFile && file) {
      if (
        file.type !== "application/pdf" &&
        !file.type.startsWith("image/")
      ) {
        return NextResponse.json(
          {
            success: false,
            message: "Only PDF and image files are allowed.",
          },
          { status: 400 }
        )
      }
      if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          {
            success: false,
            message: "File size cannot exceed 10MB.",
          },
          { status: 400 }
        )
      }
      const buffer = Buffer.from(await file.arrayBuffer())

      if (!hasValidFileSignature(buffer, file.type)) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Invalid or corrupted file format. Please upload a real PDF, PNG, JPEG, WebP, or GIF file.",
          },
          { status: 400 }
        )
      }

      if (file.type === "application/pdf" && containsRiskyPdfActions(buffer)) {
        return NextResponse.json(
          {
            success: false,
            message:
              "This PDF contains active scripts or embedded actions that are not allowed. Please upload a clean PDF.",
          },
          { status: 400 }
        )
      }

      fileName = file.name
      fileSize = file.size
      attachments.push({
        filename: file.name,
        content: buffer,
        contentType: file.type,
      })
    }

    await dbConnect()
    const submissionId = await generateUniqueSubmissionId()

    await Contribution.create({
      submissionId,
      contributorName,
      contributorEmail,
      college: college || undefined,
      materialType: materialTypeRaw as MaterialType,
      department: departmentRaw as ContributionDepartment,
      regulation,
      semester,
      subjectCode,
      subjectName,
      examPeriod: examPeriod || undefined,
      externalLink: externalLink || undefined,
      fileName,
      fileSize,
      notes: notes || undefined,
      status: "pending",
    })

    await logAccountActivity({
      email: contributorEmail,
      action: "contribution_submit",
      title: `Contributed ${subjectCode} · ${subjectName}`,
      detail: `Submission ${submissionId} (${materialTypeRaw.replace("_", " ")})`,
      href: "/contribute",
    })

    // Send admin notification email if SMTP is configured (never fail request on mail error)
    if (
      process.env.REPORT_EMAIL_TO &&
      process.env.SMTP_HOST &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASS
    ) {
      try {
        const port = parseInt(process.env.SMTP_PORT || "587", 10)
        const transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST,
          port,
          secure: port === 465,
          auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
          },
        })

        const subject = `[${submissionId}] New Study Material: ${subjectCode} - ${subjectName}`
        const text = [
          `New study material contribution on Arivon`,
          ``,
          `Submission ID: ${submissionId}`,
          `Contributor: ${contributorName} (${contributorEmail})`,
          college ? `College: ${college}` : null,
          `Type: ${materialTypeRaw}`,
          `Department: ${departmentRaw} | Sem ${semester} | Reg ${regulation}`,
          `Subject: ${subjectCode} - ${subjectName}`,
          examPeriod ? `Exam Period: ${examPeriod}` : null,
          externalLink ? `External Link: ${externalLink}` : null,
          fileName ? `Attachment: ${fileName}` : null,
          notes ? `\nNotes:\n${notes}` : null,
        ]
          .filter(Boolean)
          .join("\n")

        await transporter.sendMail({
          from: `"Arivon Contributor" <${process.env.SMTP_USER}>`,
          to: process.env.REPORT_EMAIL_TO,
          replyTo: contributorEmail,
          subject,
          text,
          attachments,
        })
      } catch (mailError) {
        console.error(
          "Contribution saved, but notification email failed:",
          mailError
        )
      }
    }

    return NextResponse.json(
      {
        success: true,
        message:
          "Thank you! Your study material has been submitted for review.",
        submissionId,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error("POST /api/contribute error:", error)
    return NextResponse.json(
      {
        success: false,
        message: "An unexpected error occurred. Please try again later.",
      },
      { status: 500 }
    )
  }
}
