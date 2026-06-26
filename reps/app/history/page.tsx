"use client";

import { useState, useEffect } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAuth } from "@/context/AuthContext";
import { VideoCard } from "@/components/video/VideoCard";
import { History, Clock } from "lucide-react";

export default function HistoryPage() {
  const { user } = useAuth();
  const [videos, setVideos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    fetch("/api/history")
      .then((r) => r.json())
      .then((data) => { setVideos(data.videos || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, [user]);

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-3 mb-5 sm:mb-6">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center">
            <History className="w-4 h-4 sm:w-5 sm:h-5 text-zinc-500" />
          </div>
          <h1 className="text-base sm:text-xl font-bold text-zinc-100">Watch History</h1>
        </div>

        {!user ? (
          <div className="text-center py-16 sm:py-20">
            <Clock className="w-10 h-10 sm:w-12 sm:h-12 text-zinc-700 mx-auto mb-4" />
            <h3 className="text-sm sm:text-base font-semibold text-zinc-500">Sign in to see your history</h3>
          </div>
        ) : loading ? (
          <div className="space-y-3 sm:space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex gap-3 sm:gap-4">
                <div className="w-36 h-20 sm:w-48 sm:h-28 skeleton rounded-xl shrink-0" />
                <div className="flex-1 space-y-2 pt-2">
                  <div className="h-4 skeleton rounded w-3/4" />
                  <div className="h-3 skeleton rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : videos.length === 0 ? (
          <div className="text-center py-16 sm:py-20">
            <History className="w-10 h-10 sm:w-12 sm:h-12 text-zinc-700 mx-auto mb-4" />
            <h3 className="text-sm sm:text-base font-semibold text-zinc-500">No watch history yet</h3>
            <p className="text-zinc-600 text-xs sm:text-sm mt-1">Videos you watch will appear here</p>
          </div>
        ) : (
          <div className="space-y-2">
            {videos.map((video: any) => (
              <VideoCard key={video.id} video={video} layout="list" />
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
