export function extractYouTubeVideoId(input: string): string | null {
  if (!input) return null
  const trimmed = input.trim()

  // Bare 11-char video ID
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed
  }

  try {
    const url = new URL(trimmed)
    const host = url.hostname.replace(/^www\./, "").toLowerCase()

    if (host === "youtu.be") {
      const id = url.pathname.slice(1).split("/")[0]
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null
    }

    if (
      host === "youtube.com" ||
      host === "m.youtube.com" ||
      host === "youtube-nocookie.com"
    ) {
      const v = url.searchParams.get("v")
      if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v

      const parts = url.pathname.split("/").filter(Boolean)
      const markerIdx = parts.findIndex((p) =>
        ["embed", "shorts", "live", "v"].includes(p)
      )
      if (markerIdx >= 0 && parts[markerIdx + 1]) {
        const id = parts[markerIdx + 1]
        if (/^[a-zA-Z0-9_-]{11}$/.test(id)) return id
      }
    }
  } catch {
    return null
  }

  return null
}

export function extractYouTubePlaylistId(input: string): string | null {
  if (!input) return null
  const trimmed = input.trim()

  try {
    const url = new URL(trimmed)
    const host = url.hostname.replace(/^www\./, "").toLowerCase()
    if (
      host === "youtube.com" ||
      host === "m.youtube.com" ||
      host === "youtube-nocookie.com" ||
      host === "youtu.be"
    ) {
      const list = url.searchParams.get("list")
      if (list && /^[a-zA-Z0-9_-]{10,}$/.test(list)) {
        return list
      }
    }
  } catch {
    return null
  }

  return null
}

export interface ParsedYouTubeResource {
  isPlaylist: boolean
  videoId: string
  playlistId: string
  watchUrl: string
}

export function parseYouTubeResource(input: string): ParsedYouTubeResource | null {
  if (!input) return null
  const trimmed = input.trim()

  const playlistId = extractYouTubePlaylistId(trimmed)
  const videoId = extractYouTubeVideoId(trimmed)

  // Pure playlist URL (e.g., youtube.com/playlist?list=...) or explicitly contains list= without video ID
  if (playlistId && (!videoId || trimmed.includes("/playlist?"))) {
    return {
      isPlaylist: true,
      videoId: videoId || "",
      playlistId,
      watchUrl: getYouTubePlaylistWatchUrl(playlistId),
    }
  }

  if (videoId) {
    return {
      isPlaylist: false,
      videoId,
      playlistId: playlistId || "",
      watchUrl: getYouTubeWatchUrl(videoId),
    }
  }

  return null
}

export function getYouTubeThumbnailUrl(videoId: string): string {
  return videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : ""
}

export function getYouTubeEmbedUrl(videoId: string): string {
  return `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`
}

export function getYouTubePlaylistEmbedUrl(playlistId: string): string {
  return `https://www.youtube-nocookie.com/embed/videoseries?list=${playlistId}&autoplay=1&rel=0`
}

export function getYouTubeWatchUrl(videoId: string): string {
  return `https://www.youtube.com/watch?v=${videoId}`
}

export function getYouTubePlaylistWatchUrl(playlistId: string): string {
  return `https://www.youtube.com/playlist?list=${playlistId}`
}
