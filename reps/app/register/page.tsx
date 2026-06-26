"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Logo } from "@/components/ui/Logo";
import toast from "react-hot-toast";
import { Eye, EyeOff, ArrowRight } from "lucide-react";

const inputCls = "w-full px-3 py-2 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-500 focus:ring-1 focus:ring-white/10 text-sm transition-all";

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ email: "", username: "", displayName: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const passwordStrength = (() => {
    const p = form.password;
    let score = 0;
    if (p.length >= 8) score++;
    if (/[A-Z]/.test(p)) score++;
    if (/[0-9]/.test(p)) score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;
    return score;
  })();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (form.password.length < 8) { toast.error("Password must be at least 8 characters"); return; }
    setLoading(true);
    try { await register(form); toast.success("Account created!"); router.push("/"); }
    catch (err: any) { toast.error(err.message || "Registration failed"); }
    finally { setLoading(false); }
  }

  const update = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [field]: e.target.value }));
  const strengthColor = passwordStrength < 2 ? "bg-red-500" : passwordStrength < 3 ? "bg-yellow-500" : "bg-emerald-500";

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-950 p-4">
      <div className="w-full max-w-sm">
        <div className="flex justify-center mb-8"><Logo size="md" /></div>

        <div className="mb-6">
          <h1 className="text-xl font-semibold text-zinc-100 tracking-tight">Create account</h1>
          <p className="text-zinc-500 text-sm mt-1">Get started with REPS today</p>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-zinc-500 mb-1.5 uppercase tracking-wide">Display Name</label>
              <input type="text" value={form.displayName} onChange={update("displayName")} placeholder="Your full name" required className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-500 mb-1.5 uppercase tracking-wide">Username</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600 text-sm font-medium">@</span>
                <input type="text" value={form.username} onChange={update("username")} placeholder="unique_handle" required pattern="[a-zA-Z0-9_]{3,30}" className={inputCls + " pl-7"} />
              </div>
              <p className="text-[11px] text-zinc-700 mt-1">3–30 chars · letters, numbers, underscores</p>
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-500 mb-1.5 uppercase tracking-wide">Email</label>
              <input type="email" value={form.email} onChange={update("email")} placeholder="you@company.com" required className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-500 mb-1.5 uppercase tracking-wide">Password</label>
              <div className="relative">
                <input type={showPassword ? "text" : "password"} value={form.password} onChange={update("password")} placeholder="Min. 8 characters" required minLength={8} className={inputCls + " pr-10"} />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-600 hover:text-zinc-400 transition-colors">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {form.password && (
                <div className="mt-2 flex gap-1">
                  {[1, 2, 3, 4].map((i) => <div key={i} className={`h-0.5 flex-1 rounded-full transition-colors ${i <= passwordStrength ? strengthColor : "bg-zinc-800"}`} />)}
                </div>
              )}
            </div>
            <button type="submit" disabled={loading} className="w-full py-2 rounded-md text-sm font-semibold tracking-wide transition-colors flex items-center justify-center gap-2 disabled:opacity-50 mt-2 bg-[var(--primary)] text-[var(--primary-fg)] hover:bg-[var(--primary-hover)]">
              {loading ? <div className="w-4 h-4 border-2 border-current/30 border-t-current rounded-full animate-spin" /> : <>Create Account <ArrowRight className="w-3.5 h-3.5" /></>}
            </button>
          </form>
          <p className="mt-4 text-[11px] text-center text-zinc-600">
            By signing up, you agree to our{" "}
            <Link href="/terms" className="text-zinc-500 hover:text-zinc-300 transition-colors">Terms</Link> and{" "}
            <Link href="/privacy" className="text-zinc-500 hover:text-zinc-300 transition-colors">Privacy Policy</Link>
          </p>
        </div>

        <p className="text-zinc-600 text-sm text-center mt-5">
          Already have an account?{" "}
          <Link href="/login" className="text-zinc-400 hover:text-zinc-200 font-medium transition-colors">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
