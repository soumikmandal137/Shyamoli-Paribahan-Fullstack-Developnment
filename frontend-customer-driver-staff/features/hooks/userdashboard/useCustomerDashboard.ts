"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getCookie } from "cookies-next";
import axiosInstance from "@/services/axios/axiosInstance";
import { sharedRequest } from "@/features/dashboard/sharedRequest";

type BookingTrip = {
  _id?: string;
  routeId?: string | { _id?: string; sourceCity?: string; destinationCity?: string };
  busId?: string | { _id?: string; busName?: string; busNumber?: string; busType?: string };
  departureAt?: string;
  departureDate?: string;
  departureTime?: string;
  arrivalAt?: string;
  arrivalTime?: string;
};
type CustomerBooking = {
  _id: string;
  bookingReference?: string;
  bookingStatus?: string;
  paymentStatus?: string;
  totalAmount?: number;
  totalSeats?: number;
  seatNumbers?: string[];
  seats?: Array<{ seatNumber?: string }>;
  boardingPoint?: string;
  droppingPoint?: string;
  expiresAt?: string;
  tripId?: string | BookingTrip;
};
type JourneyDetails = {
  booking: CustomerBooking;
  trip: BookingTrip;
  route?: { sourceCity?: string; destinationCity?: string };
  bus?: { busName?: string; busNumber?: string; busType?: string };
};
type ApiError = { response?: { status?: number; data?: { message?: string } | string }; message?: string };

const getLocalDate = () => {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 10);
};

export default function useCustomerDashboard() {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [from, setFrom] = useState("Kolkata");
  const [to, setTo] = useState("Digha");
  const [today, setToday] = useState("");
  const [journeyDate, setJourneyDate] = useState("");
  const [passengers, setPassengers] = useState("1 Passenger");
  const [upcomingJourney, setUpcomingJourney] = useState<JourneyDetails | null>(null);
  const [journeyLoading, setJourneyLoading] = useState(true);
  const [journeyError, setJourneyError] = useState("");

  useEffect(() => {
    const currentDate = getLocalDate();
    setToday(currentDate);
    setJourneyDate((value) => value || currentDate);
    let active = true;

    const loadUpcomingJourney = async () => {
      setJourneyLoading(true);
      setJourneyError("");
      try {
        const token = getCookie("token");
        const response = await sharedRequest(`dashboard:bookings:${token || "anonymous"}`, () =>
          axiosInstance.get("/api/v1/customer/bookings", { params: { page: 1, limit: 100 } }),
        );
        const bookings: CustomerBooking[] = Array.isArray(response.data?.data) ? response.data.data : [];
        const now = Date.now();
        const upcoming = bookings
          .filter((booking) => {
            const status = String(booking.bookingStatus || "pending").toLowerCase();
            if (!["pending", "pending_payment", "confirmed"].includes(status)) return false;
            if (status.startsWith("pending") && booking.expiresAt && new Date(booking.expiresAt).getTime() <= now) return false;
            const trip = typeof booking.tripId === "object" ? booking.tripId : undefined;
            const departure = trip?.departureAt || trip?.departureDate;
            return Boolean(departure && new Date(departure).getTime() > now);
          })
          .sort((first, second) => {
            const firstTrip = typeof first.tripId === "object" ? first.tripId : undefined;
            const secondTrip = typeof second.tripId === "object" ? second.tripId : undefined;
            return new Date(firstTrip?.departureAt || firstTrip?.departureDate || "").getTime() -
              new Date(secondTrip?.departureAt || secondTrip?.departureDate || "").getTime();
          });
        if (!active) return;
        if (upcoming.length === 0) {
          setUpcomingJourney(null);
          return;
        }

        const booking = upcoming[0];
        let trip = typeof booking.tripId === "object" ? booking.tripId : undefined;
        const tripId = typeof booking.tripId === "string" ? booking.tripId : trip?._id;
        if (!trip && tripId) {
          try {
            const tripResponse = await sharedRequest(`dashboard:trip:${tripId}`, () => axiosInstance.get(`/api/v1/trips/${tripId}`));
            trip = tripResponse.data?.data;
          } catch { /* The booking still carries the available trip details. */ }
        }
        if (!trip) {
          setUpcomingJourney(null);
          return;
        }

        const routeId = typeof trip.routeId === "string" ? trip.routeId : trip.routeId?._id;
        const busId = typeof trip.busId === "string" ? trip.busId : trip.busId?._id;
        const [routeResponse, busResponse] = await Promise.all([
          typeof trip.routeId === "object" && trip.routeId.sourceCity
            ? Promise.resolve({ data: { data: trip.routeId } })
            : routeId ? sharedRequest(`dashboard:route:${routeId}`, () => axiosInstance.get(`/api/v1/routes/${routeId}`)).catch(() => null) : Promise.resolve(null),
          typeof trip.busId === "object" && trip.busId.busName
            ? Promise.resolve({ data: { data: trip.busId } })
            : busId ? sharedRequest(`dashboard:bus:${busId}`, () => axiosInstance.get(`/api/v1/buses/${busId}`)).catch(() => null) : Promise.resolve(null),
        ]);
        if (!active) return;
        setUpcomingJourney({ booking, trip, route: routeResponse?.data?.data, bus: busResponse?.data?.data });
      } catch (cause) {
        if (active) {
          const requestError = cause as ApiError;
          const serverMessage = typeof requestError.response?.data === "string"
            ? requestError.response.data
            : requestError.response?.data?.message;
          const message = requestError.response?.status === 429
            ? "Too many requests were made recently. Please wait up to 15 minutes, then refresh the dashboard."
            : serverMessage || requestError.message || "Could not load your upcoming journey.";
          setJourneyError(message);
        }
      } finally {
        if (active) setJourneyLoading(false);
      }
    };

    void loadUpcomingJourney();
    return () => { active = false; };
  }, []);

  const searchBuses = () => {
    const params = new URLSearchParams({ from, to, date: journeyDate, passengers });
    router.push(`/findbus?${params.toString()}`);
  };
  const bookListedBus = (busId: string, source: string, destination: string, date: string) => {
    router.push(`/booking?${new URLSearchParams({ busId, from: source, to: destination, date }).toString()}`);
  };
  const logout = () => router.push("/login");

  return {
    menuOpen, setMenuOpen, from, setFrom, to, setTo, today, journeyDate, setJourneyDate,
    passengers, setPassengers, upcomingJourney, journeyLoading, journeyError,
    searchBuses, bookListedBus, logout,
  };
}
