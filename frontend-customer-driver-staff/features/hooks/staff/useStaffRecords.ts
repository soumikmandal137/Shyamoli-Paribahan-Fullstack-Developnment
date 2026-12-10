"use client";

import { useCallback, useEffect, useState } from "react";
import axiosInstance from "@/services/axios/axiosInstance";
import type { Booking, Payment, StaffDataResponse } from "@/types/staff";

const itemsFrom = <T,>(response: StaffDataResponse<T>) => response.data?.data || [];

export default function useStaffRecords(statusFilter: string) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadBookings = useCallback(async () => {
    const response = await axiosInstance.get("/api/v1/admin/bookings", {
      params: { page: 1, limit: 100, ...(statusFilter ? { status: statusFilter } : {}) },
    });
    setBookings(itemsFrom<Booking>(response));
  }, [statusFilter]);

  const loadPayments = useCallback(async () => {
    const response = await axiosInstance.get("/api/v1/admin/payments", {
      params: { page: 1, limit: 100 },
    });
    setPayments(itemsFrom<Payment>(response));
  }, []);

  const loadData = useCallback(async () => {
    setError("");
    setLoading(true);
    try {
      await Promise.all([loadBookings(), loadPayments()]);
    } catch (cause) {
      const apiError = cause as { response?: { data?: { message?: string } }; message?: string };
      setError(apiError.response?.data?.message || apiError.message || "Could not load staff operations.");
    } finally {
      setLoading(false);
    }
  }, [loadBookings, loadPayments]);

  useEffect(() => { void loadData(); }, [loadData]);

  return { bookings, payments, loading, setLoading, error, setError, loadBookings, loadData };
}
