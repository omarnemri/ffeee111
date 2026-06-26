"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Logo } from "@/components/ui/Logo";
import toast from "react-hot-toast";
import { Eye, EyeOff, ArrowRight } from "lucide-react";

const inputCls = "w-full px-3 py-2 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-500 focus:ring-1 focus:ring-white/10 text-sm transition-all";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [emailOrUsername, setEmailOrUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await login(emailOrUsername, password);
      toast.success("Welcome back!");
      router.push("/");
    } catch (err: any) {
      toast.error(err.message || "Login failed");
    } finally { setLoading(false); }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-950 p-4">
      <div className="w-full max-w-sm">
        <div className="flex justify-center mb-8"><Logo size="md" /></div>

        <div className="mb-6">
          <h1 className="text-xl font-semibold text-zinc-100 tracking-tight">Sign in</h1>
          <p className="text-zinc-500 text-sm mt-1">Enter your credentials to continue</p>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-zinc-500 mb-1.5 uppercase tracking-wide">Email or Username</label>
              <input type="text" value={emailOrUsername} onChange={(e) => setEmailOrUsername(e.target.value)} placeholder="you@company.com" required className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-500 mb-1.5 uppercase tracking-wide">Password</label>
              <div className="relative">
                <input type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required className={inputCls + " pr-10"} />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-600 hover:text-zinc-400 transition-colors">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="w-full py-2 rounded-md text-sm font-semibold tracking-wide transition-colors flex items-center justify-center gap-2 disabled:opacity-50 mt-2 bg-[var(--primary)] text-[var(--primary-fg)] hover:bg-[var(--primary-hover)]">
              {loading ? <div className="w-4 h-4 border-2 border-current/30 border-t-current rounded-full animate-spin" /> : <>Sign In <ArrowRight className="w-3.5 h-3.5" /></>}
            </button>
          </form>
        </div>

        <p className="text-zinc-600 text-sm text-center mt-5">
          No account?{" "}
          <Link href="/register" className="text-zinc-400 hover:text-zinc-200 font-medium transition-colors">Create one</Link>
        </p>
      </div>
    </div>
  );
}
