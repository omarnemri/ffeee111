"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { VideoPlayer } from "@/components/video/VideoPlayer";
import { CommentSection } from "@/components/video/CommentSection";
import { VideoCard } from "@/components/video/VideoCard";
import { formatViews, timeAgo, getInitials, formatSubscribers } from "@/lib/utils";
import toast from "react-hot-toast";
import { ThumbsUp, ThumbsDown, Share2, Bell, CheckCircle, Eye, Calendar, Tag, Flag } from "lucide-react";

export function WatchPage({ videoId }: { videoId: string }) {
  const { user } = useAuth();
  const [video, setVideo] = useState<any>(null);
  const [userLike, setUserLike] = useState<string | null>(null);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [likes, setLikes] = useState(0);
  const [dislikes, setDislikes] = useState(0);
  const [loading, setLoading] = useState(true);
  const [relatedVideos, setRelatedVideos] = useState<any[]>([]);
  const [showFullDesc, setShowFullDesc] = useState(false);

  useEffect(() => { loadVideo(); loadRelated(); }, [videoId]);

  async function loadVideo() {
    try {
      setLoading(true);
      const res = await fetch(`/api/videos/${videoId}`);
      if (!res.ok) { setLoading(false); return; }
      const data = await res.json();
      setVideo(data.video);
      setUserLike(data.userLike?.type || null);
      setIsSubscribed(data.isSubscribed || false);
      setLikes(data.video._count.likes || 0);
    } finally { setLoading(false); }
  }

  async function loadRelated() {
    try {
      const res = await fetch("/api/videos?limit=10");
      const data = await res.json();
      setRelatedVideos(data.videos || []);
    } catch {}
  }

  async function handleLike(type: "LIKE" | "DISLIKE") {
    if (!user) { toast.error("Sign in to like videos"); return; }
    const res = await fetch(`/api/videos/${videoId}/like`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type }) });
    const data = await res.json();
    if (data.action === "removed") { setUserLike(null); if (type === "LIKE") setLikes((l) => Math.max(0, l - 1)); else setDislikes((d) => Math.max(0, d - 1)); }
    else if (data.action === "added") { setUserLike(type); if (type === "LIKE") setLikes((l) => l + 1); else setDislikes((d) => d + 1); }
    else if (data.action === "changed") { setUserLike(type); if (type === "LIKE") { setLikes((l) => l + 1); setDislikes((d) => Math.max(0, d - 1)); } else { setDislikes((d) => d + 1); setLikes((l) => Math.max(0, l - 1)); } }
  }

  async function handleSubscribe() {
    if (!user) { toast.error("Sign in to subscribe"); return; }
    const res = await fetch(`/api/users/${video.author.username}/subscribe`, { method: "POST" });
    const data = await res.json();
    setIsSubscribed(data.subscribed);
    toast.success(data.subscribed ? "Subscribed!" : "Unsubscribed");
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto">
        <div className="aspect-video rounded-xl skeleton mb-4" />
        <div className="h-6 skeleton rounded-lg w-3/4 mb-3" />
        <div className="h-4 skeleton rounded-lg w-1/2" />
      </div>
    );
  }

  if (!video) {
    return (
      <div className="max-w-7xl mx-auto text-center py-16 sm:py-24">
        <h2 className="text-lg font-semibold text-[var(--text-primary)] mb-2">Video not found</h2>
        <p className="text-[var(--text-muted)] text-sm mb-6">This video may have been removed or is unavailable.</p>
        <Link href="/" className="px-6 py-2.5 rounded-full text-sm font-semibold transition-colors bg-[var(--primary)] text-[var(--primary-fg)] hover:bg-[var(--primary-hover)]">
          Go Home
        </Link>
      </div>
    );
  }

  const displayDate = video.publishedAt || video.createdAt;

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex flex-col xl:flex-row gap-4 xl:gap-6">
        <div className="flex-1 min-w-0">

          {/* Video player */}
          {video.videoUrl ? (
            <VideoPlayer src={video.videoUrl} poster={video.thumbnailUrl} title={video.title} />
          ) : (
            <div className="aspect-video rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] flex items-center justify-center">
              <p className="text-[var(--text-muted)] text-sm">Video processing...</p>
            </div>
          )}

          {/* Title */}
          <h1 className="text-base sm:text-lg xl:text-xl font-bold text-[var(--text-primary)] leading-snug mt-3">
            {video.title}
          </h1>

          {/* Channel + Subscribe + Action buttons */}
          <div className="flex flex-col sm:flex-row sm:flex-wrap items-start sm:items-center justify-between gap-3 mt-3">
            {/* Channel info */}
            <Link href={`/channel/${video.author.username}`} className="flex items-center gap-3 group min-w-0">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-zinc-700 flex items-center justify-center text-zinc-200 font-semibold text-sm overflow-hidden shrink-0 ring-2 ring-zinc-600 group-hover:ring-zinc-400 transition-all">
                {video.author.avatar ? (
                  <img src={video.author.avatar} alt="" className="w-full h-full object-cover" />
                ) : (
                  getInitials(video.author.displayName)
                )}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-[var(--text-primary)] text-sm group-hover:text-[var(--text-secondary)] transition-colors truncate">{video.author.displayName}</span>
                  {video.author.isVerified && <CheckCircle className="w-3.5 h-3.5 text-zinc-400 shrink-0" />}
                </div>
                <p className="text-xs text-[var(--text-muted)]">{formatSubscribers(video.author._count.subscribers)} subscribers</p>
              </div>
            </Link>

            {/* Right side: subscribe + actions */}
            <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto">
              <button
                onClick={handleSubscribe}
                className={`flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                  isSubscribed
                    ? "bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--hover-bg)] border border-[var(--border)]"
                    : "bg-[var(--primary)] text-[var(--primary-fg)] hover:bg-[var(--primary-hover)]"
                }`}
              >
                {isSubscribed && <Bell className="w-3.5 h-3.5" />}
                {isSubscribed ? "Subscribed" : "Subscribe"}
              </button>

              {/* Like/Dislike pill */}
              <div className="flex items-center bg-[var(--bg-surface)] border border-[var(--border)] rounded-full overflow-hidden">
                <button
                  onClick={() => handleLike("LIKE")}
                  className={`flex items-center gap-1.5 pl-3 sm:pl-4 pr-2 sm:pr-3 py-2 text-sm font-semibold transition-colors hover:bg-[var(--hover-bg)] ${userLike === "LIKE" ? "text-[var(--text-primary)]" : "text-[var(--text-muted)]"}`}
                >
                  <ThumbsUp className={`w-4 h-4 ${userLike === "LIKE" ? "fill-current" : ""}`} />
                  {likes > 0 && <span className="text-xs">{formatViews(likes)}</span>}
                </button>
                <div className="w-px h-5 bg-[var(--border)]" />
                <button
                  onClick={() => handleLike("DISLIKE")}
                  className={`flex items-center gap-1.5 pl-2 sm:pl-3 pr-3 sm:pr-4 py-2 text-sm font-semibold transition-colors hover:bg-[var(--hover-bg)] ${userLike === "DISLIKE" ? "text-[var(--text-primary)]" : "text-[var(--text-muted)]"}`}
                >
                  <ThumbsDown className={`w-4 h-4 ${userLike === "DISLIKE" ? "fill-current" : ""}`} />
                </button>
              </div>

              {/* Share */}
              <button
                onClick={() => { navigator.clipboard?.writeText(window.location.href); toast.success("Link copied!"); }}
                className="flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-full bg-[var(--bg-surface)] border border-[var(--border)] hover:bg-[var(--hover-bg)] text-sm font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
              >
                <Share2 className="w-4 h-4" />
                <span className="hidden sm:inline">Share</span>
              </button>

              <button className="p-2 rounded-full hover:bg-[var(--hover-bg)] text-[var(--text-muted)] hover:text-[var(--text-secondary)] transition-colors">
                <Flag className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Meta row */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 mt-3 text-xs sm:text-sm text-[var(--text-muted)]">
            <span className="flex items-center gap-1.5"><Eye className="w-3.5 h-3.5" />{formatViews(video.views)} views</span>
            <span>·</span>
            <span>{timeAgo(displayDate)}</span>
            {video.category && (
              <>
                <span>·</span>
                <span className="flex items-center gap-1"><Tag className="w-3.5 h-3.5" />{video.category}</span>
              </>
            )}
          </div>

          {/* Description box */}
          {(video.description || (video.tags?.length > 0)) && (
            <div
              className="mt-3 rounded-xl bg-[var(--bg-surface)] hover:bg-[var(--hover-bg)] transition-colors cursor-pointer px-3 sm:px-4 py-3"
              onClick={() => setShowFullDesc(!showFullDesc)}
            >
              {video.description && (
                <div className={`overflow-hidden transition-all duration-300 ease-in-out ${showFullDesc ? "max-h-[800px]" : "max-h-[3rem] sm:max-h-[4.5rem]"}`}>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed whitespace-pre-wrap">
                    {video.description}
                  </p>
                </div>
              )}
              {video.tags?.length > 0 && showFullDesc && (
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {video.tags.map((tag: string) => (
                    <span key={tag} className="px-2.5 py-0.5 bg-[var(--bg-elevated)] text-[var(--text-muted)] text-xs rounded-full border border-[var(--border)]">
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
              {video.description?.length > 150 && (
                <button
                  onClick={(e) => { e.stopPropagation(); setShowFullDesc(!showFullDesc); }}
                  className="mt-2 text-sm font-semibold text-[var(--text-primary)] hover:text-[var(--text-secondary)] transition-colors"
                >
                  {showFullDesc ? "Show less" : "...more"}
                </button>
              )}
            </div>
          )}

          {video.allowComments !== false && <CommentSection videoId={videoId} />}
        </div>

        {/* Up next sidebar */}
        <div className="xl:w-96 shrink-0">
          <p className="text-sm font-semibold text-[var(--text-primary)] mb-3">Up next</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 gap-2">
            {relatedVideos.filter((v) => v.id !== videoId).slice(0, 8).map((v) => (
              <VideoCard key={v.id} video={v} layout="list" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
