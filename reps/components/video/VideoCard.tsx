"use client";

import Link from "next/link";
import { formatViews, formatDuration, timeAgo, getInitials, cn } from "@/lib/utils";
import { CheckCircle, Play } from "lucide-react";

interface VideoCardProps {
  video: {
    id: string;
    title: string;
    thumbnailUrl?: string | null;
    duration?: number | null;
    views: number;
    publishedAt?: string | Date | null;
    createdAt: string | Date;
    category?: string | null;
    author: {
      id: string;
      username: string;
      displayName: string;
      avatar?: string | null;
      isVerified: boolean;
    };
    _count?: { likes: number; comments: number };
  };
  layout?: "grid" | "list" | "featured";
  showChannel?: boolean;
}

export function VideoCard({ video, layout = "grid", showChannel = true }: VideoCardProps) {
  const displayDate = video.publishedAt || video.createdAt;

  if (layout === "list") {
    return (
      <Link href={`/watch/${video.id}`} className="flex gap-2 sm:gap-2 group p-1.5 sm:p-2 rounded-xl hover:bg-[var(--hover-bg)] transition-colors">
        <div className="relative w-32 sm:w-40 aspect-video shrink-0 rounded-lg overflow-hidden bg-[var(--bg-elevated)]">
          {video.thumbnailUrl ? (
            <img src={video.thumbnailUrl} alt={video.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-[var(--bg-elevated)]"><Play className="w-4 h-4 text-[var(--text-muted)]" /></div>
          )}
          {video.duration && (
            <span className="absolute bottom-1 right-1 bg-black/80 text-white text-[10px] font-medium px-1.5 py-0.5 rounded-md leading-none">
              {formatDuration(video.duration)}
            </span>
          )}
        </div>
        <div className="flex-1 min-w-0 py-0.5">
          <h3 className="font-semibold text-[var(--text-primary)] text-xs leading-snug line-clamp-2 group-hover:text-[var(--text-secondary)] transition-colors">{video.title}</h3>
          {showChannel && <p className="text-[var(--text-muted)] text-[11px] mt-1">{video.author.displayName}</p>}
          <p className="text-[var(--text-muted)] text-[11px] mt-0.5">{formatViews(video.views)} views · {timeAgo(displayDate)}</p>
        </div>
      </Link>
    );
  }

  if (layout === "featured") {
    return (
      <div className="group relative">
        <div className="relative aspect-video rounded-xl overflow-hidden bg-[var(--bg-elevated)]">
          {video.thumbnailUrl && (
            <div className="absolute -inset-2 -z-10 blur-3xl opacity-15 overflow-hidden rounded-xl" aria-hidden>
              <img src={video.thumbnailUrl} alt="" className="w-full h-full object-cover scale-110" />
            </div>
          )}
          <Link href={`/watch/${video.id}`} className="block w-full h-full">
            {video.thumbnailUrl ? (
              <img src={video.thumbnailUrl} alt={video.title} className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-700" />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-[var(--bg-elevated)]"><Play className="w-12 h-12 text-[var(--text-muted)]" /></div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            {video.duration && (
              <span className="absolute bottom-3 right-3 bg-black/80 text-white text-[11px] font-medium px-2 py-0.5 rounded-md leading-none">
                {formatDuration(video.duration)}
              </span>
            )}
            {video.category && (
              <span className="absolute top-3 left-3 bg-black/70 text-white text-[10px] font-semibold px-2 py-0.5 rounded-md leading-none uppercase">
                {video.category}
              </span>
            )}
          </Link>
        </div>
        <div className="mt-3 flex gap-3">
          {showChannel && (
            <Link href={`/channel/${video.author.username}`} className="shrink-0 mt-0.5"><Avatar user={video.author} size="sm" /></Link>
          )}
          <div className="flex-1 min-w-0">
            <Link href={`/watch/${video.id}`}>
              <h3 className="font-semibold text-[var(--text-primary)] text-sm leading-snug line-clamp-2 hover:text-[var(--text-secondary)] transition-colors">{video.title}</h3>
            </Link>
            {showChannel && (
              <Link href={`/channel/${video.author.username}`} className="flex items-center gap-1 mt-1">
                <span className="text-[var(--text-muted)] text-xs hover:text-[var(--text-secondary)] transition-colors truncate">{video.author.displayName}</span>
                {video.author.isVerified && <CheckCircle className="w-3 h-3 text-zinc-400 shrink-0" />}
              </Link>
            )}
            <p className="text-[var(--text-muted)] text-xs mt-0.5">{formatViews(video.views)} views · {timeAgo(displayDate)}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="group relative">
      <div className="relative mb-3">
        {video.thumbnailUrl && (
          <div className="absolute -inset-1 -z-10 rounded-xl blur-3xl opacity-10 overflow-hidden" aria-hidden>
            <img src={video.thumbnailUrl} alt="" className="w-full h-full object-cover scale-110" />
          </div>
        )}
        <div className="relative aspect-video rounded-xl overflow-hidden bg-[var(--bg-elevated)]">
          <Link href={`/watch/${video.id}`} className="block w-full h-full">
            {video.thumbnailUrl ? (
              <img src={video.thumbnailUrl} alt={video.title} className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500" />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-[var(--bg-elevated)]"><Play className="w-8 h-8 text-[var(--text-muted)]" /></div>
            )}
            {video.duration && (
              <span className="absolute bottom-1.5 right-1.5 bg-black/80 text-white text-[10px] font-medium px-1.5 py-0.5 rounded-md leading-none">
                {formatDuration(video.duration)}
              </span>
            )}
          </Link>
        </div>
      </div>
      <div className="flex gap-3">
        {showChannel && (
          <Link href={`/channel/${video.author.username}`} className="shrink-0 mt-0.5"><Avatar user={video.author} size="sm" /></Link>
        )}
        <div className="flex-1 min-w-0">
          <Link href={`/watch/${video.id}`}>
            <h3 className="font-semibold text-[var(--text-primary)] text-sm leading-snug line-clamp-2 hover:text-[var(--text-secondary)] transition-colors">{video.title}</h3>
          </Link>
          {showChannel && (
            <Link href={`/channel/${video.author.username}`} className="flex items-center gap-1 mt-1">
              <span className="text-[var(--text-muted)] text-xs hover:text-[var(--text-secondary)] transition-colors truncate">{video.author.displayName}</span>
              {video.author.isVerified && <CheckCircle className="w-3 h-3 text-zinc-400 shrink-0" />}
            </Link>
          )}
          <p className="text-[var(--text-muted)] text-xs mt-0.5">{formatViews(video.views)} views · {timeAgo(displayDate)}</p>
        </div>
      </div>
    </div>
  );
}

function Avatar({ user, size = "sm" }: { user: { avatar?: string | null; displayName: string }; size: "xs" | "sm" | "md" }) {
  const sizeClass = { xs: "w-6 h-6 text-[9px]", sm: "w-9 h-9 text-xs", md: "w-10 h-10 text-sm" }[size];
  return (
    <div className={cn("rounded-full bg-zinc-700 flex items-center justify-center text-zinc-200 font-semibold overflow-hidden shrink-0 ring-2 ring-zinc-600", sizeClass)}>
      {user.avatar ? <img src={user.avatar} alt={user.displayName} className="w-full h-full object-cover" /> : <span>{getInitials(user.displayName)}</span>}
    </div>
  );
}
