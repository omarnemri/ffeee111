"use client";

import { useState, useEffect } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAuth } from "@/context/AuthContext";
import { getInitials, timeAgo, formatSubscribers } from "@/lib/utils";
import Link from "next/link";
import toast from "react-hot-toast";
import { Shield, Users, Search, CheckCircle, Star, UserCheck, UserX, Film } from "lucide-react";

const roleColors: Record<string, string> = {
  ADMIN:     "bg-red-900/40 text-red-400 border border-red-800/40",
  MODERATOR: "bg-yellow-900/30 text-yellow-500 border border-yellow-800/30",
  CREATOR:   "bg-zinc-800 text-zinc-300 border border-zinc-700",
  USER:      "bg-zinc-900 text-zinc-500 border border-zinc-800",
};

export default function AdminUsersPage() {
  const { user } = useAuth();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => { loadUsers(); }, []);
  useEffect(() => { const t = setTimeout(loadUsers, 400); return () => clearTimeout(t); }, [search]);

  async function loadUsers() {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/users?search=${encodeURIComponent(search)}&limit=50`);
      const data = await res.json();
      setUsers(data.users || []);
    } finally { setLoading(false); }
  }

  async function handleAction(userId: string, action: string, role?: string) {
    setActionLoading(userId + action);
    try {
      const res = await fetch("/api/admin/users", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ userId, action, role }) });
      if (res.ok) { toast.success("User updated!"); loadUsers(); } else { toast.error("Action failed"); }
    } finally { setActionLoading(null); }
  }

  if (!user || user.role !== "ADMIN") {
    return <AppLayout><div className="text-center py-24"><Shield className="w-10 h-10 text-red-500 mx-auto mb-4" /><h2 className="text-sm font-semibold text-zinc-400 tracking-tight">Access Denied</h2></div></AppLayout>;
  }

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-md bg-zinc-900 border border-zinc-800 flex items-center justify-center">
              <Users className="w-4 h-4 text-zinc-500" />
            </div>
            <div>
              <h1 className="text-base font-semibold text-zinc-100 tracking-tight">User Management</h1>
              <p className="text-xs text-zinc-600">{users.length} users found</p>
            </div>
          </div>
        </div>

        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-600" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search users by name, email, or username..."
            className="w-full pl-9 pr-4 py-2.5 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-600 text-sm"
          />
        </div>

        {loading ? (
          <div className="space-y-2">
            {Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-16 skeleton rounded-lg" />)}
          </div>
        ) : (
          <div className="bg-zinc-900 rounded-lg border border-zinc-800/60 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-zinc-800/60">
                    <th className="text-left text-[10px] font-semibold text-zinc-600 uppercase tracking-wider p-4">User</th>
                    <th className="text-left text-[10px] font-semibold text-zinc-600 uppercase tracking-wider p-4">Role</th>
                    <th className="text-left text-[10px] font-semibold text-zinc-600 uppercase tracking-wider p-4 hidden md:table-cell">Stats</th>
                    <th className="text-left text-[10px] font-semibold text-zinc-600 uppercase tracking-wider p-4 hidden lg:table-cell">Joined</th>
                    <th className="text-left text-[10px] font-semibold text-zinc-600 uppercase tracking-wider p-4">Status</th>
                    <th className="text-left text-[10px] font-semibold text-zinc-600 uppercase tracking-wider p-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/50">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-zinc-800/20 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-md bg-zinc-700 flex items-center justify-center text-zinc-200 text-xs font-bold overflow-hidden shrink-0">
                            {u.avatar ? <img src={u.avatar} alt="" className="w-full h-full object-cover" /> : getInitials(u.displayName)}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <Link href={`/channel/${u.username}`} className="font-medium text-zinc-200 hover:text-zinc-100 text-sm transition-colors">{u.displayName}</Link>
                              {u.isVerified && <CheckCircle className="w-3 h-3 text-zinc-500" />}
                            </div>
                            <p className="text-[11px] text-zinc-600">@{u.username} · {u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className={`text-[10px] font-medium px-2 py-0.5 rounded-sm tracking-wide ${roleColors[u.role]}`}>{u.role}</span>
                      </td>
                      <td className="p-4 hidden md:table-cell">
                        <div className="text-[11px] text-zinc-600 space-y-0.5">
                          <p className="flex items-center gap-1"><Film className="w-3 h-3" /> {u._count.videos} videos</p>
                          <p className="flex items-center gap-1"><Users className="w-3 h-3" /> {formatSubscribers(u._count.subscribers)} subs</p>
                        </div>
                      </td>
                      <td className="p-4 hidden lg:table-cell">
                        <span className="text-[11px] text-zinc-600">{timeAgo(u.createdAt)}</span>
                      </td>
                      <td className="p-4">
                        <span className={`text-[10px] font-medium px-2 py-0.5 rounded-sm ${u.isActive ? "bg-emerald-900/30 text-emerald-500 border border-emerald-800/30" : "bg-red-900/30 text-red-400 border border-red-800/30"}`}>
                          {u.isActive ? "Active" : "Banned"}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-1">
                          {!u.isVerified && (
                            <button onClick={() => handleAction(u.id, "verify")} disabled={actionLoading === u.id + "verify"} title="Verify user" className="p-1.5 rounded-md hover:bg-zinc-800 text-zinc-600 hover:text-zinc-300 transition-colors">
                              <Star className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button onClick={() => handleAction(u.id, "toggle_active")} disabled={actionLoading === u.id + "toggle_active" || u.id === user?.id} title={u.isActive ? "Ban user" : "Unban user"}
                            className={`p-1.5 rounded-md transition-colors ${u.isActive ? "hover:bg-red-900/30 text-zinc-600 hover:text-red-400" : "hover:bg-emerald-900/30 text-zinc-600 hover:text-emerald-400"}`}>
                            {u.isActive ? <UserX className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
                          </button>
                          {u.id !== user?.id && (
                            <select value={u.role} onChange={(e) => handleAction(u.id, "set_role", e.target.value)}
                              className="text-[11px] bg-zinc-950 border border-zinc-800 rounded-md px-1.5 py-1 text-zinc-500 focus:outline-none focus:border-zinc-600">
                              <option value="USER">User</option>
                              <option value="CREATOR">Creator</option>
                              <option value="MODERATOR">Moderator</option>
                              <option value="ADMIN">Admin</option>
                            </select>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
