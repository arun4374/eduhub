import { NextRequest, NextResponse } from "next/server"
import { getAdminSession } from "@/lib/auth"
import { parseYouTubeResource } from "@/lib/youtube"

function formatIsoDuration(iso: string): string {
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/)
  if (!match) return ""
  const h = Number(match[1] || 0)
  const m = Number(match[2] || 0)
  const s = Number(match[3] || 0)
  if (h === 0 && m === 0 && s === 0) return ""
  if (h > 0) {
    return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
  }
  return `${m}:${String(s).padStart(2, "0")}`
}

export async function GET(req: NextRequest) {
  try {
    const admin = await getAdminSession("videos")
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

    const apiKey = process.env.YOUTUBE_API_KEY?.trim()

    // 1. Prefer YouTube Data API v3 when YOUTUBE_API_KEY is configured
    if (apiKey) {
      if (parsed.isPlaylist && parsed.playlistId) {
        const apiUrl = `https://www.googleapis.com/youtube/v3/playlists?part=snippet,contentDetails&id=${encodeURIComponent(
          parsed.playlistId
        )}&key=${encodeURIComponent(apiKey)}`
        const res = await fetch(apiUrl, { next: { revalidate: 0 } })
        if (res.ok) {
          const data = await res.json()
          const item = data?.items?.[0]
          if (item) {
            const count = Number(item?.contentDetails?.itemCount || 0)
            return NextResponse.json({
              success: true,
              source: "youtube_api",
              title: String(item?.snippet?.title || "").trim(),
              channelName: String(item?.snippet?.channelTitle || "").trim(),
              duration: count > 0 ? `${count} videos` : "",
              embeddable: true,
              isPlaylist: true,
              videoId: parsed.videoId,
              playlistId: parsed.playlistId,
            })
          }
        }
      } else if (parsed.videoId) {
        const apiUrl = `https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails,status&id=${encodeURIComponent(
          parsed.videoId
        )}&key=${encodeURIComponent(apiKey)}`
        const res = await fetch(apiUrl, { next: { revalidate: 0 } })
        if (res.ok) {
          const data = await res.json()
          const item = data?.items?.[0]
          if (item) {
            const isoDuration = String(item?.contentDetails?.duration || "")
            const embeddable = item?.status?.embeddable !== false
            return NextResponse.json({
              success: true,
              source: "youtube_api",
              title: String(item?.snippet?.title || "").trim(),
              channelName: String(item?.snippet?.channelTitle || "").trim(),
              duration: isoDuration ? formatIsoDuration(isoDuration) : "",
              embeddable,
              isPlaylist: false,
              videoId: parsed.videoId,
              playlistId: parsed.playlistId,
            })
          }
        }
      }
    }

    // 2. Fallback: Free YouTube oEmbed endpoint (title + channel name)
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
            embeddable: false,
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
      source: "oembed",
      title: String(data?.title || "").trim(),
      channelName: String(data?.author_name || "").trim(),
      duration: "",
      embeddable: true,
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
