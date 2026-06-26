"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { AppLayout } from "@/components/layout/AppLayout";
import { VideoCard } from "@/components/video/VideoCard";
import { useAuth } from "@/context/AuthContext";
import { formatSubscribers, getInitials, timeAgo } from "@/lib/utils";
import toast from "react-hot-toast";
import { Bell, CheckCircle, Film, Calendar } from "lucide-react";

export default function ChannelPage() {
  const { username } = useParams() as { username: string };
  const { user } = useAuth();
  const [channel, setChannel] = useState<any>(null);
  const [videos, setVideos] = useState<any[]>([]);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("videos");

  useEffect(() => {
    loadChannel();
    loadVideos();
  }, [username]);

  async function loadChannel() {
    try {
      const res = await fetch(`/api/users/${username}`);
      if (!res.ok) { setLoading(false); return; }
      const data = await res.json();
      setChannel(data.user);
      setIsSubscribed(data.isSubscribed || false);
    } finally {
      setLoading(false);
    }
  }

  async function loadVideos() {
    try {
      const res = await fetch(`/api/users/${username}/videos?limit=20`);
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
      _count: {
        ...c._count,
        subscribers: data.subscribed ? c._count.subscribers + 1 : c._count.subscribers - 1,
      },
    }));
    toast.success(data.subscribed ? "Subscribed!" : "Unsubscribed");
  }

  if (loading) {
    return (
      <AppLayout>
        <div className="max-w-6xl mx-auto">
          <div className="h-28 sm:h-40 skeleton rounded-lg mb-4" />
          <div className="flex gap-3 sm:gap-4 mb-8 px-3 sm:px-4">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-md skeleton" />
            <div className="flex-1 space-y-2 pt-2">
              <div className="h-5 skeleton rounded w-32 sm:w-40" />
              <div className="h-3.5 skeleton rounded w-24 sm:w-28" />
            </div>
          </div>
        </div>
      </AppLayout>
    );
  }

  if (!channel) {
    return (
      <AppLayout>
        <div className="text-center py-16 sm:py-24">
          <h2 className="text-base font-semibold text-zinc-400 tracking-tight">Channel not found</h2>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto">
        {/* Banner */}
        <div
          className="h-28 sm:h-36 md:h-48 rounded-lg mb-0 relative overflow-hidden border border-zinc-800/60"
          style={{
            background: channel.banner
              ? `url(${channel.banner}) center/cover no-repeat`
              : undefined,
            backgroundColor: channel.banner ? undefined : "#18181b",
          }}
        >
          {!channel.banner && (
            <div className="absolute inset-0 flex items-end">
              <div className="w-full h-px bg-zinc-800/80" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 to-transparent" />
        </div>

        <div className="relative -mt-6 sm:-mt-8 px-3 sm:px-4 pb-6">
          {/* Avatar + info + subscribe */}
          <div className="flex flex-col sm:flex-row items-start sm:items-end gap-3 sm:gap-4 mb-4 sm:mb-6">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-md border-2 border-zinc-950 bg-zinc-800 flex items-center justify-center text-white font-bold text-xl sm:text-2xl overflow-hidden shadow-lg shrink-0">
              {channel.avatar ? (
                <img src={channel.avatar} alt="" className="w-full h-full object-cover" />
              ) : (
                getInitials(channel.displayName)
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-base sm:text-lg font-semibold text-zinc-100 tracking-tight">{channel.displayName}</h1>
                {channel.isVerified && <CheckCircle className="w-4 h-4 text-zinc-100" />}
              </div>
              <p className="text-zinc-600 text-xs">@{channel.username}</p>
              <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-[11px] text-zinc-600 mt-1">
                <span><span className="text-zinc-300 font-semibold">{formatSubscribers(channel._count.subscribers)}</span> subscribers</span>
                <span className="text-zinc-800">·</span>
                <span><span className="text-zinc-300 font-semibold">{channel._count.videos}</span> videos</span>
                <span className="hidden sm:flex items-center gap-1 text-zinc-800">·</span>
                <span className="hidden sm:flex items-center gap-1"><Calendar className="w-3 h-3" /> Joined {timeAgo(channel.createdAt)}</span>
              </div>
            </div>
            {user?.username !== username && (
              <button
                onClick={handleSubscribe}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-semibold tracking-wide transition-colors shrink-0 ${
                  isSubscribed
                    ? "bg-zinc-800 text-zinc-400 hover:bg-zinc-700 border border-zinc-700"
                    : "bg-zinc-100 hover:bg-zinc-200 text-zinc-900"
                }`}
              >
                <Bell className="w-3.5 h-3.5" />
                {isSubscribed ? "Subscribed" : "Subscribe"}
              </button>
            )}
          </div>

          {channel.bio && (
            <p className="text-zinc-500 text-xs sm:text-sm mb-4 sm:mb-6 max-w-2xl leading-relaxed">{channel.bio}</p>
          )}

          {/* Tabs */}
          <div className="flex gap-0 border-b border-zinc-800/60 mb-5 sm:mb-8">
            {[{ key: "videos", label: "Videos", icon: Film }].map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setTab(key)}
                className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2.5 text-xs font-medium tracking-wide border-b-2 transition-colors ${
                  tab === key
                    ? "border-zinc-100 text-zinc-100"
                    : "border-transparent text-zinc-600 hover:text-zinc-300"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            ))}
          </div>

          {/* Videos grid */}
          {videos.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 sm:py-20 text-center">
              <div className="w-12 h-12 rounded-lg bg-zinc-900 border border-zinc-800/60 flex items-center justify-center mb-4">
                <Film className="w-5 h-5 text-zinc-700" />
              </div>
              <h3 className="text-sm font-semibold text-zinc-500 tracking-tight">No videos yet</h3>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6 lg:gap-8">
              {videos.map((video) => (
                <VideoCard key={video.id} video={video} showChannel={false} />
              ))}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
