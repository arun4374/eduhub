'use client'

import React, { useMemo, useState } from "react"
import {
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
  ExternalLink,
  Video as VideoIcon,
  Play,
  Loader2,
  Sparkles,
  ListVideo,
} from "lucide-react"
import {
  parseYouTubeResource,
  getYouTubeThumbnailUrl,
  getYouTubeWatchUrl,
  getYouTubePlaylistWatchUrl,
} from "@/lib/youtube"

export interface AdminVideoItem {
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

const DEPARTMENTS = [
  "ALL",
  "CSE",
  "IT",
  "AIDS",
  "CYBER",
  "ECE",
  "EEE",
  "MECH",
  "CIVIL",
]

const SEMESTERS = ["", "1", "2", "3", "4", "5", "6", "7", "8"]

export function AdminVideosPanel({
  videos,
  query,
  onVideosChange,
  onFeedback,
}: {
  videos: AdminVideoItem[]
  query: string
  onVideosChange: React.Dispatch<React.SetStateAction<AdminVideoItem[]>>
  onFeedback: (fb: { type: "success" | "error"; message: string } | null) => void
}) {
  const [deptFilter, setDeptFilter] = useState("ALL")
  const [submitting, setSubmitting] = useState(false)
  const [fetchingMeta, setFetchingMeta] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  // Add form state
  const [title, setTitle] = useState("")
  const [topic, setTopic] = useState("")
  const [youtubeUrl, setYoutubeUrl] = useState("")
  const [channelName, setChannelName] = useState("")
  const [department, setDepartment] = useState("ALL")
  const [semester, setSemester] = useState("")
  const [subjectCode, setSubjectCode] = useState("")
  const [unit, setUnit] = useState("")
  const [duration, setDuration] = useState("")

  // Edit state
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editForm, setEditForm] = useState({
    title: "",
    topic: "",
    youtubeUrl: "",
    channelName: "",
    department: "ALL",
    semester: "",
    subjectCode: "",
    unit: "",
    duration: "",
  })

