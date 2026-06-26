"use client";

import { useState, useEffect } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { formatViews } from "@/lib/utils";
import { Shield, Users, Film, Eye, MessageCircle, AlertTriangle, CheckCircle, XCircle, Clock, ArrowUpRight, BarChart3, TrendingUp, Flag } from "lucide-react";

export default function AdminPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    fetch("/api/admin/stats").then((r) => r.json()).then((data) => { setStats(data); setLoading(false); });
  }, [user]);

  if (!user || (user.role !== "ADMIN" && user.role !== "MODERATOR")) {
    return (
      <AppLayout>
        <div className="text-center py-16 sm:py-24">
          <Shield className="w-10 h-10 text-red-500 mx-auto mb-4" />
          <h2 className="text-sm font-semibold text-zinc-400 tracking-tight">Access Denied</h2>
          <p className="text-zinc-600 text-xs mt-1">You need admin privileges to access this area.</p>
        </div>
      </AppLayout>
    );
  }

  const adminCards = stats ? [
    { label: "Total Users",       value: formatViews(stats.totalUsers),       icon: Users,         href: "/admin/users"       },
    { label: "Total Videos",      value: formatViews(stats.totalVideos),      icon: Film,          href: "/admin/videos"      },
    { label: "Total Views",       value: formatViews(stats.totalViews),       icon: Eye,           href: null                 },
    { label: "Comments",          value: formatViews(stats.totalComments),    icon: MessageCircle, href: null                 },
    { label: "Pending Review",    value: stats.pendingModeration,             icon: AlertTriangle, href: "/admin/moderation"  },
    { label: "Rejected",          value: stats.rejectedVideos,                icon: XCircle,       href: "/admin/moderation"  },
    { label: "New Users (30d)",   value: stats.recentUsers,                   icon: TrendingUp,    href: "/admin/users"       },
    { label: "Published",         value: stats.publishedVideos,               icon: CheckCircle,   href: null                 },
  ] : [];

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-3 mb-5 sm:mb-8">
          <div className="w-9 h-9 rounded-md bg-zinc-900 border border-zinc-800 flex items-center justify-center">
            <Shield className="w-4 h-4 text-red-500" />
          </div>
          <div>
            <h1 className="text-base font-semibold text-zinc-100 tracking-tight">Admin Dashboard</h1>
            <p className="text-xs text-zinc-600">Platform overview and management</p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-5 sm:mb-8">
          {loading
            ? Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-20 sm:h-24 rounded-lg skeleton" />)
            : adminCards.map(({ label, value, icon: Icon, href }) => {
                const card = (
                  <div className={`bg-zinc-900 rounded-lg border border-zinc-800/60 p-3 sm:p-4 ${href ? "hover:border-zinc-700 transition-all cursor-pointer" : ""}`}>
                    <div className="flex items-center justify-between mb-2 sm:mb-3">
                      <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-md bg-zinc-800 flex items-center justify-center">
                        <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-zinc-500" />
                      </div>
                      {href && <ArrowUpRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-zinc-700" />}
                    </div>
                    <p className="text-lg sm:text-xl font-bold text-zinc-100 tracking-tight">{value}</p>
                    <p className="text-[10px] sm:text-[11px] text-zinc-600 mt-0.5 tracking-wide">{label}</p>
                  </div>
                );
                return href ? <Link key={label} href={href}>{card}</Link> : <div key={label}>{card}</div>;
              })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          <div className="bg-zinc-900 rounded-lg border border-zinc-800/60 p-4 sm:p-5">
            <h2 className="text-sm font-semibold text-zinc-300 flex items-center gap-2 mb-4 tracking-tight">
              <AlertTriangle className="w-4 h-4 text-yellow-500" /> Quick Actions
            </h2>
            <div className="space-y-1">
              {[
                { href: "/admin/moderation", label: "Review Pending Videos", icon: Clock, badge: stats?.pendingModeration },
                { href: "/admin/users", label: "Manage Users", icon: Users, badge: null },
                { href: "/admin/moderation?status=REJECTED", label: "View Rejected Content", icon: XCircle, badge: null },
                { href: "/admin/reports", label: "User Reports", icon: Flag, badge: null },
              ].map(({ href, label, icon: Icon, badge }) => (
                <Link key={href} href={href} className="flex items-center gap-3 p-2.5 rounded-md hover:bg-zinc-800/60 transition-colors group">
                  <div className="w-7 h-7 rounded-md bg-zinc-800 flex items-center justify-center shrink-0">
                    <Icon className="w-3.5 h-3.5 text-zinc-500 group-hover:text-zinc-300 transition-colors" />
                  </div>
                  <span className="flex-1 text-xs sm:text-sm text-zinc-400 group-hover:text-zinc-200 transition-colors">{label}</span>
                  {badge != null && badge > 0 && (
                    <span className="px-1.5 py-0.5 bg-red-900/60 text-red-400 text-[10px] rounded font-bold border border-red-800/40">{badge}</span>
                  )}
                  <ArrowUpRight className="w-3.5 h-3.5 text-zinc-700 group-hover:text-zinc-500 transition-colors" />
                </Link>
              ))}
            </div>
          </div>

          <div className="bg-zinc-900 rounded-lg border border-zinc-800/60 p-4 sm:p-5">
            <h2 className="text-sm font-semibold text-zinc-300 flex items-center gap-2 mb-4 tracking-tight">
              <BarChart3 className="w-4 h-4 text-zinc-500" /> Platform Health
            </h2>
            <div className="space-y-4">
              {[
                { label: "Content Approval Rate", value: stats ? (stats.publishedVideos / Math.max(stats.totalVideos, 1)) * 100 : 0, color: "bg-emerald-500" },
                { label: "Rejection Rate", value: stats ? (stats.rejectedVideos / Math.max(stats.totalVideos, 1)) * 100 : 0, color: "bg-red-500" },
                { label: "Pending Review", value: stats ? (stats.pendingModeration / Math.max(stats.totalVideos, 1)) * 100 : 0, color: "bg-yellow-500" },
              ].map(({ label, value, color }) => (
                <div key={label}>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-zinc-500">{label}</span>
                    <span className="font-semibold text-zinc-300">{Math.round(value)}%</span>
                  </div>
                  <div className="w-full bg-zinc-800 rounded-full h-1">
                    <div className={`${color} h-1 rounded-full transition-all duration-500`} style={{ width: `${Math.min(value, 100)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
