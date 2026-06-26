"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { AppLayout } from "@/components/layout/AppLayout";
import { VideoCard } from "@/components/video/VideoCard";
import { VIDEO_CATEGORIES } from "@/lib/utils";
import { Play } from "lucide-react";

function ExploreContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") || "All";
  const [videos, setVideos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState(initialCategory);
  const [sort, setSort] = useState("recent");

  useEffect(() => { loadVideos(); }, [category, sort]);

  async function loadVideos() {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: "24", sort });
      if (category !== "All") params.set("category", category);
      const res = await fetch(`/api/videos?${params}`);
      const data = await res.json();
      setVideos(data.videos || []);
    } finally { setLoading(false); }
  }

  return (
    <div>
      <div className="mb-5 sm:mb-8">
        <div className="flex items-center justify-between mb-4 sm:mb-6 gap-3">
          <div>
            <h1 className="text-base font-semibold text-zinc-100 tracking-tight">Explore</h1>
            <p className="text-xs text-zinc-600 mt-0.5 hidden sm:block">Discover content across all categories</p>
          </div>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="px-2.5 sm:px-3 py-1.5 rounded-md bg-zinc-900/60 border border-zinc-800/80 text-zinc-400 text-xs font-medium focus:outline-none focus:border-zinc-600 cursor-pointer shrink-0"
          >
            <option value="recent">Latest</option>
            <option value="popular">Popular</option>
          </select>
        </div>
        <div className="flex gap-0 overflow-x-auto pb-px scrollbar-hide border-b border-zinc-800/60 -mx-3 px-3 sm:mx-0 sm:px-0">
          {["All", ...VIDEO_CATEGORIES].map((cat) => (
            <button key={cat} onClick={() => setCategory(cat)}
              className={`shrink-0 px-3 sm:px-4 py-2 text-[11px] font-medium tracking-wide transition-all border-b-2 -mb-px ${
                category === cat ? "text-zinc-100 border-[var(--primary)]" : "text-zinc-600 border-transparent hover:text-zinc-400 hover:border-zinc-700"
              }`}>
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6 lg:gap-8">
          {Array.from({ length: 9 }).map((_, i) => (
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
      ) : videos.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 sm:py-32 text-center">
          <div className="w-12 h-12 rounded-lg bg-zinc-900 border border-zinc-800/60 flex items-center justify-center mb-4">
            <Play className="w-5 h-5 text-zinc-700 fill-zinc-700" />
          </div>
          <h3 className="text-sm font-semibold text-zinc-500 mb-1 tracking-tight">No videos in this category</h3>
          <p className="text-zinc-700 text-xs mt-1">Try a different filter or check back later</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6 lg:gap-8">
          {videos.map((video) => <VideoCard key={video.id} video={video} />)}
        </div>
      )}
    </div>
  );
}

export default function ExplorePage() {
  return (
    <AppLayout>
      <Suspense fallback={
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-8">
          {Array.from({length:9}).map((_,i)=><div key={i}><div className="aspect-video rounded-lg skeleton mb-3" /><div className="h-4 skeleton rounded w-3/4" /></div>)}
        </div>
      }>
        <ExploreContent />
      </Suspense>
    </AppLayout>
  );
}
