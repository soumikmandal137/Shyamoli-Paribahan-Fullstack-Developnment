"use client";

import { useEffect, useState, type ChangeEvent } from "react";
import { toast } from "@/features/notifications/toastOnce";
import axiosInstance from "@/services/axios/axiosInstance";
import EndPoints from "@/services/endPoints/endPoints";

export type Profile = { name: string; email: string; phone: string; profileImage?: string | null };
const emptyProfile: Profile = { name: "", email: "", phone: "" };

export default function useMyProfile() {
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
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = event.target;
    setProfile((current) => ({ ...current, [name]: value }));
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
    } catch (cause) {
      const apiError = cause as { response?: { data?: { message?: string } }; message?: string };
      toast.error(apiError.response?.data?.message || apiError.message || "Could not save your profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setProfile(originalProfile);
    setIsEditing(false);
  };

  return { isEditing, setIsEditing, profile, loading, saving, handleChange, handleSave, handleCancel };
}
