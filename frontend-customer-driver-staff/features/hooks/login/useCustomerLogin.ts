"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { toast } from "@/features/notifications/toastOnce";
import { login } from "@/features/hooks/login/Loginstore";
import type { AppDispatch } from "@/features/store/store";

type LoginErrors = { email: string; password: string };

export default function useCustomerLogin() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<LoginErrors>({ email: "", password: "" });

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("reason") === "unauthorized") {
      toast.error("This account does not have access to that dashboard. Sign in with the correct account.");
    }
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: LoginErrors = { email: "", password: "" };

    if (!email.trim()) nextErrors.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) nextErrors.email = "Enter a valid email address";

    if (!password.trim()) nextErrors.password = "Password is required";
    else if (password.length < 8) nextErrors.password = "Password must be at least 8 characters";

    setErrors(nextErrors);
    if (nextErrors.email || nextErrors.password) return;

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
    } catch (cause) {
      const apiError = cause as { response?: { data?: { message?: string } }; message?: string } | string;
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

  const updateEmail = (value: string) => {
    setEmail(value);
    setErrors((current) => ({ ...current, email: "" }));
  };
  const updatePassword = (value: string) => {
    setPassword(value);
    setErrors((current) => ({ ...current, password: "" }));
  };

  return {
    email,
    password,
    showPassword,
    loading,
    errors,
    updateEmail,
    updatePassword,
    togglePassword: () => setShowPassword((visible) => !visible),
    handleSubmit,
  };
}
