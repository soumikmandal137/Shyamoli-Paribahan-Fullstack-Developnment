"use client";

import { useCallback, useEffect, useState } from "react";
import axiosInstance from "@/services/axios/axiosInstance";
import type { AdminDashboardData } from "@/types/domain";
export type { AdminDashboardData } from "@/types/domain";

export default function useAdminDashboardData() {
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await axiosInstance.get("/api/v1/admin/dashboard");
      setData(response.data?.data ?? null);
    } catch (cause) {
      const message = (cause as { response?: { data?: { message?: string } } }).response?.data?.message;
      setError(message || "Dashboard data could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  return { data, loading, error, refresh };
}
