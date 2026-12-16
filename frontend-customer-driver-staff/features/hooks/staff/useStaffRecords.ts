"use client";

import { useCallback, useEffect, useState } from "react";
import axiosInstance from "@/services/axios/axiosInstance";
import { STAFF_PAGE_SIZE, type Booking, type Payment, type StaffDataResponse } from "@/types/staff";

const itemsFrom = <T,>(response: StaffDataResponse<T>) => response.data?.data || [];

export default function useStaffRecords(statusFilter: string) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [bookingPage, setBookingPage] = useState(1);
  const [bookingPages, setBookingPages] = useState(1);
  const [bookingTotal, setBookingTotal] = useState(0);
  const [paymentPage, setPaymentPage] = useState(1);
  const [paymentPages, setPaymentPages] = useState(1);
  const [paymentTotal, setPaymentTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadBookings = useCallback(async () => {
    const response = await axiosInstance.get("/api/v1/admin/bookings", {
      params: {
        page: bookingPage,
        limit: STAFF_PAGE_SIZE,
        ...(statusFilter ? { status: statusFilter } : {}),
      },
    });
    setBookings(itemsFrom<Booking>(response));
    setBookingPages(Math.max(1, Number(response.data?.pagination?.pages) || 1));
    setBookingTotal(Number(response.data?.pagination?.total) || 0);
  }, [bookingPage, statusFilter]);

  const loadPayments = useCallback(async () => {
    const response = await axiosInstance.get("/api/v1/admin/payments", {
      params: { page: paymentPage, limit: STAFF_PAGE_SIZE },
    });
    setPayments(itemsFrom<Payment>(response));
    setPaymentPages(Math.max(1, Number(response.data?.pagination?.pages) || 1));
    setPaymentTotal(Number(response.data?.pagination?.total) || 0);
  }, [paymentPage]);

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

  useEffect(() => {
    queueMicrotask(() => void loadData());
  }, [loadData]);

  return {
    bookings,
    payments,
    bookingPage,
    setBookingPage,
    bookingPages,
    bookingTotal,
    paymentPage,
    setPaymentPage,
    paymentPages,
    paymentTotal,
    loading,
    setLoading,
    error,
    setError,
    loadBookings,
    loadData,
  };
}
