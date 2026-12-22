import React from "react"
import { User, Calendar, Eye } from "lucide-react"

interface BannerHeaderProps {
  title: string
  backgroundImage?: string
  adminName: string
  lastUpdated: string
  totalViews: number
}

export function BannerHeader({
  title,
  backgroundImage,
  adminName = "Arivon Team",
  lastUpdated = "March 2026",
  totalViews = 0,
}: BannerHeaderProps) {
  const formatViews = (views: number) => {
    if (views >= 1000) {
      return (views / 1000).toFixed(1) + "K"
    }
    return views.toString()
  }

  return (
    <div
      id="banner-header"
      className="relative w-full min-h-[290px] sm:h-[320px] pt-20 pb-8 overflow-hidden flex flex-col justify-center items-center px-4 text-center select-none border-b border-gray-200/60 dark:border-zinc-800/80"
    >
      {/* Background flowing behind the fixed transparent navbar */}
      {backgroundImage ? (
        <>
          <div
            className="absolute inset-0 bg-cover bg-center scale-[1.03]"
            style={{ backgroundImage: `url(${backgroundImage})` }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/60 to-black/75" />
        </>
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-950 via-indigo-900 to-slate-900" />
      )}

      {/* Content wrapper */}
      <div className="relative z-10 max-w-4xl flex flex-col items-center gap-4">
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight leading-snug drop-shadow-sm">
          {title}
        </h1>

        {/* Refined frosted metadata pills */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 mt-1 text-xs sm:text-sm font-medium text-white/90">
          <div className="inline-flex items-center gap-1.5 bg-white/10 border border-white/15 px-3.5 py-1.5 rounded-full backdrop-blur-md">
            <User className="h-3.5 w-3.5 text-indigo-300" />
            <span>{adminName}</span>
          </div>

          <div className="inline-flex items-center gap-1.5 bg-white/10 border border-white/15 px-3.5 py-1.5 rounded-full backdrop-blur-md">
            <Calendar className="h-3.5 w-3.5 text-indigo-300" />
            <span>Updated {lastUpdated}</span>
          </div>

          <div className="inline-flex items-center gap-1.5 bg-white/10 border border-white/15 px-3.5 py-1.5 rounded-full backdrop-blur-md">
            <Eye className="h-3.5 w-3.5 text-indigo-300" />
            <span>{formatViews(totalViews)} views</span>
          </div>
        </div>
      </div>
    </div>
  )
}
