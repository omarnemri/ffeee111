"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { AppLayout } from "@/components/layout/AppLayout";
import { VideoCard } from "@/components/video/VideoCard";
import Link from "next/link";
import { Search, Users, Film, CheckCircle } from "lucide-react";
import { formatSubscribers, getInitials } from "@/lib/utils";

function SearchResults() {
  const searchParams = useSearchParams();
  const q = searchParams.get("q") || "";
  const [videos, setVideos] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState<"all" | "videos" | "channels">("all");

  useEffect(() => {
    if (!q) return;
    setLoading(true);
    fetch(`/api/search?q=${encodeURIComponent(q)}&type=all`)
      .then((r) => r.json())
      .then((data) => { setVideos(data.videos || []); setUsers(data.users || []); })
      .finally(() => setLoading(false));
  }, [q]);

  if (!q) {
    return (
      <div className="flex flex-col items-center justify-center py-16 sm:py-24">
        <Search className="w-10 h-10 sm:w-12 sm:h-12 text-zinc-700 mb-4" />
        <h2 className="text-sm font-semibold text-zinc-500 tracking-tight">Search for videos or creators</h2>
      </div>
    );
  }

  const tabs = [
    { key: "all",      label: "All" },
    { key: "videos",   label: `Videos (${videos.length})` },
    { key: "channels", label: `Channels (${users.length})` },
  ];

  return (
    <div>
      <div className="mb-4 sm:mb-6">
        <h1 className="text-sm sm:text-base font-semibold text-zinc-100 tracking-tight mb-0.5">
          Results for &quot;<span className="text-zinc-300">{q}</span>&quot;
        </h1>
        <p className="text-zinc-600 text-xs">{videos.length + users.length} results found</p>
      </div>

      <div className="flex gap-0 border-b border-zinc-800/60 mb-5 sm:mb-8 -mx-3 px-3 sm:mx-0 sm:px-0 overflow-x-auto scrollbar-hide">
        {tabs.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setTab(key as any)}
            className={`px-3 sm:px-4 py-2 text-[11px] font-medium tracking-wide border-b-2 transition-all -mb-px shrink-0 ${
              tab === key
                ? "text-zinc-100 border-[var(--primary)]"
                : "text-zinc-600 border-transparent hover:text-zinc-400 hover:border-zinc-700"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6 lg:gap-8">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i}>
              <div className="aspect-video rounded-lg skeleton mb-3 border border-zinc-800/40" />
              <div className="flex gap-2">
                <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-md skeleton shrink-0" />
                <div className="flex-1 space-y-2 pt-0.5">
                  <div className="h-3.5 skeleton rounded w-full" />
                  <div className="h-3 skeleton rounded w-2/3" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-8 sm:space-y-10">
          {(tab === "all" || tab === "channels") && users.length > 0 && (
            <div>
              <p className="text-[9px] font-semibold text-zinc-700 uppercase tracking-[0.14em] mb-3 sm:mb-4 flex items-center gap-2">
                <Users className="w-3 h-3" /> Channels
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                {users.map((u) => (
                  <Link
                    key={u.id}
                    href={`/channel/${u.username}`}
                    className="flex items-center gap-3 p-3 sm:p-4 bg-zinc-900 border border-zinc-800/60 rounded-lg hover:border-zinc-700 transition-all group"
                  >
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-md bg-zinc-700 flex items-center justify-center text-zinc-200 font-bold text-sm overflow-hidden shrink-0">
                      {u.avatar ? <img src={u.avatar} alt="" className="w-full h-full object-cover" /> : getInitials(u.displayName)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1">
                        <p className="font-semibold text-zinc-200 text-sm group-hover:text-zinc-100 transition-colors truncate">{u.displayName}</p>
                        {u.isVerified && <CheckCircle className="w-3.5 h-3.5 text-zinc-400 shrink-0" />}
                      </div>
                      <p className="text-xs text-zinc-600">@{u.username}</p>
                      <p className="text-[10px] sm:text-[11px] text-zinc-600 mt-0.5">{formatSubscribers(u._count.subscribers)} subs · {u._count.videos} videos</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {(tab === "all" || tab === "videos") && videos.length > 0 && (
            <div>
              <p className="text-[9px] font-semibold text-zinc-700 uppercase tracking-[0.14em] mb-3 sm:mb-4 flex items-center gap-2">
                <Film className="w-3 h-3" /> Videos
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6 lg:gap-8">
                {videos.map((video) => <VideoCard key={video.id} video={video} />)}
              </div>
            </div>
          )}

          {videos.length === 0 && users.length === 0 && (
            <div className="text-center py-16 sm:py-20">
              <Search className="w-10 h-10 text-zinc-700 mx-auto mb-4" />
              <h3 className="text-sm font-semibold text-zinc-500 tracking-tight">No results found</h3>
              <p className="text-zinc-700 text-xs mt-1">Try different keywords or check your spelling</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <AppLayout>
      <Suspense fallback={
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-8">
          {Array.from({length:6}).map((_,i)=><div key={i} className="aspect-video skeleton rounded-lg" />)}
        </div>
      }>
        <SearchResults />
      </Suspense>
    </AppLayout>
  );
}
