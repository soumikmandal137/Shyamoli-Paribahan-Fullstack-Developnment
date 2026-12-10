"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { deleteCookie } from "cookies-next";
import {
  CalendarDays,
  CircleDollarSign,
  Clock3,
  Ticket,
  XCircle,
} from "lucide-react";

import axiosInstance from "@/services/axios/axiosInstance";
import EndPoints from "@/services/endPoints/endPoints";

type ApiList<T> = {
  data?: T[];
  pagination?: { page: number; limit: number; total: number; pages: number };
};

export type CustomerProfile = {
  _id?: string;
  name?: string;
  email?: string;
  phone?: string;
  profileImage?: string;
};

export type Booking = {
  _id?: string;
  bookingReference?: string;
  bookingCode?: string;
  bookingStatus?: string;
  paymentStatus?: string;
  totalAmount?: number;
  totalSeats?: number;
  seatNumbers?: string[];
  seats?: Array<{ seatNumber: string; seatType?: string; price?: number }>;
  boardingPoint?: string;
  droppingPoint?: string;
  createdAt?: string;
  cancelledAt?: string;
  tripId?: {
    _id?: string;
    departureAt?: string;
    arrivalAt?: string;
    routeId?: {
      origin?: string;
      destination?: string;
      from?: string;
      to?: string;
    };
    busId?: { name?: string; busName?: string; registrationNumber?: string };
  } | string;
};



const getList = <T,>(responseData: ApiList<T> | T[] | undefined): T[] => {
  if (Array.isArray(responseData)) return responseData;
  return Array.isArray(responseData?.data) ? responseData.data : [];
};

export default function useDashboard() {
  const router = useRouter();
  const [profile, setProfile] = useState<CustomerProfile | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [upcomingTrips, setUpcomingTrips] = useState<Booking[]>([]);
  const [cancelledTrips, setCancelledTrips] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigate = (path: string) => {
    setMobileMenuOpen(false);
    router.push(path);
  };

  const fetchDashboard = useCallback(async (showLoader = true) => {
    if (showLoader) setLoading(true);
    else setRefreshing(true);
    setError("");

    const [profileResult, bookingsResult, upcomingResult, cancelledResult] =
      await Promise.allSettled([
        axiosInstance.get(EndPoints.auth.profile),
        axiosInstance.get(EndPoints.auth.bookings),
        axiosInstance.get(EndPoints.auth.upcomingTrips),
        axiosInstance.get(EndPoints.auth.cancelledTrips),
      ]);

    if (profileResult.status === "fulfilled") {
      setProfile(profileResult.value.data?.data ?? null);
    }
    if (bookingsResult.status === "fulfilled") {
      setBookings(getList<Booking>(bookingsResult.value.data));
    }
    if (upcomingResult.status === "fulfilled") {
      setUpcomingTrips(getList<Booking>(upcomingResult.value.data));
    }
    if (cancelledResult.status === "fulfilled") {
      setCancelledTrips(getList<Booking>(cancelledResult.value.data));
    }

    const failure = [profileResult, bookingsResult, upcomingResult, cancelledResult]
      .find((result) => result.status === "rejected");
    if (failure?.status === "rejected") {
      setError(
        failure.reason?.response?.data?.message || "Unable to load dashboard data.",
      );
    }

    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    void fetchDashboard();
  }, [fetchDashboard]);

  const getId = (value: Booking | string | CustomerProfile | null | undefined) => {
    if (!value) return "";
    if (typeof value === "string") return value;
    return value._id || "";
  };

  const getStatusUI = (status?: string) => {
    const normalized = String(status || "pending").toLowerCase();
    if (normalized === "confirmed" || normalized === "completed") {
      return {
        label: normalized === "completed" ? "Completed" : "Confirmed",
        icon: Ticket,
        className: "border-emerald-200 bg-emerald-50 text-emerald-600",
      };
    }
    if (normalized === "cancelled") {
      return {
        label: "Cancelled",
        icon: XCircle,
        className: "border-red-200 bg-red-50 text-red-600",
      };
    }
    return {
      label: "Pending",
      icon: Clock3,
      className: "border-amber-200 bg-amber-50 text-amber-600",
    };
  };

  const formatDate = (value?: string) => {
    if (!value) return "-";
    const date = new Date(value);
    return Number.isNaN(date.getTime())
      ? value
      : date.toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        });
  };

  const getDate = (booking: Booking) => booking.tripId && typeof booking.tripId === "object"
    ? booking.tripId.departureAt || booking.createdAt || ""
    : booking.createdAt || "";

  const getRoute = (booking: Booking) => {
    const route = booking.tripId && typeof booking.tripId === "object"
      ? booking.tripId.routeId
      : undefined;
    return {
      from: booking.boardingPoint || route?.origin || route?.from || "-",
      to: booking.droppingPoint || route?.destination || route?.to || "-",
    };
  };

  const summary = useMemo(() => {
    const confirmedBookings = bookings.filter((booking) =>
      ["confirmed", "completed"].includes(String(booking.bookingStatus || "").toLowerCase()),
    );
    return {
      bookingCount: bookings.length,
      upcomingCount: upcomingTrips.length,
      cancelledCount: cancelledTrips.length,
      totalSpent: confirmedBookings.reduce(
        (total, booking) => total + (Number(booking.totalAmount) || 0),
        0,
      ),
    };
  }, [bookings, upcomingTrips, cancelledTrips]);

  const stats = [
    { title: "Total Bookings", value: summary.bookingCount, icon: Ticket, bg: "bg-blue-50", color: "text-blue-600" },
    { title: "Upcoming Trips", value: summary.upcomingCount, icon: CalendarDays, bg: "bg-cyan-50", color: "text-cyan-600" },
    { title: "Cancelled Trips", value: summary.cancelledCount, icon: XCircle, bg: "bg-red-50", color: "text-red-600" },
    {
      title: "Total Spent",
      value: new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(summary.totalSpent),
      icon: CircleDollarSign,
      bg: "bg-green-50",
      color: "text-green-600",
    },
  ];

  const handleLogout = () => {
    deleteCookie("token");
    deleteCookie("refresh-token");
    ["token", "refresh-token", "isLoggedIn", "userId"].forEach((key) =>
      localStorage.removeItem(key),
    );
    window.dispatchEvent(new Event("authChange"));
    router.replace("/login");
  };

  return {
    profile,
    bookings,
    appointments: bookings,
    upcomingTrips,
    cancelledTrips,
    loading,
    refreshing,
    error,
    mobileMenuOpen,
    setMobileMenuOpen,
    navigate,
    fetchDashboard,
    fetchBookings: fetchDashboard,
    handleLogout,
    stats,
    summary,
    getId,
    getStatusUI,
    formatDate,
    getDate,
    getRoute,
  };
}