  const parsedPreview = useMemo(
    () => parseYouTubeResource(youtubeUrl),
    [youtubeUrl]
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return videos.filter((v) => {
      if (deptFilter !== "ALL" && v.department !== deptFilter) return false
      if (!q) return true
      return (
        v.title.toLowerCase().includes(q) ||
        v.topic.toLowerCase().includes(q) ||
        (v.subjectCode || "").toLowerCase().includes(q) ||
        (v.channelName || "").toLowerCase().includes(q) ||
        v.department.toLowerCase().includes(q)
      )
    })
  }, [videos, query, deptFilter])

  const handleAutoFill = async () => {
    const parsed = parseYouTubeResource(youtubeUrl)
    if (!parsed) {
      onFeedback({
        type: "error",
        message: "Paste a valid YouTube video or playlist URL first.",
      })
      return
    }
    setFetchingMeta(true)
    onFeedback(null)
    try {
      const res = await fetch(
        `/api/admin/videos/oembed?url=${encodeURIComponent(youtubeUrl.trim())}`
      )
      const data = await res.json()
      if (!res.ok || !data?.success) {
        onFeedback({
          type: "error",
          message: data?.message || "Could not auto-fill from YouTube.",
        })
        return
      }
      if (data.title) setTitle(data.title)
      if (data.channelName) setChannelName(data.channelName)
      if (data.duration) setDuration(data.duration)

      if (data.embeddable === false) {
        onFeedback({
          type: "error",
          message:
            "Details auto-filled, but this video owner disabled embedding on other websites. Students can still open it via the YouTube button.",
        })
      } else {
        onFeedback({
          type: "success",
          message: data.duration
            ? "Title, channel name, and duration auto-filled."
            : data.isPlaylist
              ? "Playlist title and channel auto-filled."
              : "Video title and channel auto-filled. (Add YOUTUBE_API_KEY for duration.)",
        })
      }
    } catch {
      onFeedback({
        type: "error",
        message: "Network error while fetching YouTube details.",
      })
    } finally {
      setFetchingMeta(false)
    }
  }

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !topic.trim() || !youtubeUrl.trim()) {
      onFeedback({
        type: "error",
        message: "Title, topic, and YouTube URL or ID are required.",
      })
      return
    }
    if (!parseYouTubeResource(youtubeUrl)) {
      onFeedback({
        type: "error",
        message:
          "Please enter a valid YouTube video URL, playlist URL, or 11-character video ID.",
      })
      return
    }

    setSubmitting(true)
    onFeedback(null)
    try {
      const res = await fetch("/api/admin/videos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          topic: topic.trim(),
          youtubeUrl: youtubeUrl.trim(),
          channelName: channelName.trim() || "YouTube",
          department,
          semester,
          subjectCode: subjectCode.trim().toUpperCase(),
          unit: unit.trim(),
          duration: duration.trim(),
        }),
      })
      const data = await res.json()
      if (!res.ok || !data?.success) {
        onFeedback({
          type: "error",
          message: data?.message || "Failed to add video.",
        })
        return
      }
      const created = data.video
      onVideosChange((prev) => [
        {
          _id: String(created._id),
          title: created.title,
          topic: created.topic,
          youtubeUrl: created.youtubeUrl,
          videoId: created.videoId || "",
          playlistId: created.playlistId || "",
          isPlaylist: Boolean(created.isPlaylist),
          channelName: created.channelName || "YouTube",
          department: created.department || "ALL",
          semester: created.semester || "",
          subjectCode: created.subjectCode || "",
          unit: created.unit || "",
          duration: created.duration || "",
          createdAt: created.createdAt
            ? new Date(created.createdAt).toISOString()
            : new Date().toISOString(),
        },
        ...prev,
      ])
      setTitle("")
      setTopic("")
      setYoutubeUrl("")
      setChannelName("")
      setDepartment("ALL")
      setSemester("")
      setSubjectCode("")
      setUnit("")
      setDuration("")
      onFeedback({
        type: "success",
        message: created.isPlaylist
          ? "Playlist added and published to /videos."
          : "Video added and published to /videos.",
      })
    } catch {
      onFeedback({ type: "error", message: "Network error while adding video." })
    } finally {
      setSubmitting(false)
    }
  }

  const startEdit = (v: AdminVideoItem) => {
    setEditingId(v._id)
    setConfirmDeleteId(null)
    const fallbackUrl =
      v.isPlaylist && v.playlistId
        ? getYouTubePlaylistWatchUrl(v.playlistId)
        : v.videoId
          ? getYouTubeWatchUrl(v.videoId)
          : ""
    setEditForm({
      title: v.title,
      topic: v.topic,
      youtubeUrl: v.youtubeUrl || fallbackUrl,
      channelName: v.channelName || "",
      department: v.department || "ALL",
      semester: v.semester || "",
      subjectCode: v.subjectCode || "",
      unit: v.unit || "",
      duration: v.duration || "",
    })
  }

  const handleSaveEdit = async (id: string) => {
    if (!editForm.title.trim() || !editForm.topic.trim()) {
      onFeedback({
        type: "error",
        message: "Title and topic cannot be empty.",
      })
      return
    }
    if (!parseYouTubeResource(editForm.youtubeUrl)) {
      onFeedback({
        type: "error",
        message: "Please enter a valid YouTube video or playlist URL.",
      })
      return
    }

    setBusyId(id)
    onFeedback(null)
    try {
      const res = await fetch("/api/admin/videos", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          title: editForm.title.trim(),
          topic: editForm.topic.trim(),
          youtubeUrl: editForm.youtubeUrl.trim(),
          channelName: editForm.channelName.trim() || "YouTube",
          department: editForm.department,
          semester: editForm.semester,
          subjectCode: editForm.subjectCode.trim().toUpperCase(),
          unit: editForm.unit.trim(),
          duration: editForm.duration.trim(),
        }),
      })
      const data = await res.json()
      if (!res.ok || !data?.success) {
        onFeedback({
          type: "error",
          message: data?.message || "Failed to update video.",
        })
        return
      }
      const updated = data.video
      onVideosChange((prev) =>
        prev.map((v) =>
          v._id === id
            ? {
                ...v,
                title: updated.title,
                topic: updated.topic,
                youtubeUrl: updated.youtubeUrl,
                videoId: updated.videoId || "",
                playlistId: updated.playlistId || "",
                isPlaylist: Boolean(updated.isPlaylist),
                channelName: updated.channelName || "YouTube",
                department: updated.department || "ALL",
                semester: updated.semester || "",
                subjectCode: updated.subjectCode || "",
                unit: updated.unit || "",
                duration: updated.duration || "",
              }
            : v
        )
      )
      setEditingId(null)
      onFeedback({ type: "success", message: "Video updated." })
    } catch {
      onFeedback({ type: "error", message: "Network error while updating video." })
    } finally {
      setBusyId(null)
    }
  }

  const handleDelete = async (id: string) => {
    setBusyId(id)
    onFeedback(null)
    try {
      const res = await fetch(`/api/admin/videos?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      })
      const data = await res.json()
      if (!res.ok || !data?.success) {
        onFeedback({
          type: "error",
          message: data?.message || "Failed to delete video.",
        })
        return
      }
      onVideosChange((prev) => prev.filter((v) => v._id !== id))
      setConfirmDeleteId(null)
      onFeedback({ type: "success", message: "Removed from /videos." })
    } catch {
      onFeedback({ type: "error", message: "Network error while deleting video." })
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-6">
      {/* Add Video / Playlist Form */}
      <form
        onSubmit={handleAdd}
        className="p-5 sm:p-6 rounded-2xl border border-gray-200/80 dark:border-zinc-800 bg-white dark:bg-[#141417] space-y-4 shadow-xs"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="h-9 w-9 rounded-xl bg-red-50 dark:bg-red-500/15 text-red-600 dark:text-red-400 flex items-center justify-center">
              <VideoIcon className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-gray-900 dark:text-white">
                Add YouTube Video or Playlist
              </h2>
              <p className="text-[11px] text-gray-500 dark:text-gray-400">
                Paste a video link, playlist link (<code className="font-mono">?list=...</code>), or ID, then click <strong>Auto-fill</strong>.
              </p>
            </div>
          </div>
          <a
            href="/videos"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            View /videos
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          <div className="space-y-1 lg:col-span-2">
            <label className="text-[11px] font-semibold text-gray-600 dark:text-gray-400">
              YouTube Video / Playlist URL or ID *
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                required
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
                placeholder="https://youtu.be/... or https://www.youtube.com/playlist?list=..."
                className="flex-1 min-w-0 h-9 px-3 rounded-xl text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 focus:outline-none focus:border-indigo-500 font-mono"
              />
              <button
                type="button"
                onClick={handleAutoFill}
                disabled={fetchingMeta || !parsedPreview}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 text-xs font-semibold hover:bg-indigo-100 dark:hover:bg-indigo-500/25 disabled:opacity-50 cursor-pointer shrink-0"
              >
                {fetchingMeta ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5" />
                )}
                <span>Auto-fill</span>
              </button>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-gray-600 dark:text-gray-400">
              Channel / Creator Name
            </label>
            <input
              type="text"
              value={channelName}
              onChange={(e) => setChannelName(e.target.value)}
              placeholder="e.g. Gate Smashers"
              className="w-full h-9 px-3 rounded-xl text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-gray-600 dark:text-gray-400">
              Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Dijkstra's Algorithm Explained"
              className="w-full h-9 px-3 rounded-xl text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-gray-600 dark:text-gray-400">
              Topic *
            </label>
            <input
              type="text"
              required
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Shortest Path Algorithms"
              className="w-full h-9 px-3 rounded-xl text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-gray-600 dark:text-gray-400">
                Department
              </label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full h-9 px-2.5 rounded-xl text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 focus:outline-none focus:border-indigo-500"
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d === "ALL" ? "All Branches" : d}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-gray-600 dark:text-gray-400">
                Semester
              </label>
              <select
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                className="w-full h-9 px-2.5 rounded-xl text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 focus:outline-none focus:border-indigo-500"
              >
                {SEMESTERS.map((s) => (
                  <option key={s || "any"} value={s}>
                    {s ? `Sem ${s}` : "Any"}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-gray-600 dark:text-gray-400">
                Code
              </label>
              <input
                type="text"
                value={subjectCode}
                onChange={(e) => setSubjectCode(e.target.value.toUpperCase())}
                placeholder="CS3301"
                className="w-full h-9 px-2.5 rounded-xl text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 focus:outline-none focus:border-indigo-500 font-mono uppercase"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-gray-600 dark:text-gray-400">
                Unit
              </label>
              <input
                type="text"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="Unit 1"
                className="w-full h-9 px-2.5 rounded-xl text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-gray-600 dark:text-gray-400">
                Duration
              </label>
              <input
                type="text"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="14:20"
                className="w-full h-9 px-2.5 rounded-xl text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          {parsedPreview ? (
            <div className="flex items-center gap-2.5">
              {parsedPreview.videoId ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={getYouTubeThumbnailUrl(parsedPreview.videoId)}
                  alt="Video preview"
                  className="h-10 w-18 rounded-lg object-cover border border-gray-200 dark:border-zinc-700"
                />
              ) : (
                <div className="h-10 w-16 rounded-lg bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center border border-indigo-200 dark:border-indigo-500/30">
                  <ListVideo className="h-5 w-5" />
                </div>
              )}
              <div className="text-[11px]">
                <p className="font-semibold text-emerald-600 dark:text-emerald-400">
                  {parsedPreview.isPlaylist
                    ? "Valid YouTube playlist detected"
                    : "Valid YouTube video detected"}
                </p>
                <p className="font-mono text-gray-400">
                  {parsedPreview.isPlaylist
                    ? parsedPreview.playlistId
                    : parsedPreview.videoId}
                </p>
              </div>
            </div>
          ) : (
            <p className="text-[11px] text-gray-400">
              Supports single videos and full playlists. Preview appears automatically.
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
          >
            {submitting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Plus className="h-3.5 w-3.5" />
            )}
            {submitting
              ? "Adding..."
              : parsedPreview?.isPlaylist
                ? "Add Playlist"
                : "Add Video"}
          </button>
        </div>
      </form>

      {/* Department Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {DEPARTMENTS.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDeptFilter(d)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
                deptFilter === d
                  ? "bg-indigo-600 text-white border-indigo-600"
                  : "bg-white dark:bg-[#141417] text-gray-600 dark:text-gray-400 border-gray-200 dark:border-zinc-800 hover:border-indigo-400"
              }`}
            >
              {d === "ALL" ? "All Branches" : d}
            </button>
          ))}
        </div>
        <span className="text-xs font-mono text-gray-400">
          {filtered.length} {filtered.length === 1 ? "item" : "items"}
        </span>
      </div>

      {/* Video List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="py-12 text-center rounded-2xl border border-dashed border-gray-200 dark:border-zinc-800 text-sm text-gray-500">
            No videos or playlists found. Add your first curated YouTube resource above.
          </div>
        ) : (
          filtered.map((v) => {
            const isEditing = editingId === v._id
            const isBusy = busyId === v._id
            const watchHref =
              v.youtubeUrl ||
              (v.isPlaylist && v.playlistId
                ? getYouTubePlaylistWatchUrl(v.playlistId)
                : getYouTubeWatchUrl(v.videoId))

            if (isEditing) {
              return (
                <div
                  key={v._id}
                  className="p-4 sm:p-5 rounded-2xl border border-indigo-300 dark:border-indigo-500/40 bg-white dark:bg-[#141417] space-y-3 shadow-xs"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    <input
                      type="text"
                      value={editForm.title}
                      onChange={(e) =>
                        setEditForm((f) => ({ ...f, title: e.target.value }))
                      }
                      placeholder="Title"
                      className="h-9 px-3 rounded-xl text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 focus:outline-none focus:border-indigo-500"
                    />
                    <input
                      type="text"
                      value={editForm.topic}
                      onChange={(e) =>
                        setEditForm((f) => ({ ...f, topic: e.target.value }))
                      }
                      placeholder="Topic"
                      className="h-9 px-3 rounded-xl text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 focus:outline-none focus:border-indigo-500"
                    />
                    <input
                      type="text"
                      value={editForm.youtubeUrl}
                      onChange={(e) =>
                        setEditForm((f) => ({
                          ...f,
                          youtubeUrl: e.target.value,
                        }))
                      }
                      placeholder="YouTube video or playlist URL"
                      className="h-9 px-3 rounded-xl text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 focus:outline-none focus:border-indigo-500 font-mono"
                    />
                    <input
                      type="text"
                      value={editForm.channelName}
                      onChange={(e) =>
                        setEditForm((f) => ({
                          ...f,
                          channelName: e.target.value,
                        }))
                      }
                      placeholder="Channel name"
                      className="h-9 px-3 rounded-xl text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 focus:outline-none focus:border-indigo-500"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={editForm.department}
                        onChange={(e) =>
                          setEditForm((f) => ({
                            ...f,
                            department: e.target.value,
                          }))
                        }
                        className="h-9 px-2.5 rounded-xl text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800"
                      >
                        {DEPARTMENTS.map((d) => (
                          <option key={d} value={d}>
                            {d === "ALL" ? "All" : d}
                          </option>
                        ))}
                      </select>
                      <select
                        value={editForm.semester}
                        onChange={(e) =>
                          setEditForm((f) => ({
                            ...f,
                            semester: e.target.value,
                          }))
                        }
                        className="h-9 px-2.5 rounded-xl text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800"
                      >
                        {SEMESTERS.map((s) => (
                          <option key={s || "any"} value={s}>
                            {s ? `Sem ${s}` : "Any"}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        type="text"
                        value={editForm.subjectCode}
                        onChange={(e) =>
                          setEditForm((f) => ({
                            ...f,
                            subjectCode: e.target.value.toUpperCase(),
                          }))
                        }
                        placeholder="Code"
                        className="h-9 px-2.5 rounded-xl text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 font-mono uppercase"
                      />
                      <input
                        type="text"
                        value={editForm.unit}
                        onChange={(e) =>
                          setEditForm((f) => ({ ...f, unit: e.target.value }))
                        }
                        placeholder="Unit"
                        className="h-9 px-2.5 rounded-xl text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800"
                      />
                      <input
                        type="text"
                        value={editForm.duration}
                        onChange={(e) =>
                          setEditForm((f) => ({
                            ...f,
                            duration: e.target.value,
                          }))
                        }
                        placeholder="14:20"
                        className="h-9 px-2.5 rounded-xl text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 font-mono"
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      disabled={isBusy}
                      className="inline-flex items-center gap-1 h-8 px-3 rounded-lg border border-gray-200 dark:border-zinc-700 text-xs font-semibold text-gray-600 dark:text-gray-300 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSaveEdit(v._id)}
                      disabled={isBusy}
                      className="inline-flex items-center gap-1 h-8 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                    >
                      <Check className="h-3.5 w-3.5" />
                      {isBusy ? "Saving..." : "Save"}
                    </button>
                  </div>
                </div>
              )
            }

            return (
              <div
                key={v._id}
                className="p-3.5 sm:p-4 rounded-2xl border border-gray-200/80 dark:border-zinc-800 bg-white dark:bg-[#141417] flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <a
                    href={watchHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="relative shrink-0 w-28 sm:w-32 aspect-video rounded-xl overflow-hidden bg-gradient-to-br from-slate-800 to-indigo-950 border border-gray-200/80 dark:border-zinc-800 group flex items-center justify-center"
                  >
                    {v.videoId ? (
                      <>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={getYouTubeThumbnailUrl(v.videoId)}
                          alt={v.title}
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute inset-0 bg-black/25 group-hover:bg-black/40 flex items-center justify-center transition-colors">
                          {v.isPlaylist ? (
                            <ListVideo className="h-5 w-5 text-white" />
                          ) : (
                            <Play className="h-4 w-4 text-white fill-white" />
                          )}
                        </span>
                      </>
                    ) : (
                      <ListVideo className="h-6 w-6 text-indigo-300" />
                    )}
                    {v.isPlaylist ? (
                      <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-indigo-600 text-[9px] font-bold uppercase text-white">
                        Playlist
                      </span>
                    ) : null}
                    {v.duration && (
                      <span className="absolute bottom-1 right-1 px-1 py-0.5 rounded bg-black/80 text-[9px] font-mono text-white">
                        {v.duration}
                      </span>
                    )}
                  </a>

                  <div className="min-w-0 space-y-1">
                    <h3 className="text-sm font-bold text-gray-900 dark:text-white leading-snug line-clamp-1">
                      {v.title}
                    </h3>
                    <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-1">
                      {v.topic}
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                        {v.department === "ALL" ? "All Branches" : v.department}
                      </span>
                      {v.subjectCode && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-gray-100 text-gray-700 dark:bg-zinc-800 dark:text-gray-300">
                          {v.subjectCode}
                        </span>
                      )}
                      {v.semester && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-gray-100 text-gray-600 dark:bg-zinc-800 dark:text-gray-400">
                          Sem {v.semester}
                        </span>
                      )}
                      {v.unit && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                          {v.unit}
                        </span>
                      )}
                      <span className="text-[11px] text-gray-400">
                        • {v.channelName || "YouTube"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                  <a
                    href={watchHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-gray-200 dark:border-zinc-700 text-xs font-medium text-gray-600 dark:text-gray-300 hover:border-indigo-400"
                    title="Open on YouTube"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span className="hidden md:inline">Watch</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => startEdit(v)}
                    disabled={isBusy}
                    className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-gray-200 dark:border-zinc-700 text-xs font-medium text-gray-600 dark:text-gray-300 hover:border-indigo-400 cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span className="hidden md:inline">Edit</span>
                  </button>

                  {confirmDeleteId === v._id ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleDelete(v._id)}
                        disabled={isBusy}
                        className="h-8 px-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer"
                      >
                        {isBusy ? "..." : "Confirm"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        disabled={isBusy}
                        className="h-8 px-2 rounded-lg border border-gray-200 dark:border-zinc-700 text-xs text-gray-500 cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(v._id)}
                      disabled={isBusy}
                      aria-label="Delete video"
                      className="h-8 w-8 rounded-lg border border-gray-200 dark:border-zinc-700 text-gray-400 hover:text-red-600 hover:border-red-300 dark:hover:text-red-400 flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
