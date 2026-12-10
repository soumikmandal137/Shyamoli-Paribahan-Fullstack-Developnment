
"use client";

import React, { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "@/features/notifications/toastOnce";
import { useDispatch } from "react-redux";
import { login } from "../../../../features/hooks/login/Loginstore";
import type { AppDispatch } from "@/features/store/store";
import {
  BusFront,
  Eye,
  EyeOff,
  ShieldCheck,
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("reason") === "unauthorized") {
      toast.error("This account does not have access to that dashboard. Sign in with the correct account.");
    }
  }, []);

  const [errors, setErrors] = useState({
    email: "",
    password: "",
  });

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const newErrors = {
      email: "",
      password: "",
    };

    if (!email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = "Enter a valid email address";
    }

    if (!password.trim()) {
      newErrors.password = "Password is required";
    } else if (password.length < 8) {
      newErrors.password = "Password must be at least 8 characters";
    }

    setErrors(newErrors);

    if (newErrors.email || newErrors.password) return;

    setLoading(true);

    try {
      const result = await dispatch(login({ email: email.trim(), password })).unwrap();
      const user = result.data || result.user;
      const role = String(user?.role || "").trim().toLowerCase();
      sessionStorage.setItem("bus-login-success", "1");
      toast.success("Logged in successfully.");
      const dashboardPaths: Record<string, string> = {
        staff: "/staff/dashboard",
        driver: "/driver/dashboard",
        customer: "/user/dashboard",
      };
      const dashboardPath = dashboardPaths[role];

      if (!dashboardPath) {
        toast.error("This account is not authorized to access this portal.");
        return;
      }

      router.replace(dashboardPath);
    } catch (error) {
      const apiError = error as { response?: { data?: { message?: string } }; message?: string } | string;
      const message = typeof apiError === "string"
        ? apiError
        : apiError.response?.data?.message || apiError.message || "Login failed. Please try again.";
      if (message.toLowerCase().includes("account not verified")) {
        router.push(`/verify-otp?email=${encodeURIComponent(email.trim())}`);
        return;
      }
      toast.error(message);
      setErrors((current) => ({ ...current, password: message }));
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

      {/* CENTERED LOGIN CARD */}
      <section className="relative z-10 my-auto w-full max-w-[460px] rounded-[30px] border border-white/10 bg-[#171515]/95 px-5 py-7 shadow-2xl backdrop-blur-xl sm:px-9 sm:py-10">

        {/* HEADING */}
        <div className="mb-6 text-center sm:mb-8">

          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#ed2939]/15 text-[#ff4554]">
            <BusFront size={28} />
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Log In
          </h1>

          <p className="mx-auto mt-3 max-w-[280px] text-xs leading-5 text-gray-400 sm:text-sm sm:leading-6">
            Log in to continue your seamless journey with BusGo.
          </p>

        </div>

        {/* LOGIN FORM */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-4 sm:space-y-5"
        >

          {/* EMAIL */}
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-gray-300"
            >
              Email Address
            </label>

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
              autoComplete="username"
              aria-invalid={Boolean(errors.email)}
              className={`w-full rounded-xl border bg-[#292525] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-gray-500 sm:rounded-2xl sm:px-5 sm:py-4 ${
                errors.email
                  ? "border-red-500"
                  : "border-white/5 focus:border-[#ed2939]"
              }`}
            />

            {errors.email && (
              <p className="mt-2 text-xs text-red-400">
                {errors.email}
              </p>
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
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                name="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setErrors((prev) => ({ ...prev, password: "" }));
                }}
                placeholder="Enter your password"
                autoComplete="current-password"
                aria-invalid={Boolean(errors.password)}
                className={`w-full rounded-xl border bg-[#292525] px-4 py-3.5 pr-12 text-sm text-white outline-none transition placeholder:text-gray-500 sm:rounded-2xl sm:px-5 sm:py-4 ${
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
              <p className="mt-2 text-xs text-red-400">
                {errors.password}
              </p>
            )}
          </div>

          {/* FORGOT PASSWORD */}
          <div className="flex justify-end pt-1">
            <Link
              href="/forgetpassword"
              className="text-xs text-gray-400 transition hover:text-[#ff4554] sm:text-sm"
            >
              Forgot Password?
            </Link>
          </div>

          {/* LOGIN BUTTON */}
          <button
            type="submit"
            disabled={loading}
            className="group mt-2 flex w-full items-center justify-center gap-3 rounded-full bg-[#ed2939] py-3.5 text-sm font-semibold text-white shadow-lg shadow-red-900/20 transition duration-300 hover:bg-[#d91f30] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 sm:py-4"
          >
            {loading ? "Logging in..." : "Login"}

            {!loading && (
              <BusFront
                size={19}
                className="transition-transform group-hover:translate-x-1"
              />
            )}
          </button>

        </form>

        {/* REGISTER */}
        <div className="mt-6 text-center sm:mt-7">
          <p className="text-xs text-gray-400 sm:text-sm">
            Don't have an account?{" "}
            <Link
              href="/register"
              className="font-semibold text-white underline decoration-[#ed2939] underline-offset-4 transition hover:text-[#ff4554]"
            >
              Sign Up
            </Link>
          </p>
        </div>

        {/* SECURITY */}
        <div className="mt-6 flex items-center justify-center gap-2 border-t border-white/10 pt-5 sm:mt-8 sm:pt-6">
          <ShieldCheck size={15} className="shrink-0 text-green-500" />

          <p className="text-center text-[10px] leading-4 text-gray-500 sm:text-xs">
            Your account is protected with secure authentication
          </p>
        </div>

      </section>

    </main>
  );
}
