'use client'

import React, { useState } from "react"
import Link from "next/link"
import {
  Play,
  ExternalLink,
  Clock,
  ListVideo,
  ArrowUpRight,
  Video as VideoIcon,
  X,
  AlertCircle,
} from "lucide-react"
import type { StudyVideoItem } from "@/components/videos/VideosClient"
import {
  getYouTubeEmbedUrl,
  getYouTubePlaylistEmbedUrl,
  getYouTubePlaylistWatchUrl,
  getYouTubeThumbnailUrl,
  getYouTubeWatchUrl,
} from "@/lib/youtube"

export function SubjectVideosSection({
  videos,
  subjectCode,
}: {
  videos: StudyVideoItem[]
  subjectCode: string
}) {
  const [playingId, setPlayingId] = useState<string | null>(null)

  if (!videos || videos.length === 0) return null

  return (
    <div id="videos" className="scroll-mt-36 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <VideoIcon className="h-5 w-5 text-red-600 dark:text-red-400" />
          <h2 className="text-lg font-bold text-[#111827] dark:text-[#F9FAFB] tracking-tight">
            Video Lectures for {subjectCode}
          </h2>
        </div>
        <Link
          href="/videos"
          className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline shrink-0"
        >
          <span>All videos</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="flex flex-col gap-3">
        {videos.map((video) => {
          const isPlaying = playingId === video._id
          const watchHref =
            video.youtubeUrl ||
            (video.isPlaylist && video.playlistId
              ? getYouTubePlaylistWatchUrl(video.playlistId)
              : getYouTubeWatchUrl(video.videoId))

          return (
            <article
              key={video._id}
              className="overflow-hidden rounded-2xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#141417] shadow-xs"
            >
              {isPlaying && (
                <div className="bg-black">
                  <div className="relative aspect-video w-full">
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
                  <div className="bg-amber-50 dark:bg-amber-950/40 border-y border-amber-200/80 dark:border-amber-500/30 px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span className="inline-flex items-center gap-1.5 text-amber-800 dark:text-amber-300">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                      <span>Video unavailable? Embed may be disabled by owner.</span>
                    </span>
                    <div className="flex items-center gap-3">
                      <a
                        href={watchHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-bold text-indigo-700 dark:text-indigo-300 hover:underline"
                      >
                        <span>Watch on YouTube</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                      <button
                        type="button"
                        onClick={() => setPlayingId(null)}
                        className="inline-flex items-center gap-1 font-semibold text-gray-600 dark:text-gray-300 cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                        <span>Close</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row sm:items-center gap-3.5 p-3">
                {!isPlaying && (
                  <button
                    type="button"
                    onClick={() => setPlayingId(video._id)}
                    aria-label={`Play ${video.title}`}
                    className="group relative w-full sm:w-44 aspect-video rounded-xl overflow-hidden bg-gradient-to-br from-slate-900 to-indigo-950 shrink-0 cursor-pointer flex items-center justify-center"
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
                      <ListVideo className="h-8 w-8 text-indigo-300/80" />
                    )}
                    <div className="absolute inset-0 bg-black/25 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                      <span className="h-9 w-9 rounded-full bg-red-600 text-white flex items-center justify-center shadow">
                        {video.isPlaylist ? (
                          <ListVideo className="h-4 w-4" />
                        ) : (
                          <Play className="h-4 w-4 fill-white ml-0.5" />
                        )}
                      </span>
                    </div>
                    {video.isPlaylist && (
                      <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-indigo-600 text-white text-[9px] font-bold uppercase">
                        Playlist
                      </span>
                    )}
                    {video.duration && (
                      <span className="absolute bottom-1.5 right-1.5 inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-black/80 text-white text-[9px] font-mono">
                        <Clock className="h-2.5 w-2.5" />
                        {video.duration}
                      </span>
                    )}
                  </button>
                )}

                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300">
                      {video.topic}
                    </span>
                    {video.unit && (
                      <span className="text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
                        {video.unit}
                      </span>
                    )}
                  </div>
                  <h3 className="text-sm font-bold text-gray-900 dark:text-gray-50 leading-snug line-clamp-2">
                    {video.title}
                  </h3>
                  <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate">
                    {video.channelName}
                  </p>
                </div>

                <div className="flex sm:flex-col items-center sm:items-stretch gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setPlayingId(isPlaying ? null : video._id)}
                    className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-1 h-8 px-3 rounded-lg text-xs font-semibold cursor-pointer ${
                      isPlaying
                        ? "bg-gray-100 dark:bg-zinc-800 text-gray-700 dark:text-gray-200"
                        : "bg-red-600 hover:bg-red-700 text-white"
                    }`}
                  >
                    {isPlaying ? <X className="h-3 w-3" /> : <Play className="h-3 w-3 fill-white" />}
                    <span>{isPlaying ? "Close" : "Play"}</span>
                  </button>
                  <a
                    href={watchHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1 h-8 px-3 rounded-lg border border-gray-200 dark:border-zinc-700 text-xs font-medium text-gray-700 dark:text-gray-200 hover:border-indigo-400"
                  >
                    <span>YouTube</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}
