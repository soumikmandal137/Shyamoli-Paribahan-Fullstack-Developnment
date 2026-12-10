
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  User,
  Mail,
  Phone,
  Camera,
  Edit,
  Save,
  X,
  ShieldCheck,
  BusFront,
  ArrowLeft,
  Lock,
  ChevronRight,
} from "lucide-react";
import { toast } from "@/features/notifications/toastOnce";
import axiosInstance from "@/services/axios/axiosInstance";
import PageSkeleton from "@/components/PageSkeleton";
import EndPoints from "@/services/endPoints/endPoints";

type Profile = {
  name: string;
  email: string;
  phone: string;
  profileImage?: string | null;
};

const emptyProfile: Profile = { name: "", email: "", phone: "" };

export default function MyProfilePage() {
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState<Profile>(emptyProfile);
  const [originalProfile, setOriginalProfile] = useState<Profile>(emptyProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    axiosInstance.get(EndPoints.auth.profile)
      .then(({ data }) => {
        const user = data?.data;
        if (!active || !user) return;
        const loadedProfile: Profile = {
          name: user.name || "",
          email: user.email || "",
          phone: user.phone || "",
          profileImage: user.profileImage || null,
        };
        setProfile(loadedProfile);
        setOriginalProfile(loadedProfile);
      })
      .catch((error: { response?: { data?: { message?: string } }; message?: string }) => {
        if (active) toast.error(error.response?.data?.message || error.message || "Could not load your profile.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value,
    });
  };

  const handleSave = async () => {
    if (!profile.name.trim()) {
      toast.error("Name is required.");
      return;
    }
    setSaving(true);
    try {
      const { data } = await axiosInstance.patch(EndPoints.auth.profile, {
        name: profile.name.trim(),
        phone: profile.phone.trim(),
      });
      const user = data?.data;
      const savedProfile: Profile = {
        name: user?.name ?? profile.name.trim(),
        email: user?.email ?? profile.email,
        phone: user?.phone ?? profile.phone.trim(),
        profileImage: user?.profileImage ?? profile.profileImage,
      };
      setProfile(savedProfile);
      setOriginalProfile(savedProfile);
      setIsEditing(false);
      toast.success("Profile updated successfully.");
    } catch (error) {
      const apiError = error as { response?: { data?: { message?: string } }; message?: string };
      toast.error(apiError.response?.data?.message || apiError.message || "Could not save your profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setProfile(originalProfile);
    setIsEditing(false);
  };

  const inputClass =
    "w-full rounded-xl border border-red-100 bg-white px-4 py-3 text-sm font-medium text-slate-800 outline-none transition focus:border-red-500 focus:ring-4 focus:ring-red-100 disabled:bg-slate-50 disabled:text-slate-600";

  if (loading) return <PageSkeleton rows={2} />;

  return (
    <div className="min-h-screen bg-[#fff5f5] text-slate-800">

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-red-100 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">

          <Link href="/" className="flex items-center gap-3">
            <div className="rounded-xl bg-red-600 p-2.5 text-white shadow-sm">
              <BusFront size={24} />
            </div>

            <span className="text-xl font-extrabold tracking-tight text-slate-900">
              Express<span className="text-red-600">Line</span>
            </span>
          </Link>

          <Link
            href="/user/dashboard"
            className="flex items-center gap-2 rounded-xl border border-red-100 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-red-300 hover:bg-red-50 hover:text-red-600"
          >
            <ArrowLeft size={17} />
            <span className="hidden sm:inline">Back to Dashboard</span>
          </Link>

        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-10">

        {/* Page Heading */}
        <div className="mb-8">
          <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-red-600">
            <span className="h-2 w-2 rounded-full bg-red-600" />
            Account Settings
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
            My Profile
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage your personal information and account settings.
          </p>
        </div>

        <div className="grid gap-7 lg:grid-cols-3">

          {/* Profile Card */}
          <div className="h-fit overflow-hidden rounded-2xl border border-red-100 bg-white shadow-sm">

            {/* Banner */}
            <div className="relative h-32 overflow-hidden bg-gradient-to-r from-red-900 via-red-700 to-red-500">
              <div className="absolute -right-8 -top-16 h-48 w-48 rounded-full border-[25px] border-white/10" />
              <div className="absolute -bottom-16 -left-10 h-40 w-40 rounded-full bg-red-400/20 blur-2xl" />

              <div className="absolute left-6 top-5 flex items-center gap-2 text-xs font-bold tracking-wider text-red-100">
                <ShieldCheck size={16} />
                EXPRESSLINE MEMBER
              </div>
            </div>

            <div className="relative -mt-14 px-6 pb-7 text-center">

              {/* Avatar */}
              <div className="relative mx-auto mb-4 flex h-28 w-28 items-center justify-center rounded-full border-4 border-white bg-red-100 text-4xl font-extrabold text-red-700 shadow-md">
                {profile.name
                  .split(" ")
                  .map((word) => word[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}

                <button
                  type="button"
                  title="Change profile picture"
                  className="absolute bottom-0 right-0 rounded-full border-2 border-white bg-red-600 p-2 text-white shadow transition hover:bg-red-700"
                >
                  <Camera size={16} />
                </button>
              </div>

              <h2 className="text-xl font-bold text-slate-900">
                {profile.name}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {profile.email}
              </p>

              <div className="mt-4 flex justify-center">
                <span className="flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700">
                  <ShieldCheck size={14} />
                  Verified Account
                </span>
              </div>

              <div className="my-6 border-t border-red-50" />

              {/* Contact Details */}
              <div className="space-y-5 text-left">

                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-red-50 p-3 text-red-600">
                    <Phone size={19} />
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-400">
                      Phone Number
                    </p>
                    <p className="break-all text-sm font-bold text-slate-700">{profile.phone || "Not provided"}</p>
                  </div>
                </div>

              </div>

              {/* Travel Card */}
              <div className="mt-7 rounded-xl bg-gradient-to-r from-red-800 to-red-600 p-4 text-left shadow-sm">
                <div className="flex items-center gap-2 text-white">
                  <BusFront size={20} />
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Travel with ExpressLine
                  </span>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-red-100">
                  Your journey, your comfort. Manage your account and enjoy
                  a smoother booking experience.
                </p>
              </div>

            </div>
          </div>

          {/* Personal Information */}
          <div className="lg:col-span-2">

            <div className="rounded-2xl border border-red-100 bg-white p-6 shadow-sm sm:p-8">

              {/* Section Header */}
              <div className="mb-7 flex flex-wrap items-center justify-between gap-4">

                <div>
                  <h2 className="text-xl font-extrabold text-slate-900">
                    Personal Information
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Update your personal details.
                  </p>
                </div>

                {!isEditing ? (
                  <button
                    onClick={() => setIsEditing(true)}
                    disabled={loading}
                    className="flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700"
                  >
                    <Edit size={16} />
                    Edit Profile
                  </button>
                ) : (
                  <div className="flex gap-2">

                    <button
                      onClick={handleSave}
                      disabled={saving || loading}
                      className="flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <Save size={16} />
                      {saving ? "Saving..." : "Save"}
                    </button>

                    <button
                      onClick={handleCancel}
                      className="flex items-center gap-2 rounded-xl border border-red-100 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-red-50"
                    >
                      <X size={16} />
                      Cancel
                    </button>

                  </div>
                )}

              </div>

              <div className="mb-7 border-t border-red-50" />

              {/* Form Fields */}
              <div className="grid gap-6 sm:grid-cols-2">

                {/* Full Name */}
                <div>
                  <label className="mb-2 block text-sm font-bold text-slate-700">
                    Full Name
                  </label>

                  <div className="relative">
                    <User className="absolute left-3 top-3.5 text-red-400" size={18} />

                    <input
                      name="name"
                      value={profile.name}
                      onChange={handleChange}
                      disabled={!isEditing}
                      className={`${inputClass} pl-10`}
                    />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label className="mb-2 block text-sm font-bold text-slate-700">
                    Email Address
                  </label>

                  <div className="relative">
                    <Mail className="absolute left-3 top-3.5 text-red-400" size={18} />

                    <input
                      name="email"
                      type="email"
                      value={profile.email}
                      readOnly
                      disabled
                      className={`${inputClass} pl-10`}
                    />
                  </div>
                </div>

                {/* Phone */}
                <div>
                  <label className="mb-2 block text-sm font-bold text-slate-700">
                    Phone Number
                  </label>

                  <div className="relative">
                    <Phone className="absolute left-3 top-3.5 text-red-400" size={18} />

                    <input
                      name="phone"
                      value={profile.phone}
                      onChange={handleChange}
                      disabled={!isEditing}
                      className={`${inputClass} pl-10`}
                    />
                  </div>
                </div>

              </div>

              {/* Account Security */}
              <div className="mt-9 border-t border-red-50 pt-7">

                <h3 className="mb-5 text-lg font-extrabold text-slate-900">
                  Account Security
                </h3>

                <Link
                  href="/updatepassword"
                  className="group flex items-center justify-between rounded-xl border border-red-100 p-4 transition hover:border-red-300 hover:bg-red-50/50"
                >
                  <div className="flex items-center gap-3">

                    <div className="rounded-xl bg-red-50 p-3 text-red-600 transition group-hover:bg-red-100">
                      <Lock size={19} />
                    </div>

                    <div>
                      <p className="text-sm font-bold text-slate-800">
                        Change Password
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        Update your account password.
                      </p>
                    </div>

                  </div>

                  <ChevronRight
                    className="text-slate-400 transition group-hover:translate-x-1 group-hover:text-red-600"
                    size={20}
                  />
                </Link>

              </div>

            </div>
          </div>

        </div>

        {/* Footer */}
        <p className="mt-8 text-center text-xs font-medium text-slate-400">
          © 2026 ExpressLine. All rights reserved.
        </p>

      </main>
    </div>
  );
}
