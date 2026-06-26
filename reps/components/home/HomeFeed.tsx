"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { VideoCard } from "@/components/video/VideoCard";
import { CategoryTabs } from "@/components/ui/CategoryTabs";
import { EmptyState } from "@/components/ui/EmptyState";
import { VIDEO_CATEGORIES } from "@/lib/utils";
import { Play, Loader } from "lucide-react";

const ALL_CATEGORIES = ["All", ...VIDEO_CATEGORIES];

const GRID_VARIANTS = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05 } },
};

function VideoSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="aspect-video rounded-xl skeleton mb-3" />
      <div className="flex gap-2 sm:gap-3">
        <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full skeleton shrink-0" />
        <div className="flex-1 space-y-2 pt-0.5">
          <div className="h-3.5 skeleton rounded-lg w-full" />
          <div className="h-3.5 skeleton rounded-lg w-4/5" />
          <div className="h-3 skeleton rounded-lg w-2/3" />
        </div>
      </div>
    </div>
  );
}

export function HomeFeed() {
  const [videos, setVideos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("All");
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    setPage(1);
    setVideos([]);
    loadVideos(1, category, true);
  }, [category]);

  async function loadVideos(p: number, cat: string, reset = false) {
    if (reset) setLoading(true); else setLoadingMore(true);
    try {
      const params = new URLSearchParams({ page: p.toString(), limit: "24" });
      if (cat !== "All") params.set("category", cat);
      const res = await fetch(`/api/videos?${params}`);
      const data = await res.json();
      const newVideos = data.videos || [];
      if (reset) setVideos(newVideos);
      else setVideos((prev) => [...prev, ...newVideos]);
      setHasMore(p < (data.pagination?.pages || 1));
    } finally {
      setLoading(false);
      setLoadingMore(false);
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
      <CategoryTabs
        categories={ALL_CATEGORIES}
        selected={category}
        onSelect={setCategory}
        variant="pill"
        className="mb-5 sm:mb-6"
      />

      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div
            key="skeleton"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="aspect-video rounded-xl skeleton mb-5 sm:mb-8 max-h-80" />
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
              {Array.from({ length: 8 }).map((_, i) => <VideoSkeleton key={i} />)}
            </div>
          </motion.div>
        ) : videos.length === 0 ? (
          <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <EmptyState
              icon={Play}
              title="No videos yet"
              description="Be the first to upload a video in this category"
              action={{ label: "Upload a Video", href: "/upload" }}
            />
          </motion.div>
        ) : (
          <motion.div key="content" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
            {featuredVideo && (
              <div className="mb-5 sm:mb-8">
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-3 sm:gap-4">
                  <div className="lg:col-span-3">
                    <VideoCard video={featuredVideo} layout="featured" />
                  </div>
                  {gridVideos.slice(0, 2).length > 0 && (
                    <div className="hidden lg:block lg:col-span-2 space-y-4">
                      {gridVideos.slice(0, 2).map((v, i) => <VideoCard key={v.id} video={v} index={i} />)}
                    </div>
                  )}
                </div>
              </div>
            )}

            {gridVideos.slice(2).length > 0 && (
              <motion.div
                variants={GRID_VARIANTS}
                initial="hidden"
                animate="show"
                className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4"
              >
                {gridVideos.slice(2).map((video, i) => (
                  <VideoCard key={video.id} video={video} index={i} />
                ))}
              </motion.div>
            )}

            {hasMore && (
              <div className="flex justify-center mt-10">
                <button
                  onClick={loadMore}
                  disabled={loadingMore}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-[var(--bg-surface)] hover:bg-[var(--hover-bg)] border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] text-sm font-medium transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-40"
                >
                  {loadingMore ? (
                    <><Loader className="w-3.5 h-3.5 animate-spin" /> Loading...</>
                  ) : "Load more"}
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
