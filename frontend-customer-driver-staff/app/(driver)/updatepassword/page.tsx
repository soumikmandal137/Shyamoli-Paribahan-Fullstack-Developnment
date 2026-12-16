"use client";

import PageChildren from "@/components/PageChildren";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { deleteCookie } from "cookies-next";
import { toast } from "@/features/notifications/toastOnce";
import { ArrowLeft, BusFront, CheckCircle2, Eye, EyeOff, LockKeyhole, ShieldCheck } from "lucide-react";
import axiosInstance from "@/services/axios/axiosInstance";
import { ThemeToggle } from "@/app/providers";

type PasswordField = "current" | "new" | "confirm";

export default function UpdatePasswordPage() {
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [visible, setVisible] = useState<Record<PasswordField, boolean>>({
    current: false,
    new: false,
    confirm: false,
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const toggleVisible = (field: PasswordField) => {
    setVisible((previous) => ({ ...previous, [field]: !previous[field] }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!currentPassword) {
      setError("Enter your current password.");
      return;
    }
    if (newPassword.length < 8) {
      setError("Your new password must be at least 8 characters.");
      return;
    }
    if (newPassword === currentPassword) {
      setError("Choose a password different from your current one.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("The new passwords do not match.");
      return;
    }

    setSaving(true);
    try {
      await axiosInstance.put("/api/v1/auth/change-password", {
        currentPassword,
        newPassword,
      });

      deleteCookie("token", { path: "/" });
      deleteCookie("refresh-token", { path: "/" });
      toast.success("Password updated. Please sign in with your new password.");
      router.replace("/login");
    } catch (requestError) {
      const apiError = requestError as {
        response?: { data?: { message?: string } };
        message?: string;
      };
      setError(apiError.response?.data?.message || apiError.message || "Could not update your password. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const inputClass = "w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 pr-12 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-red-500 focus:ring-4 focus:ring-red-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:ring-red-950";

  const passwordField = (
    field: PasswordField,
    label: string,
    value: string,
    onChange: (value: string) => void,
    autoComplete: string,
  ) => (
    <div>
      <label htmlFor={`${field}-password`} className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">
        {label}
      </label>
      <div className="relative">
        <input
          id={`${field}-password`}
          name={`${field}-password`}
          type={visible[field] ? "text" : "password"}
          autoComplete={autoComplete}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={inputClass}
          required
        />
        <button
          type="button"
          onClick={() => toggleVisible(field)}
          aria-label={visible[field] ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-slate-400 transition hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-red-500 dark:hover:text-slate-200"
        >
          {visible[field] ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );

  return <PageChildren>{(
    <main className="min-h-screen bg-[#fff7f7] text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <header className="sticky top-0 z-30 border-b border-red-100 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link href="/user/dashboard" className="flex items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-600 text-white shadow-sm">
              <BusFront size={22} />
            </span>
            <span className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
              Express<span className="text-red-600">Line</span>
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link href="/myprofile" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">
              <ArrowLeft size={16} />
              <span className="hidden sm:inline">Back to profile</span>
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-7 flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-red-50 text-red-600 dark:bg-red-950/50 dark:text-red-300">
              <LockKeyhole size={23} />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-[.18em] text-red-600 dark:text-red-400">Account security</p>
              <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">Update password</h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500 dark:text-slate-400">
                Enter your current password, then choose a new password for your account.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            {passwordField("current", "Current password", currentPassword, setCurrentPassword, "current-password")}
            {passwordField("new", "New password", newPassword, setNewPassword, "new-password")}
            {passwordField("confirm", "Confirm new password", confirmPassword, setConfirmPassword, "new-password")}

            <p className="text-xs text-slate-500 dark:text-slate-400">Use at least 8 characters. Your new password must differ from your current password.</p>

            {error && (
              <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
                {error}
              </p>
            )}

            <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
              <Link href="/myprofile" className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">
                Cancel
              </Link>
              <button type="submit" disabled={saving} className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-red-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-red-200 disabled:cursor-not-allowed disabled:opacity-60">
                <CheckCircle2 size={17} />
                {saving ? "Updating…" : "Update password"}
              </button>
            </div>
          </form>
        </section>

        <aside className="rounded-3xl border border-red-100 bg-gradient-to-br from-red-50 to-white p-6 dark:border-slate-800 dark:from-slate-900 dark:to-slate-900">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-red-600 shadow-sm dark:bg-slate-800 dark:text-red-300">
            <ShieldCheck size={22} />
          </div>
          <h2 className="mt-5 text-lg font-extrabold text-slate-900 dark:text-white">Keep your account secure</h2>
          <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
            <li>Choose a password you do not use on other sites.</li>
            <li>Keep it private and avoid sharing it with anyone.</li>
            <li>You will need to sign in again after changing it.</li>
          </ul>
        </aside>
      </div>
    </main>
  )}</PageChildren>;
}
