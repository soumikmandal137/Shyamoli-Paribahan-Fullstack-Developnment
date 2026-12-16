"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { toast } from "@/features/notifications/toastOnce";
import axiosInstance from "@/services/axios/axiosInstance";
import EndPoints from "@/services/endPoints/endPoints";

type RegisterErrors = {
  name: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
};

const emptyErrors = (): RegisterErrors => ({
  name: "", email: "", phone: "", password: "", confirmPassword: "",
});

export default function useCustomerRegister() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<RegisterErrors>(emptyErrors);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = emptyErrors();

    if (!name.trim()) nextErrors.name = "Full name is required";
    else if (name.trim().length < 3) nextErrors.name = "Name must be at least 3 characters";
    if (!email.trim()) nextErrors.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) nextErrors.email = "Enter a valid email address";
    if (!phone.trim()) nextErrors.phone = "Phone number is required";
    else if (!/^[6-9]\d{9}$/.test(phone)) nextErrors.phone = "Enter a valid 10-digit phone number";
    if (!password.trim()) nextErrors.password = "Password is required";
    else if (password.length < 8) nextErrors.password = "Password must be at least 8 characters";
    if (!confirmPassword.trim()) nextErrors.confirmPassword = "Please confirm your password";
    else if (password !== confirmPassword) nextErrors.confirmPassword = "Passwords do not match";

    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;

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
    } catch (cause) {
      const responseMessage = axios.isAxiosError(cause)
        ? cause.response?.data?.message as string | undefined
        : undefined;
      const message = responseMessage?.includes("include uppercase, lowercase")
        ? "Registration failed. Please check your details and try again."
        : responseMessage || (cause instanceof Error ? cause.message : undefined);
      toast.error(message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const clearError = (field: keyof RegisterErrors) =>
    setErrors((current) => ({ ...current, [field]: "" }));

  return {
    name, email, phone, password, confirmPassword,
    showPassword, showConfirmPassword, loading, errors,
    updateName: (value: string) => { setName(value); clearError("name"); },
    updateEmail: (value: string) => { setEmail(value); clearError("email"); },
    updatePhone: (value: string) => { setPhone(value); clearError("phone"); },
    updatePassword: (value: string) => { setPassword(value); clearError("password"); },
    updateConfirmPassword: (value: string) => {
      setConfirmPassword(value);
      clearError("confirmPassword");
    },
    togglePassword: () => setShowPassword((visible) => !visible),
    toggleConfirmPassword: () => setShowConfirmPassword((visible) => !visible),
    handleSubmit,
  };
}
