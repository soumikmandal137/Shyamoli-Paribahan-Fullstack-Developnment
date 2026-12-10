
"use client";

import React, { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "@/features/notifications/toastOnce";
import axios from "axios";
import axiosInstance from "../../../../services/axios/axiosInstance";
import EndPoints from "../../../../services/endPoints/endPoints";
import {
  BusFront,
  Eye,
  EyeOff,
  ArrowLeft,
  ShieldCheck,
  User,
  Mail,
  Phone,
  Lock,
  UserPlus,
} from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [errors, setErrors] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const newErrors = {
      name: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
    };

    if (!name.trim()) {
      newErrors.name = "Full name is required";
    } else if (name.trim().length < 3) {
      newErrors.name = "Name must be at least 3 characters";
    }

    if (!email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = "Enter a valid email address";
    }

    if (!phone.trim()) {
      newErrors.phone = "Phone number is required";
    } else if (!/^[6-9]\d{9}$/.test(phone)) {
      newErrors.phone = "Enter a valid 10-digit phone number";
    }

    if (!password.trim()) {
      newErrors.password = "Password is required";
    } else if (password.length < 8) {
      newErrors.password = "Password must be at least 8 characters";
    }

    if (!confirmPassword.trim()) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);

    if (Object.values(newErrors).some(Boolean)) return;

    setLoading(true);

    try {
      const response = await axiosInstance.post(EndPoints.auth.register, {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
      });
      if (!response.data?.success) {
        throw new Error(response.data?.message || "Registration failed. Please try again.");
      }
      toast.success("Account created. Check your email for the verification code.");
      router.push(`/verify-otp?email=${encodeURIComponent(email.trim())}`);
    } catch (error) {
      const responseMessage = axios.isAxiosError(error)
        ? error.response?.data?.message as string | undefined
        : undefined;
      const message = responseMessage?.includes("include uppercase, lowercase")
        ? "Registration failed. Please check your details and try again."
        : responseMessage || (error instanceof Error ? error.message : undefined);
      toast.error(message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-dvh w-full items-center justify-center overflow-x-hidden bg-[#111111] px-4 py-24 sm:px-6">

      {/* BACKGROUND IMAGE */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?q=85&w=2000&auto=format&fit=crop')",
        }}
      />

      {/* DARK OVERLAY */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/50 to-black/90" />

      {/* TOP NAVIGATION */}
      <div className="absolute left-0 right-0 top-0 z-20 flex items-center justify-between px-4 py-5 sm:px-8 sm:py-7 lg:px-12">

        <Link
          href="/"
          aria-label="Go back home"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-md transition hover:bg-black/70 sm:h-12 sm:w-12"
        >
          <ArrowLeft size={21} />
        </Link>

        <Link href="/" className="flex items-center gap-2 text-white">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#ed2939] sm:h-10 sm:w-10">
            <BusFront size={22} />
          </div>

          <span className="text-xl font-extrabold tracking-tight sm:text-2xl">
            BusGo
          </span>
        </Link>

        <div className="w-10 sm:w-12" />
      </div>

      {/* REGISTRATION CARD */}
      <section className="relative z-10 my-auto w-full max-w-[460px] rounded-[30px] border border-white/10 bg-[#171515]/95 px-5 py-7 shadow-2xl backdrop-blur-xl sm:px-9 sm:py-9">

        {/* HEADING */}
        <div className="mb-6 text-center">

          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#ed2939]/15 text-[#ff4554]">
            <UserPlus size={28} />
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Create Account
          </h1>

          <p className="mx-auto mt-3 max-w-[280px] text-xs leading-5 text-gray-400 sm:text-sm sm:leading-6">
            Join BusGo and make your next journey easier and more comfortable.
          </p>

        </div>

        {/* REGISTRATION FORM */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-4"
        >

          {/* FULL NAME */}
          <div>
            <label
              htmlFor="name"
              className="mb-2 block text-sm font-medium text-gray-300"
            >
              Full Name
            </label>

            <div className="relative">
              <User
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
              />

              <input
                id="name"
                type="text"
                name="name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setErrors((prev) => ({ ...prev, name: "" }));
                }}
                placeholder="Enter your full name"
                autoComplete="name"
                aria-invalid={Boolean(errors.name)}
                className={`w-full rounded-xl border bg-[#292525] py-3.5 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-gray-500 sm:rounded-2xl ${
                  errors.name
                    ? "border-red-500"
                    : "border-white/5 focus:border-[#ed2939]"
                }`}
              />
            </div>

            {errors.name && (
              <p className="mt-2 text-xs text-red-400">{errors.name}</p>
            )}
          </div>

          {/* EMAIL */}
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-gray-300"
            >
              Email Address
            </label>

            <div className="relative">
              <Mail
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
              />

              <input
                id="email"
                type="email"
                name="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setErrors((prev) => ({ ...prev, email: "" }));
                }}
                placeholder="Enter your email"
                autoComplete="email"
                aria-invalid={Boolean(errors.email)}
                className={`w-full rounded-xl border bg-[#292525] py-3.5 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-gray-500 sm:rounded-2xl ${
                  errors.email
                    ? "border-red-500"
                    : "border-white/5 focus:border-[#ed2939]"
                }`}
              />
            </div>

            {errors.email && (
              <p className="mt-2 text-xs text-red-400">{errors.email}</p>
            )}
          </div>

          {/* PHONE NUMBER */}
          <div>
            <label
              htmlFor="phone"
              className="mb-2 block text-sm font-medium text-gray-300"
            >
              Phone Number
            </label>

            <div className="relative">
              <Phone
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
              />

              <input
                id="phone"
                type="tel"
                name="phone"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value.replace(/\D/g, "").slice(0, 10));
                  setErrors((prev) => ({ ...prev, phone: "" }));
                }}
                placeholder="Enter 10-digit phone number"
                autoComplete="tel"
                maxLength={10}
                aria-invalid={Boolean(errors.phone)}
                className={`w-full rounded-xl border bg-[#292525] py-3.5 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-gray-500 sm:rounded-2xl ${
                  errors.phone
                    ? "border-red-500"
                    : "border-white/5 focus:border-[#ed2939]"
                }`}
              />
            </div>

            {errors.phone && (
              <p className="mt-2 text-xs text-red-400">{errors.phone}</p>
            )}
          </div>

          {/* PASSWORD */}
          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-medium text-gray-300"
            >
              Password
            </label>

            <div className="relative">
              <Lock
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
              />

              <input
                id="password"
                type={showPassword ? "text" : "password"}
                name="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setErrors((prev) => ({ ...prev, password: "" }));
                }}
                placeholder="Create a password"
                autoComplete="new-password"
                aria-invalid={Boolean(errors.password)}
                className={`w-full rounded-xl border bg-[#292525] py-3.5 pl-11 pr-12 text-sm text-white outline-none transition placeholder:text-gray-500 sm:rounded-2xl ${
                  errors.password
                    ? "border-red-500"
                    : "border-white/5 focus:border-[#ed2939]"
                }`}
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-white"
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>

            {errors.password && (
              <p className="mt-2 text-xs text-red-400">{errors.password}</p>
            )}
          </div>

          {/* CONFIRM PASSWORD */}
          <div>
            <label
              htmlFor="confirmPassword"
              className="mb-2 block text-sm font-medium text-gray-300"
            >
              Confirm Password
            </label>

            <div className="relative">
              <Lock
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
              />

              <input
                id="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  setErrors((prev) => ({
                    ...prev,
                    confirmPassword: "",
                  }));
                }}
                placeholder="Confirm your password"
                autoComplete="new-password"
                aria-invalid={Boolean(errors.confirmPassword)}
                className={`w-full rounded-xl border bg-[#292525] py-3.5 pl-11 pr-12 text-sm text-white outline-none transition placeholder:text-gray-500 sm:rounded-2xl ${
                  errors.confirmPassword
                    ? "border-red-500"
                    : "border-white/5 focus:border-[#ed2939]"
                }`}
              />

              <button
                type="button"
                onClick={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
                aria-label={
                  showConfirmPassword ? "Hide password" : "Show password"
                }
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-white"
              >
                {showConfirmPassword ? (
                  <EyeOff size={19} />
                ) : (
                  <Eye size={19} />
                )}
              </button>
            </div>

            {errors.confirmPassword && (
              <p className="mt-2 text-xs text-red-400">
                {errors.confirmPassword}
              </p>
            )}
          </div>

          {/* REGISTER BUTTON */}
          <button
            type="submit"
            disabled={loading}
            className="group mt-2 flex w-full items-center justify-center gap-3 rounded-full bg-[#ed2939] py-3.5 text-sm font-semibold text-white shadow-lg shadow-red-900/20 transition duration-300 hover:bg-[#d91f30] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 sm:py-4"
          >
            {loading ? "Creating Account..." : "Create Account"}

            {!loading && (
              <UserPlus
                size={19}
                className="transition-transform group-hover:translate-x-1"
              />
            )}
          </button>

        </form>

        {/* LOGIN LINK */}
        <div className="mt-6 text-center">
          <p className="text-xs text-gray-400 sm:text-sm">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-white underline decoration-[#ed2939] underline-offset-4 transition hover:text-[#ff4554]"
            >
              Log In
            </Link>
          </p>
        </div>

        {/* SECURITY */}
        <div className="mt-6 flex items-center justify-center gap-2 border-t border-white/10 pt-5">
          <ShieldCheck size={15} className="shrink-0 text-green-500" />

          <p className="text-center text-[10px] leading-4 text-gray-500 sm:text-xs">
            Your personal information is protected with secure authentication
          </p>
        </div>

      </section>
    </main>
  );
}
