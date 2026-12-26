'use client'

import React, { useMemo, useState } from "react"
import { Play, Search, ExternalLink, X, Video as VideoIcon, Clock } from "lucide-react"
import {
  getYouTubeEmbedUrl,
  getYouTubeThumbnailUrl,
  getYouTubeWatchUrl,
} from "@/lib/youtube"

export interface StudyVideoItem {
  _id: string
  title: string
  topic: string
  youtubeUrl: string
  videoId: string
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
    <div className="space-y-6">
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
      </div>

      {/* Videos Grid */}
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((video) => {
            const isPlaying = playingId === video._id
            return (
              <article
                key={video._id}
                className="overflow-hidden rounded-2xl border border-gray-200/90 dark:border-zinc-800 bg-white dark:bg-[#141417] shadow-xs hover:border-indigo-400/70 transition-all flex flex-col"
              >
                {/* Click-to-Play Privacy-Enhanced Embed */}
                <div className="relative aspect-video w-full bg-slate-900 overflow-hidden">
                  {isPlaying ? (
                    <iframe
                      src={getYouTubeEmbedUrl(video.videoId)}
                      title={video.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="absolute inset-0 w-full h-full border-0"
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => setPlayingId(video._id)}
                      aria-label={`Play ${video.title}`}
                      className="group absolute inset-0 w-full h-full cursor-pointer"
                    >
                      <img
                        src={getYouTubeThumbnailUrl(video.videoId)}
                        alt={video.title}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-black/30 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                        <span className="h-14 w-14 rounded-full bg-red-600 text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                          <Play className="h-6 w-6 fill-white ml-0.5" />
                        </span>
                      </div>
                      {video.duration && (
                        <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-black/80 text-white text-[11px] font-mono">
                          <Clock className="h-3 w-3" />
                          {video.duration}
                        </span>
                      )}
                    </button>
                  )}
                </div>

                {/* Card Body */}
                <div className="p-4 flex flex-1 flex-col justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300">
                        {video.topic}
                      </span>
                      {video.subjectCode && (
                        <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-gray-100 dark:bg-zinc-800 text-gray-700 dark:text-gray-300">
                          {video.subjectCode}
                        </span>
                      )}
                      {video.unit && (
                        <span className="text-[10px] font-medium text-gray-500 dark:text-gray-400">
                          {video.unit}
                        </span>
                      )}
                    </div>
                    <h2 className="text-sm font-bold text-gray-900 dark:text-gray-50 leading-snug line-clamp-2">
                      {video.title}
                    </h2>
                  </div>

                  {/* Creator Attribution (Required Best Practice) */}
                  <div className="pt-2.5 border-t border-gray-100 dark:border-zinc-800/80 flex items-center justify-between gap-2 text-xs">
                    <span className="text-gray-500 dark:text-gray-400 truncate">
                      {video.channelName}
                    </span>
                    <a
                      href={video.youtubeUrl || getYouTubeWatchUrl(video.videoId)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-indigo-600 dark:text-indigo-400 hover:underline shrink-0"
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
      )}
    </div>
  )
}
