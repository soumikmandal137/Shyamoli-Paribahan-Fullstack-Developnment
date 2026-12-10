"use client";

import { useCallback, useEffect, useState } from "react";
import axiosInstance from "@/services/axios/axiosInstance";

export type AdminDashboardData = {
  totalBookings: number;
  totalBookedSeats: number;
  totalRevenue: number;
  dailyBookings: number;
  monthlyRevenue: number;
  monthlyPayments: number;
  totalBuses: number;
  totalRoutes: number;
  totalCustomers: number;
  tripStats: { _id?: string; count: number }[];
  recentBookings: { _id: string; bookingReference?: string; bookingStatus?: string; totalAmount?: number; createdAt?: string; userId?: { name?: string; email?: string } }[];
  topRoutes: { source?: string; destination?: string; bookings?: number; revenue?: number }[];
};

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
