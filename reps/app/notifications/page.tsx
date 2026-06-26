"use client";

import { useState, useEffect } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { getInitials, timeAgo } from "@/lib/utils";
import { Bell, Film, Heart, MessageCircle, Users, CheckCheck, Shield } from "lucide-react";

const notifIcon: Record<string, React.ReactNode> = {
  NEW_VIDEO:       <Film className="w-3.5 h-3.5 text-zinc-400" />,
  NEW_COMMENT:     <MessageCircle className="w-3.5 h-3.5 text-zinc-400" />,
  NEW_LIKE:        <Heart className="w-3.5 h-3.5 text-zinc-400" />,
  NEW_SUBSCRIBER:  <Users className="w-3.5 h-3.5 text-zinc-400" />,
  VIDEO_APPROVED:  <CheckCheck className="w-3.5 h-3.5 text-emerald-500" />,
  VIDEO_REJECTED:  <Shield className="w-3.5 h-3.5 text-red-500" />,
  SYSTEM:          <Bell className="w-3.5 h-3.5 text-zinc-400" />,
};

export default function NotificationsPage() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    fetch("/api/notifications").then((r) => r.json()).then((data) => {
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
      setLoading(false);
    });
  }, [user]);

  async function markAllRead() {
    await fetch("/api/notifications", { method: "PATCH" });
    setNotifications((ns) => ns.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
  }

  if (!user) {
    return (
      <AppLayout>
        <div className="text-center py-16 sm:py-24">
          <Bell className="w-10 h-10 text-zinc-700 mx-auto mb-4" />
          <h2 className="text-sm font-semibold text-zinc-500 tracking-tight">Sign in to see notifications</h2>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-5 sm:mb-8">
          <div className="flex items-center gap-3">
            <div className="relative w-9 h-9 rounded-md bg-zinc-900 border border-zinc-800 flex items-center justify-center">
              <Bell className="w-4 h-4 text-zinc-500" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-zinc-100 text-zinc-900 text-[9px] rounded-full flex items-center justify-center font-bold">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </div>
            <div>
              <h1 className="text-base font-semibold text-zinc-100 tracking-tight">Notifications</h1>
              <p className="text-xs text-zinc-600">{unreadCount > 0 ? `${unreadCount} unread` : "All caught up"}</p>
            </div>
          </div>
          {unreadCount > 0 && (
            <button onClick={markAllRead} className="text-xs text-zinc-500 hover:text-zinc-300 font-medium flex items-center gap-1.5 transition-colors py-2 px-3 rounded-md hover:bg-zinc-900">
              <CheckCheck className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Mark all read</span>
              <span className="sm:hidden">Read all</span>
            </button>
          )}
        </div>

        {loading ? (
          <div className="space-y-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex gap-3 p-3 rounded-lg">
                <div className="w-8 h-8 rounded-md skeleton shrink-0" />
                <div className="flex-1 space-y-2 pt-1">
                  <div className="h-3.5 skeleton rounded w-full" />
                  <div className="h-3 skeleton rounded w-1/3" />
                </div>
              </div>
            ))}
          </div>
        ) : notifications.length === 0 ? (
          <div className="text-center py-16 sm:py-20">
            <Bell className="w-10 h-10 text-zinc-700 mx-auto mb-4" />
            <h3 className="text-sm font-semibold text-zinc-500 tracking-tight">No notifications yet</h3>
            <p className="text-zinc-700 text-xs mt-1">We&apos;ll notify you about new subscribers, comments, and more</p>
          </div>
        ) : (
          <div className="space-y-px">
            {notifications.map((notif) => (
              <div
                key={notif.id}
                className={`flex items-start gap-3 p-3 rounded-lg transition-colors ${
                  !notif.isRead ? "bg-zinc-900/80 border border-zinc-800/60" : "hover:bg-zinc-900/40"
                }`}
              >
                {notif.triggeredBy ? (
                  <Link href={`/channel/${notif.triggeredBy.username}`} className="w-8 h-8 rounded-md bg-zinc-700 flex items-center justify-center text-zinc-200 text-xs font-bold overflow-hidden shrink-0">
                    {notif.triggeredBy.avatar ? <img src={notif.triggeredBy.avatar} alt="" className="w-full h-full object-cover" /> : getInitials(notif.triggeredBy.displayName)}
                  </Link>
                ) : (
                  <div className="w-8 h-8 rounded-md bg-zinc-800 border border-zinc-700/60 flex items-center justify-center shrink-0">
                    {notifIcon[notif.type] || <Bell className="w-3.5 h-3.5 text-zinc-500" />}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-zinc-300 leading-relaxed">{notif.message}</p>
                  {notif.video && (
                    <Link href={`/watch/${notif.video.id}`} className="text-[11px] text-zinc-500 hover:text-zinc-300 mt-0.5 block transition-colors truncate">
                      {notif.video.title}
                    </Link>
                  )}
                  <p className="text-[10px] text-zinc-700 mt-1">{timeAgo(notif.createdAt)}</p>
                </div>
                {!notif.isRead && (
                  <div className="w-1.5 h-1.5 rounded-full bg-zinc-300 mt-1.5 shrink-0" />
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
