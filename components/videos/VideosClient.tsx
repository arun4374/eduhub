'use client'

import React, { useMemo, useState } from "react"
import {
  Play,
  Search,
  ExternalLink,
  X,
  Video as VideoIcon,
  Clock,
  ListVideo,
  AlertCircle,
} from "lucide-react"
import {
  getYouTubeEmbedUrl,
  getYouTubePlaylistEmbedUrl,
  getYouTubePlaylistWatchUrl,
  getYouTubeThumbnailUrl,
  getYouTubeWatchUrl,
} from "@/lib/youtube"

export interface StudyVideoItem {
  _id: string
  title: string
  topic: string
  youtubeUrl: string
  videoId: string
  playlistId?: string
  isPlaylist?: boolean
  channelName: string
  department: string
  semester?: string
  subjectCode?: string
  unit?: string
  duration?: string
  createdAt?: string
}

const DEPARTMENTS = ["ALL", "CSE", "IT", "AIDS", "CYBER", "ECE", "EEE", "MECH", "CIVIL"]

export function VideosClient({ videos }: { videos: StudyVideoItem[] }) {
  const [dept, setDept] = useState("ALL")
  const [query, setQuery] = useState("")
  const [playingId, setPlayingId] = useState<string | null>(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return videos.filter((v) => {
      if (dept !== "ALL" && v.department !== dept && v.department !== "ALL") {
        return false
      }
      if (!q) return true
      return (
        v.title.toLowerCase().includes(q) ||
        v.topic.toLowerCase().includes(q) ||
        v.channelName.toLowerCase().includes(q) ||
        (v.subjectCode || "").toLowerCase().includes(q)
      )
    })
  }, [videos, dept, query])

  return (
    <div className="space-y-5">
      {/* Search & Department Filter */}
      <div className="p-4 rounded-2xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#141417] shadow-sm space-y-3">
        <div className="relative">
          <Search className="h-4 w-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search topic, title, subject code, or channel..."
            className="w-full h-10 pl-10 pr-9 rounded-xl text-sm bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700/80 text-gray-900 dark:text-gray-50 placeholder:text-gray-400 focus:outline-none focus:border-indigo-500"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="p-1 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {DEPARTMENTS.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDept(d)}
                className={`px-3 py-1 rounded-full text-xs font-semibold border whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  dept === d
                    ? "bg-slate-900 text-white border-slate-900 dark:bg-indigo-500 dark:border-indigo-500"
                    : "bg-gray-50 dark:bg-zinc-900 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-zinc-800 hover:border-indigo-400"
                }`}
              >
                {d === "ALL" ? "All Branches" : d}
              </button>
            ))}
          </div>
          <span className="hidden sm:inline text-xs font-mono text-gray-400 shrink-0">
            {filtered.length} {filtered.length === 1 ? "video" : "videos"}
          </span>
        </div>
      </div>

      {/* Single-Row Horizontal List */}
      {filtered.length === 0 ? (
        <div className="p-14 text-center rounded-2xl border border-dashed border-gray-300 dark:border-zinc-800 bg-white dark:bg-[#141417] space-y-2">
          <VideoIcon className="h-8 w-8 text-gray-400 mx-auto" />
          <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">
            No study videos found
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            We&apos;re curating topic-wise YouTube lectures soon. Try clearing your filter.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3.5">
          {filtered.map((video) => {
            const isPlaying = playingId === video._id
            const watchHref =
              video.youtubeUrl ||
              (video.isPlaylist && video.playlistId
                ? getYouTubePlaylistWatchUrl(video.playlistId)
                : getYouTubeWatchUrl(video.videoId))

            return (
              <article
                key={video._id}
                className={`overflow-hidden rounded-2xl border bg-white dark:bg-[#141417] transition-all ${
                  isPlaying
                    ? "border-indigo-400 dark:border-indigo-500/60 shadow-md"
                    : "border-gray-200/90 dark:border-zinc-800 hover:border-indigo-300 dark:hover:border-indigo-500/40 shadow-xs"
                }`}
              >
                {/* Expanded Inline Player View */}
                {isPlaying && (
                  <div className="bg-black">
                    <div className="relative aspect-video w-full max-w-4xl mx-auto">
                      <iframe
                        src={
                          video.isPlaylist && video.playlistId
                            ? getYouTubePlaylistEmbedUrl(video.playlistId)
                            : getYouTubeEmbedUrl(video.videoId)
                        }
                        title={video.title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="absolute inset-0 w-full h-full border-0"
                      />
                    </div>
                    <div className="bg-amber-50 dark:bg-amber-950/40 border-y border-amber-200/80 dark:border-amber-500/30 px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="inline-flex items-center gap-1.5 text-amber-800 dark:text-amber-300">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                        <span>
                          Seeing &ldquo;Video unavailable&rdquo;? The video owner disabled website embeds.
                        </span>
                      </span>
                      <div className="flex items-center gap-3">
                        <a
                          href={watchHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-bold text-indigo-700 dark:text-indigo-300 hover:underline"
                        >
                          <span>Watch directly on YouTube</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                        <button
                          type="button"
                          onClick={() => setPlayingId(null)}
                          className="inline-flex items-center gap-1 font-semibold text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                          <span>Close</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Horizontal Row */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-3 sm:p-4">
                  {/* Left Thumbnail */}
                  {!isPlaying && (
                    <button
                      type="button"
                      onClick={() => setPlayingId(video._id)}
                      aria-label={`Play ${video.title}`}
                      className="group relative w-full sm:w-56 md:w-64 aspect-video rounded-xl overflow-hidden bg-gradient-to-br from-slate-900 to-indigo-950 shrink-0 cursor-pointer flex items-center justify-center"
                    >
                      {video.videoId ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={getYouTubeThumbnailUrl(video.videoId)}
                          alt={video.title}
                          loading="lazy"
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <ListVideo className="h-10 w-10 text-indigo-300/80" />
                      )}
                      <div className="absolute inset-0 bg-black/25 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                        <span className="h-11 w-11 rounded-full bg-red-600 text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                          {video.isPlaylist ? (
                            <ListVideo className="h-5 w-5" />
                          ) : (
                            <Play className="h-5 w-5 fill-white ml-0.5" />
                          )}
                        </span>
                      </div>
                      {video.isPlaylist && (
                        <span className="absolute top-2 left-2 inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-indigo-600 text-white text-[9px] font-bold uppercase tracking-wider shadow">
                          <ListVideo className="h-2.5 w-2.5" />
                          Playlist
                        </span>
                      )}
                      {video.duration && (
                        <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-black/80 text-white text-[10px] font-mono">
                          <Clock className="h-2.5 w-2.5" />
                          {video.duration}
                        </span>
                      )}
                    </button>
                  )}

                  {/* Middle Content */}
                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300">
                        {video.topic}
                      </span>
                      {video.department && video.department !== "ALL" && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-gray-300">
                          {video.department}
                        </span>
                      )}
                      {video.subjectCode && (
                        <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-slate-200">
                          {video.subjectCode}
                        </span>
                      )}
                      {video.unit && (
                        <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                          {video.unit}
                        </span>
                      )}
                      {video.duration && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-mono text-gray-400 sm:hidden">
                          <Clock className="h-3 w-3" />
                          {video.duration}
                        </span>
                      )}
                    </div>

                    <h2 className="text-sm sm:text-base font-bold text-gray-900 dark:text-gray-50 leading-snug line-clamp-2">
                      {video.title}
                    </h2>

                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                      Channel: <span className="font-medium text-gray-700 dark:text-gray-300">{video.channelName}</span>
                    </p>
                  </div>

                  {/* Right Actions */}
                  <div className="flex sm:flex-col items-center sm:items-stretch gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-100 dark:border-zinc-800/80">
                    <button
                      type="button"
                      onClick={() => setPlayingId(isPlaying ? null : video._id)}
                      className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                        isPlaying
                          ? "bg-gray-100 dark:bg-zinc-800 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-zinc-700"
                          : "bg-red-600 hover:bg-red-700 text-white"
                      }`}
                    >
                      {isPlaying ? (
                        <>
                          <X className="h-3.5 w-3.5" />
                          <span>Close</span>
                        </>
                      ) : (
                        <>
                          <Play className="h-3.5 w-3.5 fill-white" />
                          <span>Play Here</span>
                        </>
                      )}
                    </button>

                    <a
                      href={watchHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-xl border border-gray-200 dark:border-zinc-700 text-xs font-semibold text-gray-700 dark:text-gray-200 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                    >
                      <span>YouTube</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
