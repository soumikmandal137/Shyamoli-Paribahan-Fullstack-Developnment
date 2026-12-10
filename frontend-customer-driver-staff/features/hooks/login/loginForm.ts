import { LoginErrors, LoginForm } from "@/types/login";
import { useRouter } from "next/navigation";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { toast } from "@/features/notifications/toastOnce";
import { useDispatch } from "react-redux";
import * as Yup from "yup";
import { login } from "./Loginstore";
import type { AppDispatch } from "@/features/store/store";

const validationSchema: Yup.ObjectSchema<LoginForm> = Yup.object({
  email: Yup.string()
    .trim()
    .email("Please enter a valid email address")
    .required("Email address is required"),
  password: Yup.string()
    .required("Password is required")
    .min(8, "Password must be at least 8 characters"),
});

const inputClass =
  "w-full rounded-xl border bg-slate-50 py-3.5 pl-12 text-slate-900 placeholder:text-slate-400 outline-none transition focus:bg-white focus:ring-4";


  export default function useLoginForm() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<LoginErrors>({});
  const [error, setError] = useState("");
  const [bus, setBus] = useState<LoginForm>({ email: "", password: "" });


  const handleChange = async ({ target: { name, value } }: ChangeEvent<HTMLInputElement>) => {
    const updatedDoctor = { ...bus, [name]: value };
    setBus(updatedDoctor);
    setError("");

    try {
      await validationSchema.validateAt(name, updatedDoctor);
      setErrors((current) => ({ ...current, [name]: "" }));
    } catch (validationError) {
      if (validationError instanceof Yup.ValidationError) {
        setErrors((current) => ({ ...current, [name]: validationError.message }));
      }
    }
  };


   const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    setErrors({});

    try {
      const values = await validationSchema.validate(bus, { abortEarly: false });
      await dispatch(login({ email: values.email.trim(), password: values.password })).unwrap();
      sessionStorage.setItem("doctorcare-login-success", "1");
      router.push("/user/dashboard");
    } catch (submitError) {
      if (submitError instanceof Yup.ValidationError) {
        const nextErrors: LoginErrors = {};
        for (const item of submitError.inner) {
          if (item.path && item.path in bus && !nextErrors[item.path as keyof LoginForm]) {
            nextErrors[item.path as keyof LoginForm] = item.message;
          }
        }
        if (submitError.path && submitError.path in bus) {
          nextErrors[submitError.path as keyof LoginForm] ||= submitError.message;
        }
        setErrors(nextErrors);
        toast.error("Please fix the errors", { description: "Check your email and password." });
      } else {
        const apiError = submitError as { response?: { data?: { message?: string } }; message?: string } | string;
        const message = typeof apiError === "string"
          ? apiError
          : apiError.response?.data?.message || apiError.message || "Invalid email or password";
        setError(message);
        toast.error("Login failed", { description: message });
      }
    } finally {
      setLoading(false);
    }
  };

  const getInputClass = (field: keyof LoginForm, withToggle = false) =>
    `${inputClass} ${withToggle ? "pr-20" : "pr-4"} ${errors[field]
      ? "border-red-500 focus:border-red-500 focus:ring-red-100"
      : "border-slate-300 focus:border-blue-500 focus:ring-blue-100"}`;


  return{
    bus,
    errors,
    error,
    loading,
    showPassword,
    handleChange,
    handleSubmit,
    getInputClass,
    togglePassword: () => setShowPassword((visible) => !visible),

  };
  }
