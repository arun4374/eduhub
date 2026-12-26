import { NextRequest, NextResponse } from "next/server"
import { getAdminSession } from "@/lib/auth"
import { parseYouTubeResource } from "@/lib/youtube"

export async function GET(req: NextRequest) {
  try {
    const admin = await getAdminSession()
    if (!admin) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 })
    }

    const rawUrl = req.nextUrl.searchParams.get("url")?.trim() || ""
    const parsed = parseYouTubeResource(rawUrl)
    if (!parsed) {
      return NextResponse.json(
        { success: false, message: "Enter a valid YouTube video or playlist URL." },
        { status: 400 }
      )
    }

    const oembedEndpoint = `https://www.youtube.com/oembed?url=${encodeURIComponent(
      parsed.watchUrl
    )}&format=json`

    const res = await fetch(oembedEndpoint, {
      headers: { Accept: "application/json" },
      next: { revalidate: 0 },
    })

    if (!res.ok) {
      if (res.status === 401 || res.status === 403) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Embedding is disabled by this YouTube video owner. Students will still be able to open it via the YouTube button.",
          },
          { status: 403 }
        )
      }
      return NextResponse.json(
        { success: false, message: "Could not fetch details from YouTube oEmbed." },
        { status: 404 }
      )
    }

    const data = await res.json()
    return NextResponse.json({
      success: true,
      title: String(data?.title || "").trim(),
      channelName: String(data?.author_name || "").trim(),
      thumbnailUrl: String(data?.thumbnail_url || "").trim(),
      isPlaylist: parsed.isPlaylist,
      videoId: parsed.videoId,
      playlistId: parsed.playlistId,
    })
  } catch (error) {
    console.error("GET /api/admin/videos/oembed error:", error)
    return NextResponse.json(
      { success: false, message: "Failed to fetch YouTube details." },
      { status: 500 }
    )
  }
}
