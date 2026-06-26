"use client";

import { useState, useEffect } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { formatViews, timeAgo } from "@/lib/utils";
import { BarChart3, Eye, Heart, MessageCircle, Users, Upload, Film, ArrowUpRight, CheckCircle, Clock, XCircle, Play } from "lucide-react";

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    fetch("/api/dashboard/stats").then((r) => r.json()).then((data) => { setStats(data); setLoading(false); });
  }, [user]);

  if (!user) {
    return <AppLayout><div className="text-center py-24"><h2 className="text-lg font-semibold text-zinc-100 tracking-tight">Sign in to access your dashboard</h2></div></AppLayout>;
  }

  const statCards = stats ? [
    { label: "Total Views",    value: formatViews(stats.totalViews),       icon: Eye,           change: "+12%" },
    { label: "Total Likes",    value: formatViews(stats.totalLikes),       icon: Heart,         change: "+8%"  },
    { label: "Comments",       value: formatViews(stats.totalComments),    icon: MessageCircle, change: "+5%"  },
    { label: "Subscribers",    value: formatViews(stats.totalSubscribers), icon: Users,         change: "+23%" },
    { label: "Videos",         value: stats.totalVideos,                   icon: Film,          change: null   },
  ] : [];

  const statusIcon = (status: string) => {
    if (status === "PUBLISHED") return <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />;
    if (status === "REJECTED")  return <XCircle className="w-3.5 h-3.5 text-red-500" />;
    return <Clock className="w-3.5 h-3.5 text-yellow-500" />;
  };

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6 sm:mb-8 gap-3">
          <div className="min-w-0">
            <h1 className="text-base sm:text-lg font-semibold text-zinc-100 tracking-tight">Creator Dashboard</h1>
            <p className="text-xs sm:text-sm text-zinc-500 mt-0.5 truncate">Welcome back, {user.displayName}</p>
          </div>
          <Link href="/upload" className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded-md text-xs sm:text-sm font-semibold tracking-wide transition-colors bg-[var(--primary)] text-[var(--primary-fg)] hover:bg-[var(--primary-hover)] shrink-0">
            <Upload className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Upload Video</span>
            <span className="sm:hidden">Upload</span>
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 mb-6 sm:mb-8">
            {Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-20 sm:h-24 rounded-lg skeleton" />)}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 mb-6 sm:mb-8">
            {statCards.map(({ label, value, icon: Icon, change }) => (
              <div key={label} className="bg-zinc-900 rounded-lg border border-zinc-800/60 p-3 sm:p-4">
                <div className="flex items-center justify-between mb-2 sm:mb-3">
                  <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-md bg-zinc-800 flex items-center justify-center">
                    <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-zinc-400" />
                  </div>
                  {change && (
                    <span className="text-[10px] sm:text-[11px] text-emerald-500 font-medium flex items-center gap-0.5">
                      <ArrowUpRight className="w-3 h-3" />{change}
                    </span>
                  )}
                </div>
                <p className="text-lg sm:text-xl font-bold text-zinc-100 tracking-tight">{value}</p>
                <p className="text-[10px] sm:text-[11px] text-zinc-500 mt-0.5 tracking-wide">{label}</p>
              </div>
            ))}
          </div>
        )}

        <div className="bg-zinc-900 rounded-lg border border-zinc-800/60 overflow-hidden">
          <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 sm:py-4 border-b border-zinc-800/60">
            <h2 className="text-sm font-semibold text-zinc-100 flex items-center gap-2 tracking-tight">
              <Film className="w-4 h-4 text-zinc-500" /> Recent Videos
            </h2>
            <Link href={`/channel/${user.username}`} className="text-xs text-zinc-500 hover:text-zinc-300 font-medium flex items-center gap-1 transition-colors">
              View all <ArrowUpRight className="w-3 h-3" />
            </Link>
          </div>

          {loading ? (
            <div className="p-4 sm:p-5 space-y-3 sm:space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex gap-3 sm:gap-4">
                  <div className="w-20 h-12 sm:w-24 sm:h-14 skeleton rounded-md shrink-0" />
                  <div className="flex-1 space-y-2 pt-1">
                    <div className="h-3.5 skeleton rounded w-3/4" />
                    <div className="h-3 skeleton rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : stats?.recentVideos?.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 sm:py-16">
              <Film className="w-8 h-8 sm:w-10 sm:h-10 text-zinc-700 mb-3" />
              <p className="text-zinc-500 text-sm font-medium">No videos yet</p>
              <Link href="/upload" className="mt-3 text-zinc-400 hover:text-zinc-300 text-xs transition-colors">Upload your first video</Link>
            </div>
          ) : (
            <div className="divide-y divide-zinc-800/50">
              {stats?.recentVideos?.map((video: any) => (
                <div key={video.id} className="flex items-center gap-3 sm:gap-4 px-4 sm:px-5 py-3 hover:bg-zinc-800/30 transition-colors">
                  <Link href={`/watch/${video.id}`} className="shrink-0">
                    <div className="w-16 h-9 sm:w-20 sm:h-12 rounded-md bg-zinc-800 overflow-hidden relative">
                      {video.thumbnailUrl ? (
                        <img src={video.thumbnailUrl} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center"><Play className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-zinc-600" /></div>
                      )}
                    </div>
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link href={`/watch/${video.id}`} className="font-medium text-zinc-200 hover:text-zinc-100 line-clamp-1 text-xs sm:text-sm tracking-tight transition-colors">
                      {video.title}
                    </Link>
                    <div className="flex items-center gap-2 sm:gap-3 text-[10px] sm:text-[11px] text-zinc-600 mt-1">
                      <span className="flex items-center gap-1"><Eye className="w-3 h-3" /> {formatViews(video.views)}</span>
                      <span className="flex items-center gap-1"><Heart className="w-3 h-3" /> {video._count.likes}</span>
                      <span className="hidden sm:flex items-center gap-1"><MessageCircle className="w-3 h-3" /> {video._count.comments}</span>
                      <span className="hidden sm:inline">{timeAgo(video.createdAt)}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                    {statusIcon(video.status)}
                    <span className={`text-[10px] sm:text-[11px] font-medium tracking-wide hidden sm:inline ${
                      video.status === "PUBLISHED" ? "text-emerald-500" : video.status === "REJECTED" ? "text-red-500" : "text-yellow-500"
                    }`}>{video.status.charAt(0) + video.status.slice(1).toLowerCase()}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
