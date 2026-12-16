"use client";

import PageChildren from "@/components/PageChildren";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { toast } from "@/features/notifications/toastOnce";
import { ArrowLeft, BusFront, CheckCircle2, Eye, EyeOff, LockKeyhole } from "lucide-react";
import { ThemeToggle } from "@/app/providers";
import axiosInstance from "@/services/axios/axiosInstance";

export default function ResetPasswordPage() {
  const params = useParams<{ token: string }>();
  const token = Array.isArray(params.token) ? params.token[0] : params.token;
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!token) {
      setError("This reset link is incomplete. Request a new password reset link.");
      return;
    }
    if (password.length < 8) {
      setError("Your new password must be at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("The passwords do not match.");
      return;
    }

    setSaving(true);
    try {
      const encodedToken = encodeURIComponent(token);
      await axiosInstance.post(`/api/v1/auth/reset-password/${encodedToken}`, { password });
      toast.success("Password reset successfully. Sign in with your new password.");
      router.replace("/login");
    } catch (requestError) {
      const apiError = requestError as {
        response?: { data?: { message?: string } };
        message?: string;
      };
      setError(apiError.response?.data?.message || apiError.message || "This reset link may have expired. Request a new one and try again.");
    } finally {
      setSaving(false);
    }
  };

  return <PageChildren>{(
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-slate-950 px-4 py-24 sm:px-6">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: "url('https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?q=85&w=2000&auto=format&fit=crop')" }}
        aria-hidden="true"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/70 to-black/90" aria-hidden="true" />

      <header className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-4 py-5 sm:px-8 sm:py-7 lg:px-12">
        <Link href="/" className="flex items-center gap-2 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-600"><BusFront size={22} /></span>
          <span className="text-xl font-extrabold tracking-tight sm:text-2xl">BusGo</span>
        </Link>
        <ThemeToggle />
      </header>

      <section className="relative z-10 w-full max-w-md rounded-3xl border border-white/10 bg-[#171515]/95 p-6 text-white shadow-2xl backdrop-blur-xl sm:p-9">
        <div className="mb-7 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/15 text-red-400">
            <LockKeyhole size={27} />
          </div>
          <p className="text-xs font-bold uppercase tracking-[.2em] text-red-400">Account recovery</p>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">Create a new password</h1>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-slate-300">Choose a new password with at least 8 characters.</p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <div>
            <label htmlFor="new-password" className="mb-2 block text-sm font-semibold text-slate-200">New password</label>
            <div className="relative">
              <input id="new-password" type={showPassword ? "text" : "password"} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} className="w-full rounded-xl border border-white/10 bg-[#292525] px-4 py-3.5 pr-12 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-red-500 focus:ring-4 focus:ring-red-500/15" required />
              <button type="button" onClick={() => setShowPassword((shown) => !shown)} aria-label={showPassword ? "Hide new password" : "Show new password"} className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-slate-400 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-red-400">
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="confirm-password" className="mb-2 block text-sm font-semibold text-slate-200">Confirm new password</label>
            <div className="relative">
              <input id="confirm-password" type={showConfirmPassword ? "text" : "password"} autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} className="w-full rounded-xl border border-white/10 bg-[#292525] px-4 py-3.5 pr-12 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-red-500 focus:ring-4 focus:ring-red-500/15" required />
              <button type="button" onClick={() => setShowConfirmPassword((shown) => !shown)} aria-label={showConfirmPassword ? "Hide password confirmation" : "Show password confirmation"} className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-slate-400 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-red-400">
                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {error && <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-200">{error}</p>}

          <button type="submit" disabled={saving} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3.5 text-sm font-bold text-white shadow-lg shadow-red-950/30 transition hover:bg-red-500 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-red-400/30 disabled:cursor-not-allowed disabled:opacity-60">
            <CheckCircle2 size={17} />
            {saving ? "Updating password…" : "Reset password"}
          </button>
        </form>

        <div className="mt-7 border-t border-white/10 pt-5 text-center">
          <Link href="/login" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-300 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400">
            <ArrowLeft size={16} /> Back to log in
          </Link>
        </div>
      </section>
    </main>
  )}</PageChildren>;
}
