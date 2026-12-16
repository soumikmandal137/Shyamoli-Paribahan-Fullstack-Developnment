"use client";

import PageChildren from "@/components/PageChildren";
import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { isAxiosError } from "axios";
import { toast } from "@/features/notifications/toastOnce";
import { ArrowLeft, BusFront, MailCheck } from "lucide-react";
import axios from "@/services/axios/axiosInstance";
import EndPoints from "@/services/endPoints/endPoints";

export default function VerifyOtpPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    const queryEmail = new URLSearchParams(window.location.search).get("email");
    if (queryEmail) setEmail(queryEmail);
  }, []);

  const verify = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email.trim() || !/^\d{6}$/.test(otp)) {
      toast.error("Enter your email and the six-digit code.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await axios.post(EndPoints.auth.verifyOtp, { email: email.trim(), otp });
      toast.success(response.data?.message || "Email verified. You can now sign in.");
      router.replace("/login");
    } catch (error) {
      const message = isAxiosError(error)
        ? error.response?.data?.message
        : undefined;
      toast.error(message || "Could not verify the code. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const resend = async () => {
    if (!email.trim()) {
      toast.error("Enter the email address you registered with.");
      return;
    }
    setResending(true);
    try {
      const response = await axios.post(EndPoints.auth.resendOtp, { email: email.trim() });
      toast.success(response.data?.message || "A new code was sent to your email.");
    } catch (error) {
      const message = isAxiosError(error)
        ? error.response?.data?.message
        : undefined;
      toast.error(message || "Could not resend the code. Please try again.");
    } finally {
      setResending(false);
    }
  };

  return <PageChildren>{(
    <main className="relative flex min-h-dvh w-full items-center justify-center overflow-hidden bg-[#111111] px-4 py-20 text-white">
      <div className="absolute inset-0 bg-gradient-to-br from-[#421118] via-[#171515] to-black" />
      <section className="relative z-10 w-full max-w-md rounded-3xl border border-white/10 bg-[#171515]/95 p-7 shadow-2xl sm:p-9">
        <Link href="/login" aria-label="Back to sign in" className="mb-8 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/15">
          <ArrowLeft size={19} />
        </Link>
        <div className="mb-6 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#ed2939]/15 text-[#ff4554]">
            <MailCheck size={28} />
          </div>
          <h1 className="text-2xl font-bold sm:text-3xl">Verify your email</h1>
          <p className="mt-3 text-sm leading-6 text-gray-400">Enter the six-digit code we emailed you to finish verifying your account.</p>
        </div>
        <form onSubmit={verify} className="space-y-4">
          <label className="block text-sm font-medium text-gray-300" htmlFor="email">Email address</label>
          <input id="email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" className="w-full rounded-xl border border-white/10 bg-[#292525] px-4 py-3.5 text-sm text-white outline-none placeholder:text-gray-500 focus:border-[#ed2939]" />
          <label className="block pt-1 text-sm font-medium text-gray-300" htmlFor="otp">Verification code</label>
          <input id="otp" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="6-digit code" className="w-full rounded-xl border border-white/10 bg-[#292525] px-4 py-3.5 text-center text-lg tracking-[0.45em] text-white outline-none placeholder:text-gray-500 placeholder:tracking-normal focus:border-[#ed2939]" />
          <button type="submit" disabled={submitting} className="w-full rounded-xl bg-[#ed2939] px-4 py-3.5 text-sm font-bold text-white transition hover:bg-[#d92231] disabled:cursor-not-allowed disabled:opacity-60">
            {submitting ? "Verifying…" : "Verify email"}
          </button>
        </form>
        <div className="mt-5 text-center text-sm text-gray-400">
          Didn’t receive a code?{" "}
          <button type="button" onClick={resend} disabled={resending} className="font-semibold text-[#ff5966] hover:text-white disabled:opacity-60">
            {resending ? "Sending…" : "Resend code"}
          </button>
        </div>
        <Link href="/" className="mt-7 flex items-center justify-center gap-2 text-xs text-gray-500 hover:text-white">
          <BusFront size={15} /> Back to BusGo
        </Link>
      </section>
    </main>
  )}</PageChildren>;
}
