"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { AppLayout } from "@/components/layout/AppLayout";
import { VideoCard } from "@/components/video/VideoCard";
import { CategoryTabs } from "@/components/ui/CategoryTabs";
import { EmptyState } from "@/components/ui/EmptyState";
import { useAuth } from "@/context/AuthContext";
import { formatSubscribers, getInitials, timeAgo, formatViews } from "@/lib/utils";
import toast from "react-hot-toast";
import { Bell, CheckCircle, Film, Calendar, Users, Eye } from "lucide-react";

function ChannelSkeleton() {
  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto animate-pulse">
        <div className="h-28 sm:h-44 skeleton rounded-xl mb-0" />
        <div className="px-3 sm:px-4 -mt-6 sm:-mt-8 mb-6 sm:mb-8">
          <div className="flex gap-3 sm:gap-4 items-end">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl skeleton border-4 border-[var(--bg-base)] shrink-0" />
            <div className="flex-1 space-y-2 pb-1">
              <div className="h-5 skeleton rounded w-36" />
              <div className="h-3.5 skeleton rounded w-24" />
            </div>
          </div>
        </div>
        <div className="h-px bg-[var(--border)] mx-3 sm:mx-4 mb-6" />
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6 lg:gap-8 px-3 sm:px-4">
          {Array.from({length: 6}).map((_, i) => (
            <div key={i}>
              <div className="aspect-video rounded-xl skeleton mb-3" />
              <div className="h-4 skeleton rounded w-5/6 mb-2" />
              <div className="h-3 skeleton rounded w-3/5" />
            </div>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}

export default function ChannelPage() {
  const { username } = useParams() as { username: string };
  const { user } = useAuth();
  const [channel, setChannel] = useState<any>(null);
  const [videos, setVideos] = useState<any[]>([]);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("Videos");

  useEffect(() => { loadChannel(); loadVideos(); }, [username]);

  async function loadChannel() {
    try {
      const res = await fetch(`/api/users/${username}`);
      if (!res.ok) { setLoading(false); return; }
      const data = await res.json();
      setChannel(data.user);
      setIsSubscribed(data.isSubscribed || false);
    } finally { setLoading(false); }
  }

  async function loadVideos() {
    try {
      const res = await fetch(`/api/users/${username}/videos?limit=24`);
      const data = await res.json();
      setVideos(data.videos || []);
    } catch {}
  }

  async function handleSubscribe() {
    if (!user) { toast.error("Sign in to subscribe"); return; }
    const res = await fetch(`/api/users/${username}/subscribe`, { method: "POST" });
    const data = await res.json();
    setIsSubscribed(data.subscribed);
    setChannel((c: any) => ({
      ...c,
      _count: { ...c._count, subscribers: data.subscribed ? c._count.subscribers + 1 : c._count.subscribers - 1 },
    }));
    toast.success(data.subscribed ? "Subscribed!" : "Unsubscribed");
  }

  if (loading) return <ChannelSkeleton />;

  if (!channel) {
    return (
      <AppLayout>
        <EmptyState icon={Users} title="Channel not found" description="This channel may have been removed or doesn't exist" action={{ label: "Go Home", href: "/" }} />
      </AppLayout>
    );
  }

  const totalViews = videos.reduce((sum, v) => sum + (v.views || 0), 0);
  const TABS = ["Videos", "About"];

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto">
        {/* Banner */}
        <div
          className="h-28 sm:h-44 rounded-xl overflow-hidden border border-[var(--border)] relative"
          style={{
            background: channel.banner ? `url(${channel.banner}) center/cover no-repeat` : undefined,
            backgroundColor: channel.banner ? undefined : "var(--bg-surface)",
          }}
        >
          {!channel.banner && (
            <div className="absolute inset-0"
              style={{ background: "linear-gradient(135deg, var(--bg-elevated) 0%, var(--bg-surface) 100%)" }}
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-base)]/70 via-transparent to-transparent" />
        </div>

        {/* Avatar + info row */}
        <div className="relative -mt-6 sm:-mt-8 px-3 sm:px-4 pb-4 sm:pb-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-end gap-3 sm:gap-5">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl border-2 border-[var(--bg-base)] bg-[var(--bg-elevated)] flex items-center justify-center text-[var(--text-primary)] font-bold text-xl sm:text-2xl overflow-hidden shadow-lg shrink-0 ring-1 ring-[var(--border)]">
              {channel.avatar ? (
                <img src={channel.avatar} alt="" className="w-full h-full object-cover" />
              ) : (
                getInitials(channel.displayName)
              )}
            </div>

            <div className="flex-1 min-w-0 sm:pb-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-base sm:text-xl font-bold text-[var(--text-primary)] tracking-tight">{channel.displayName}</h1>
                {channel.isVerified && <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 text-[var(--text-secondary)] shrink-0" />}
              </div>
              <p className="text-[var(--text-muted)] text-xs mt-0.5">@{channel.username}</p>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[var(--text-muted)] mt-2">
                <span className="flex items-center gap-1">
                  <Users className="w-3 h-3" />
                  <span className="text-[var(--text-secondary)] font-semibold">{formatSubscribers(channel._count.subscribers)}</span> subscribers
                </span>
                <span>·</span>
                <span className="flex items-center gap-1">
                  <Film className="w-3 h-3" />
                  <span className="text-[var(--text-secondary)] font-semibold">{channel._count.videos}</span> videos
                </span>
                {totalViews > 0 && (
                  <>
                    <span>·</span>
                    <span className="flex items-center gap-1">
                      <Eye className="w-3 h-3" />
                      <span className="text-[var(--text-secondary)] font-semibold">{formatViews(totalViews)}</span> views
                    </span>
                  </>
                )}
                <span className="hidden sm:flex items-center gap-1">
                  <span>·</span>
                  <Calendar className="w-3 h-3" /> Joined {timeAgo(channel.createdAt)}
                </span>
              </div>
            </div>

            {user?.username !== username && (
              <button
                onClick={handleSubscribe}
                className={`flex items-center gap-1.5 px-4 sm:px-5 py-2 rounded-full text-xs font-semibold tracking-wide transition-all hover:scale-[1.02] active:scale-[0.98] shrink-0 ${
                  isSubscribed
                    ? "bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--hover-bg)] border border-[var(--border)]"
                    : "bg-[var(--primary)] text-[var(--primary-fg)] hover:bg-[var(--primary-hover)]"
                }`}
              >
                <Bell className="w-3.5 h-3.5" />
                {isSubscribed ? "Subscribed" : "Subscribe"}
              </button>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="px-3 sm:px-4 mb-5 sm:mb-8">
          <CategoryTabs categories={TABS} selected={tab} onSelect={setTab} variant="underline" />
        </div>

        {/* Content */}
        <AnimatePresence mode="wait">
          {tab === "Videos" && (
            <motion.div key="videos" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="px-3 sm:px-4 pb-8">
              {videos.length === 0 ? (
                <EmptyState icon={Film} title="No videos yet" description="This channel hasn't uploaded any videos yet" compact />
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6 lg:gap-8">
                  {videos.map((video, i) => (
                    <VideoCard key={video.id} video={video} showChannel={false} index={i} />
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {tab === "About" && (
            <motion.div key="about" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="px-3 sm:px-4 pb-8 max-w-2xl">
              <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-xl p-4 sm:p-6 space-y-5">
                {channel.bio ? (
                  <div>
                    <p className="text-[9px] font-semibold text-[var(--text-muted)] uppercase tracking-[0.14em] mb-2">Description</p>
                    <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{channel.bio}</p>
                  </div>
                ) : (
                  <p className="text-sm text-[var(--text-muted)]">No description provided.</p>
                )}
                <div className="pt-4 border-t border-[var(--border)] space-y-2.5 text-xs text-[var(--text-muted)]">
                  <div className="flex items-center gap-2"><Users className="w-3.5 h-3.5" /><span className="text-[var(--text-secondary)] font-semibold">{formatSubscribers(channel._count.subscribers)}</span> subscribers</div>
                  <div className="flex items-center gap-2"><Film className="w-3.5 h-3.5" /><span className="text-[var(--text-secondary)] font-semibold">{channel._count.videos}</span> videos</div>
                  <div className="flex items-center gap-2"><Calendar className="w-3.5 h-3.5" />Joined <span className="text-[var(--text-secondary)] font-semibold">{new Date(channel.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long" })}</span></div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AppLayout>
  );
}
