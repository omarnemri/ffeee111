"use client";

import { useState, useEffect } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { VideoCard } from "@/components/video/VideoCard";
import { VIDEO_CATEGORIES } from "@/lib/utils";
import { TrendingUp } from "lucide-react";

export default function TrendingPage() {
  const [videos, setVideos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("All");

  useEffect(() => { loadTrending(); }, [category]);

  async function loadTrending() {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: "30" });
      if (category !== "All") params.set("category", category);
      const res = await fetch(`/api/trending?${params}`);
      const data = await res.json();
      setVideos(data.videos || []);
    } finally { setLoading(false); }
  }

  return (
    <AppLayout>
      <div>
        <div className="mb-8">
          <div className="flex items-baseline gap-3 mb-6">
            <h1 className="text-base font-semibold text-zinc-100 tracking-tight">Trending</h1>
            <span className="text-zinc-700 text-xs tracking-wide">What everyone is watching right now</span>
          </div>
          <div className="flex gap-0 overflow-x-auto pb-px scrollbar-hide border-b border-zinc-800/60">
            {["All", ...VIDEO_CATEGORIES].map((cat) => (
              <button key={cat} onClick={() => setCategory(cat)}
                className={`shrink-0 px-4 py-2 text-[11px] font-medium tracking-wide transition-all border-b-2 -mb-px ${
                  category === cat ? "text-zinc-100 border-[var(--primary)]" : "text-zinc-600 border-transparent hover:text-zinc-400 hover:border-zinc-700"
                }`}>
                {cat}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {Array.from({ length: 9 }).map((_, i) => (
              <div key={i}>
                <div className="aspect-video rounded-lg skeleton mb-3 border border-zinc-800/40" />
                <div className="flex gap-2.5"><div className="w-7 h-7 rounded-md skeleton shrink-0" /><div className="flex-1 space-y-2 pt-0.5"><div className="h-3.5 skeleton rounded w-full" /><div className="h-3 skeleton rounded w-2/3" /></div></div>
              </div>
            ))}
          </div>
        ) : videos.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-32 text-center">
            <div className="w-12 h-12 rounded-lg bg-zinc-900 border border-zinc-800/60 flex items-center justify-center mb-4">
              <TrendingUp className="w-5 h-5 text-zinc-700" />
            </div>
            <h3 className="text-sm font-semibold text-zinc-500 mb-1 tracking-tight">No trending videos yet</h3>
            <p className="text-zinc-700 text-xs">Check back after some content has been uploaded</p>
          </div>
        ) : (
          <div>
            {videos.slice(0, 3).length > 0 && (
              <div className="mb-10">
                <p className="text-[9px] font-semibold text-zinc-700 uppercase tracking-[0.14em] mb-5">Top This Week</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {videos.slice(0, 3).map((video, i) => (
                    <div key={video.id} className="relative">
                      <span className="absolute -top-2.5 -left-2.5 z-10 w-6 h-6 bg-zinc-950 border border-zinc-800 text-zinc-500 rounded-sm flex items-center justify-center text-[10px] font-bold tracking-tighter">
                        {i + 1}
                      </span>
                      <VideoCard video={video} />
                    </div>
                  ))}
                </div>
              </div>
            )}
            {videos.slice(3).length > 0 && (
              <div>
                <p className="text-[9px] font-semibold text-zinc-700 uppercase tracking-[0.14em] mb-5">More Trending</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                  {videos.slice(3).map((video) => <VideoCard key={video.id} video={video} />)}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
