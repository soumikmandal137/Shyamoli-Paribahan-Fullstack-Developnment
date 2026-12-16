"use client";

import PageChildren from "@/components/PageChildren";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, BusFront, CheckCircle2, Mail, ShieldCheck } from "lucide-react";
import { toast } from "@/features/notifications/toastOnce";
import { ThemeToggle } from "@/app/providers";
import axiosInstance from "@/services/axios/axiosInstance";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      setEmailError("Enter the email address linked to your account.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setEmailError("Enter a valid email address.");
      return;
    }

    setEmailError("");
    setSubmitting(true);
    try {
      await axiosInstance.post("/api/v1/auth/forgot-password", { email: normalizedEmail });
      setSent(true);
      toast.success("Password reset instructions sent.");
    } catch (requestError) {
      const apiError = requestError as {
        response?: { data?: { message?: string } };
        message?: string;
      };
      setEmailError(apiError.response?.data?.message || apiError.message || "Could not send reset instructions. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return <PageChildren>{(
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-slate-950 px-4 py-24 sm:px-6">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: "url('https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?q=85&w=2000&auto=format&fit=crop')" }}
        aria-hidden="true"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/65 to-black/90" aria-hidden="true" />

      <header className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-4 py-5 sm:px-8 sm:py-7 lg:px-12">
        <Link href="/" className="flex items-center gap-2 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-600">
            <BusFront size={22} />
          </span>
          <span className="text-xl font-extrabold tracking-tight sm:text-2xl">BusGo</span>
        </Link>
        <ThemeToggle />
      </header>

      <section className="relative z-10 w-full max-w-md rounded-3xl border border-white/10 bg-[#171515]/95 p-6 text-white shadow-2xl backdrop-blur-xl sm:p-9">
        <div className="mb-7 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/15 text-red-400">
            {sent ? <CheckCircle2 size={28} /> : <Mail size={27} />}
          </div>
          <p className="text-xs font-bold uppercase tracking-[.2em] text-red-400">Account recovery</p>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
            {sent ? "Check your email" : "Forgot password?"}
          </h1>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-slate-300">
            {sent
              ? `If an account exists for ${email.trim()}, password reset instructions are on the way.`
              : "Enter the email address for your BusGo account and we’ll send you a link to reset your password."}
          </p>
        </div>

        {sent ? (
          <div className="space-y-5">
            <div className="flex gap-3 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm leading-6 text-emerald-100">
              <ShieldCheck size={19} className="mt-0.5 shrink-0 text-emerald-300" />
              <p>Check your inbox and spam folder. The reset link may expire, so use it as soon as you can.</p>
            </div>
            <button
              type="button"
              onClick={() => setSent(false)}
              className="w-full rounded-xl border border-white/15 px-4 py-3 text-sm font-semibold text-slate-200 transition hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
            >
              Try a different email
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-semibold text-slate-200">Email address</label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                autoFocus
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setEmailError("");
                }}
                placeholder="you@example.com"
                aria-invalid={Boolean(emailError)}
                aria-describedby={emailError ? "email-error" : undefined}
                className={`w-full rounded-xl border bg-[#292525] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-slate-500 focus:ring-4 focus:ring-red-500/15 ${emailError ? "border-red-400 focus:border-red-400" : "border-white/10 focus:border-red-500"}`}
              />
              {emailError && <p id="email-error" role="alert" className="mt-2 text-xs font-medium text-red-300">{emailError}</p>}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3.5 text-sm font-bold text-white shadow-lg shadow-red-950/30 transition hover:bg-red-500 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-red-400/30 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Mail size={17} />
              {submitting ? "Sending…" : "Send reset link"}
            </button>
          </form>
        )}

        <div className="mt-7 border-t border-white/10 pt-5 text-center">
          <Link href="/login" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-300 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400">
            <ArrowLeft size={16} /> Back to log in
          </Link>
        </div>
      </section>
    </main>
  )}</PageChildren>;
}
