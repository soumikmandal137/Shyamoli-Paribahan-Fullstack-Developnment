"use client";

import { useEffect, useState } from "react";
import { getCookie } from "cookies-next";
import axiosInstance from "@/services/axios/axiosInstance";
import { sharedRequest } from "@/features/dashboard/sharedRequest";

type Trip = {
  departureAt?: string;
  departureDate?: string;
  departureTime?: string;
  routeId?: { sourceCity?: string; destinationCity?: string };
  busId?: { busName?: string; busNumber?: string };
};
export type TicketBooking = {
  _id: string;
  bookingReference?: string;
  bookingStatus?: string;
  paymentStatus?: string;
  totalAmount?: number;
  seatNumbers?: string[];
  seats?: Array<{ seatNumber?: string }>;
  tripId?: string | Trip;
};

export const getTicketTrip = (booking: TicketBooking) =>
  typeof booking.tripId === "object" ? booking.tripId : undefined;

export default function useViewTickets() {
  const [bookings, setBookings] = useState<TicketBooking[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [needsSignIn, setNeedsSignIn] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    setNeedsSignIn(false);
    const tokenKey = getCookie("token") || "anonymous";
    sharedRequest(`viewtickets:bookings:${tokenKey}:page:${page}`, () =>
      axiosInstance.get("/api/v1/customer/bookings", { params: { page, limit: 10 } }),
    )
      .then((response) => {
        if (!active) return;
        const data = response.data;
        setBookings(Array.isArray(data?.data) ? data.data : []);
        setPages(Math.max(1, Number(data?.pagination?.pages) || 1));
        setTotal(Number(data?.pagination?.total) || 0);
      })
      .catch((cause: { response?: { status?: number; data?: { message?: string } | string }; message?: string }) => {
        if (!active) return;
        const status = cause.response?.status;
        const responseData = cause.response?.data;
        setNeedsSignIn(status === 401 || status === 403);
        setError(status === 429
          ? "Too many requests were made recently. Please wait up to 15 minutes, then try again."
          : typeof responseData === "string"
            ? responseData
            : responseData?.message || cause.message || "Your tickets could not be loaded.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [page]);

  useEffect(() => {
    if (page > pages) setPage(pages);
  }, [page, pages]);

  return { bookings, page, pages, total, loading, error, needsSignIn, setPage };
}
