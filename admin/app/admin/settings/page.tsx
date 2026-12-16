"use client";

import PageChildren from "@/components/PageChildren";
import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Bell, Check, Settings2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { SkeletonBlock } from "@/components/PageSkeleton";

type Preferences = {
  bookingAlerts: boolean;
  dailySummary: boolean;
  securityAlerts: boolean;
};

const storageKey = "admin-settings-preferences";
const defaults: Preferences = {
  bookingAlerts: true,
  dailySummary: false,
  securityAlerts: true,
};

export default function AdminSettingsPage() {
  const router = useRouter();
  const [preferences, setPreferences] = useState(defaults);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) setPreferences({ ...defaults, ...JSON.parse(stored) });
    } catch {
      // Keep the defaults if saved browser preferences are unavailable.
    } finally {
      setReady(true);
    }
  }, []);

  const savePreferences = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      localStorage.setItem(storageKey, JSON.stringify(preferences));
      toast.success("Settings saved on this device.");
      router.push("/admin/dashboard");
    } catch {
      toast.error("Could not save settings in this browser.");
    }
  };

  const toggle = (key: keyof Preferences) =>
    setPreferences((current) => ({ ...current, [key]: !current[key] }));

  const options: { key: keyof Preferences; title: string; description: string; icon: typeof Bell }[] = [
    { key: "bookingAlerts", title: "Booking activity", description: "Show alerts when a booking needs attention.", icon: Bell },
    { key: "dailySummary", title: "Daily summary", description: "Include a daily operations summary in your admin preferences.", icon: Settings2 },
    { key: "securityAlerts", title: "Security notices", description: "Keep security related alerts enabled for this device.", icon: ShieldCheck },
  ];

  return <PageChildren>{(
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900 sm:px-8">
      <div className="mx-auto max-w-4xl">
        <button
          type="button"
          onClick={() => router.push("/admin/dashboard")}
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-slate-900"
        >
          <ArrowLeft size={16} /> Dashboard
        </button>

        <header className="mb-8">
          <p className="text-xs font-extrabold uppercase tracking-[.2em] text-red-600">Admin console</p>
          <h1 className="mt-1 text-3xl font-black">Settings</h1>
          <p className="mt-2 text-sm text-slate-500">Manage your admin preferences for this browser.</p>
        </header>

        <form onSubmit={savePreferences} className="space-y-6">
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-6 py-5">
              <h2 className="font-extrabold">Notifications</h2>
              <p className="mt-1 text-sm text-slate-500">Choose which admin alerts you want enabled.</p>
            </div>
            <div className="divide-y divide-slate-100 px-6">
              {options.map(({ key, title, description, icon: Icon }) => (
                <label key={key} className="flex cursor-pointer items-center justify-between gap-4 py-5">
                  <span className="flex items-start gap-3">
                    <span className="mt-0.5 rounded-lg bg-red-50 p-2 text-red-600"><Icon size={17} /></span>
                    <span>
                      <span className="block text-sm font-bold">{title}</span>
                      <span className="mt-1 block text-sm text-slate-500">{description}</span>
                    </span>
                  </span>
                  {ready ? (
                    <input
                      type="checkbox"
                      checked={preferences[key]}
                      onChange={() => toggle(key)}
                      className="h-5 w-5 shrink-0 accent-red-600"
                    />
                  ) : (
                    <SkeletonBlock className="h-5 w-5 shrink-0 rounded-md" />
                  )}
                </label>
              ))}
            </div>
          </section>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-400">These preferences are stored locally in this browser.</p>
            <button
              type="submit"
              disabled={!ready}
              className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-red-700 disabled:cursor-wait disabled:opacity-60"
            >
              <Check size={17} /> Save settings
            </button>
          </div>
        </form>
      </div>
    </main>
  )}</PageChildren>;
}
