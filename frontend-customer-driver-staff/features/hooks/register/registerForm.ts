import { BusForm,  RegisterFormErrors as FormErrors } from "@/types/register";
import { useRouter } from 'next/navigation';
import React, { useState,type ChangeEvent,type FormEvent  } from 'react'
import { useDispatch, useSelector } from "react-redux";
import * as yup from "yup";
import { registerUser, setBus } from "./RegisterStore";
import type { AppDispatch, RootState } from "@/features/store/store";
import { toast } from "@/features/notifications/toastOnce";


    const busschemayup: yup.ObjectSchema<BusForm>= yup.object({
          first_name: yup
    .string()
    .trim()
    .required("First name is required.")
    .min(2, "First name must be at least 2 characters.")
    .max(50, "First name must not exceed 50 characters.")
    .matches(/^[A-Za-z\s]+$/, "First name can contain only letters."),
      last_name: yup
    .string()
    .trim()
    .required("Last name is required.")
    .min(2, "Last name must be at least 2 characters.")
    .max(50, "Last name must not exceed 50 characters.")
    .matches(/^[A-Za-z\s]+$/, "Last name can contain only letters."),
      email: yup
    .string()
    .trim()
    .required("Email address is required.")
    .email("Please enter a valid email address."),
      address: yup
    .string()
    .trim()
    .required("Address is required.")
    .max(250, "Address must not exceed 250 characters."),
  password: yup
    .string()
    .required("Password is required.")
    .min(8, "Password must be at least 8 characters.")
    .max(50, "Password must not exceed 50 characters."),
  confirm_password: yup
    .string()
    .required("Please confirm your password.")
    .oneOf([yup.ref("password")], "Passwords do not match."),
    });

export default function useRegisterForm() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const { bus, loading, error } = useSelector((state: RootState) => state.register);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [termsAccepted, setTermsAccepted] = useState(false);


    const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = event.target;
    dispatch(setBus({ name, value }));
    setFormErrors((current) => ({
      ...current,
      [name]: undefined,
      ...(name === "password" || name === "confirm_password"
        ? { password: undefined, confirm_password: undefined }
        : {}),
    }));
  };



   const handleTermsChange = (event: ChangeEvent<HTMLInputElement>) => {
    const accepted = event.target.checked;
    setTermsAccepted(accepted);
    if (accepted) {
      setFormErrors((current) => ({ ...current, terms: undefined }));
    }
  };



   const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormErrors({});

    try {
      await busschemayup.validate(bus, { abortEarly: false });
      if (!termsAccepted) {
        setFormErrors({
          terms: "You must agree to the Terms & Conditions and Privacy Policy.",
        });
        return;
      }

      const result = await dispatch(registerUser()).unwrap();
      if (!result.success) {
        setFormErrors({ email: result.error || "Registration failed. Please try again." });
        return;
      }
      toast.success("Registration successful. You can now log in.");
      router.push("/login");
    } catch (submitError) {
      if (submitError instanceof yup.ValidationError) {
        const errors: FormErrors = {};
        for (const validationError of submitError.inner) {
          const field = validationError.path as keyof FormErrors | undefined;
          if (field && !errors[field]) errors[field] = validationError.message;
        }
        setFormErrors(errors);
        return;
      }

      setFormErrors({
        email:
          submitError instanceof Error
            ? submitError.message
            : "Something went wrong during registration.",
      });
    }
  };

  return {
bus,
    loading,
    error,
    formErrors,
    termsAccepted,
    showPassword,
    setShowPassword,
    showConfirmPassword,
    setShowConfirmPassword,
    handleChange,
    handleTermsChange,
    handleSubmit,
  }
}
