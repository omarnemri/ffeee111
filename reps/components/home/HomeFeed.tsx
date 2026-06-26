"use client";

import { useState, useEffect } from "react";
import { VideoCard } from "@/components/video/VideoCard";
import { VIDEO_CATEGORIES } from "@/lib/utils";
import { Play } from "lucide-react";

const ALL_CATEGORIES = ["All", ...VIDEO_CATEGORIES];

export function HomeFeed() {
  const [videos, setVideos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("All");
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    setPage(1);
    setVideos([]);
    loadVideos(1, category);
  }, [category]);

  async function loadVideos(p: number, cat: string) {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: p.toString(), limit: "24" });
      if (cat !== "All") params.set("category", cat);
      const res = await fetch(`/api/videos?${params}`);
      const data = await res.json();
      const newVideos = data.videos || [];
      if (p === 1) setVideos(newVideos);
      else setVideos((prev) => [...prev, ...newVideos]);
      setHasMore(p < (data.pagination?.pages || 1));
    } finally {
      setLoading(false);
    }
  }

  function loadMore() {
    const next = page + 1;
    setPage(next);
    loadVideos(next, category);
  }

  const featuredVideo = videos[0];
  const gridVideos = videos.slice(1);

  return (
    <div>
      {/* YouTube-style pill filter chips */}
      <div className="flex gap-2 overflow-x-auto pb-3 mb-5 scrollbar-hide -mx-3 px-3 sm:mx-0 sm:px-0">
        {ALL_CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`shrink-0 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all whitespace-nowrap ${
              category === cat
                ? "bg-[var(--text-primary)] text-[var(--bg-base)]"
                : "bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--hover-bg)]"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading && videos.length === 0 ? (
        <div>
          <div className="aspect-video rounded-xl skeleton mb-5 sm:mb-8 max-h-96" />
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
            {Array.from({ length: 8 }).map((_, i) => <VideoSkeleton key={i} />)}
          </div>
        </div>
      ) : videos.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-36 text-center">
          <div className="w-14 h-14 rounded-full bg-[var(--bg-surface)] flex items-center justify-center mb-4">
            <Play className="w-6 h-6 text-[var(--text-muted)]" />
          </div>
          <h3 className="text-sm font-semibold text-[var(--text-secondary)] mb-1">No videos yet</h3>
          <p className="text-[var(--text-muted)] text-sm max-w-xs">Be the first to upload a video in this category</p>
        </div>
      ) : (
        <>
          {featuredVideo && (
            <div className="mb-5 sm:mb-8">
              <div className="grid grid-cols-1 lg:grid-cols-5 gap-3 sm:gap-4">
                <div className="lg:col-span-3"><VideoCard video={featuredVideo} layout="featured" /></div>
                {gridVideos.slice(0, 2).length > 0 && (
                  <div className="hidden lg:block lg:col-span-2 space-y-4">
                    {gridVideos.slice(0, 2).map((v) => <VideoCard key={v.id} video={v} />)}
                  </div>
                )}
              </div>
            </div>
          )}
          {gridVideos.slice(2).length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
              {gridVideos.slice(2).map((video) => <VideoCard key={video.id} video={video} />)}
            </div>
          )}
          {hasMore && (
            <div className="flex justify-center mt-10">
              <button onClick={loadMore} disabled={loading} className="px-6 py-2 rounded-full bg-[var(--bg-surface)] hover:bg-[var(--hover-bg)] border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] text-sm font-medium transition-colors disabled:opacity-40">
                {loading ? "Loading..." : "Load more"}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function VideoSkeleton() {
  return (
    <div>
      <div className="aspect-video rounded-xl skeleton mb-3" />
      <div className="flex gap-3">
        <div className="w-9 h-9 rounded-full skeleton shrink-0" />
        <div className="flex-1 space-y-2 pt-0.5">
          <div className="h-4 skeleton rounded-lg w-full" />
          <div className="h-4 skeleton rounded-lg w-4/5" />
          <div className="h-3 skeleton rounded-lg w-2/3 mt-1" />
        </div>
      </div>
    </div>
  );
}
