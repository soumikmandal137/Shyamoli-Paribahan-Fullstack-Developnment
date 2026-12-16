"use client";

import { useMemo, useState, type FormEvent, type SetStateAction } from "react";
import { useRouter } from "next/navigation";
import { deleteCookie } from "cookies-next";
import axiosInstance from "@/services/axios/axiosInstance";
import useStaffRecords from "@/features/hooks/staff/useStaffRecords";
import type { Booking, Passenger, Seat, StaffApiError, StaffDataResponse, StaffTab, Trip } from "@/types/staff";

const extractMessage = (error: unknown, fallback: string) => {
  const cause = error as StaffApiError;
  return cause.response?.data?.message || cause.message || fallback;
};
const itemsFrom = <T,>(response: StaffDataResponse<T>) => response.data?.data || [];

export default function useStaffDashboard() {
  const router = useRouter();
  const [tab, setTab] = useState<StaffTab>("overview");
  const [statusFilter, setStatusFilter] = useState("");
  const records = useStaffRecords(statusFilter);
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [tripSearch, setTripSearch] = useState({ from: "", to: "", travelDate: "" });
  const [trips, setTrips] = useState<Trip[]>([]);
  const [tripId, setTripId] = useState("");
  const [seats, setSeats] = useState<Seat[]>([]);
  const [selectedSeats, setSelectedSeats] = useState<Seat[]>([]);
  const [passengers, setPassengers] = useState<Record<string, { name: string; age: string; gender: string }>>({});
  const [customerId, setCustomerId] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "manual">("cash");
  const [manifestTripId, setManifestTripId] = useState("");
  const [manifest, setManifest] = useState<Passenger[]>([]);
  const [bookingReference, setBookingReference] = useState("");
  const [ticketCode, setTicketCode] = useState("");
  const [verification, setVerification] = useState("");

  const selectedSeatNumbers = useMemo(() => new Set(selectedSeats.map((seat) => seat.seatNumber)), [selectedSeats]);
  const normalizedSearch = search.trim().toLowerCase();
  const visibleBookings = useMemo(() => normalizedSearch
    ? records.bookings.filter((booking) => `${booking.bookingReference} ${booking.userId?.name} ${booking.userId?.email}`.toLowerCase().includes(normalizedSearch))
    : records.bookings, [records.bookings, normalizedSearch]);
  const confirmedBookingCount = useMemo(() => records.bookings.filter((booking) => ["confirmed", "CONFIRMED"].includes(booking.bookingStatus || "")).length, [records.bookings]);

  const searchTrips = async (event: FormEvent) => {
    event.preventDefault();
    records.setError(""); setTrips([]); setTripId(""); setSeats([]); setSelectedSeats([]);
    try {
      const response = await axiosInstance.get("/api/v1/trips/search", { params: { from: tripSearch.from, to: tripSearch.to, date: tripSearch.travelDate, page: 1, limit: 50 } });
      setTrips(itemsFrom<Trip>(response));
    } catch (error) { records.setError(extractMessage(error, "Could not search trips.")); }
  };
  const chooseTrip = async (id: string) => {
    setTripId(id); setSelectedSeats([]); setSeats([]); records.setError("");
    try {
      const response = await axiosInstance.get(`/api/v1/trips/${id}/seats`);
      setSeats(response.data?.data?.seats || []);
    } catch (error) { records.setError(extractMessage(error, "Could not load seats.")); }
  };
  const toggleSeat = (seat: Seat) => setSelectedSeats((current) => current.some((item) => item.seatNumber === seat.seatNumber)
    ? current.filter((item) => item.seatNumber !== seat.seatNumber) : [...current, seat]);
  const createOfflineBooking = async (event: FormEvent) => {
    event.preventDefault(); records.setError(""); setNotice("");
    if (!tripId || selectedSeats.length === 0) { records.setError("Choose a trip and at least one available seat."); return; }
    const details = selectedSeats.map((seat) => ({ seat, passenger: passengers[seat.seatNumber] || { name: "", age: "", gender: "" } }));
    if (details.some(({ passenger }) => !passenger.name.trim() || !Number(passenger.age) || Number(passenger.age) < 1)) {
      records.setError("Enter a passenger name and valid age for every selected seat."); return;
    }
    records.setLoading(true);
    try {
      await axiosInstance.post("/api/v1/admin/bookings", {
        tripId,
        seats: details.map(({ seat }) => ({ seatNumber: seat.seatNumber, seatType: seat.seatType, price: seat.price })),
        passengers: details.map(({ passenger }) => ({ name: passenger.name.trim(), age: Number(passenger.age), ...(passenger.gender && passenger.gender !== "unspecified" ? { gender: passenger.gender } : {}) })),
        paymentMethod,
        ...(customerId.trim() ? { customerId: customerId.trim() } : {}),
      });
      setNotice("Offline booking confirmed and paid."); setSelectedSeats([]); setPassengers({}); setCustomerId("");
      await records.loadBookings();
    } catch (error) { records.setError(extractMessage(error, "Could not create booking.")); }
    finally { records.setLoading(false); }
  };
  const updateBooking = async (booking: Booking, value: "completed" | "boardingPoint" | "droppingPoint") => {
    records.setError(""); setNotice("");
    const body = value === "completed" ? { bookingStatus: "completed" } : { [value]: window.prompt(`Enter ${value === "boardingPoint" ? "boarding" : "dropping"} point`) };
    if (value !== "completed" && !(body as Record<string, string | null>)[value]) return;
    try {
      await axiosInstance.patch(`/api/v1/admin/bookings/${booking._id}`, body);
      setNotice(`Booking ${booking.bookingReference || ""} updated.`); await records.loadBookings();
    } catch (error) { records.setError(extractMessage(error, "Could not update booking.")); }
  };
  const loadManifest = async (event: FormEvent) => {
    event.preventDefault(); records.setError("");
    try { const response = await axiosInstance.get(`/api/v1/trips/${manifestTripId.trim()}/manifest`); setManifest(itemsFrom<Passenger>(response)); }
    catch (error) { setManifest([]); records.setError(extractMessage(error, "Could not load passenger manifest.")); }
  };
  const verifyTicket = async (event: FormEvent) => {
    event.preventDefault(); records.setError(""); setVerification("");
    try {
      const response = await axiosInstance.post("/api/v1/tickets/verify", { bookingReference, ticketCode });
      const result = response.data?.data;
      setVerification(`Valid ticket · ${result?.bookingReference} · Seats ${result?.seatNumbers?.join(", ") || "—"}`);
    } catch (error) { records.setError(extractMessage(error, "Ticket could not be verified.")); }
  };
  const logout = () => { deleteCookie("token", { path: "/" }); deleteCookie("refresh-token", { path: "/" }); router.push("/login"); };
  const setPassengerField = (seatNumber: string, field: "name" | "age" | "gender", value: string) => setPassengers((current) => {
    const existing = current[seatNumber];
    return { ...current, [seatNumber]: { name: existing?.name || "", age: existing?.age || "", gender: existing?.gender || "", [field]: value } };
  });
  const setTripField = (field: keyof typeof tripSearch, value: SetStateAction<string>) => setTripSearch((current) => ({
    ...current,
    [field]: typeof value === "function" ? value(current[field]) : value,
  }));

  return {
    ...records, tab, setTab, statusFilter, setStatusFilter, notice, setNotice, search, setSearch,
    from: tripSearch.from, setFrom: (value: SetStateAction<string>) => setTripField("from", value),
    to: tripSearch.to, setTo: (value: SetStateAction<string>) => setTripField("to", value),
    travelDate: tripSearch.travelDate, setTravelDate: (value: SetStateAction<string>) => setTripField("travelDate", value),
    trips, tripId, chooseTrip, seats, selectedSeatNumbers, selectedSeats, toggleSeat,
    passengerNames: Object.fromEntries(Object.entries(passengers).map(([key, value]) => [key, value.name])),
    setPassengerNames: (update: Record<string, string> | ((current: Record<string, string>) => Record<string, string>)) => {
      const currentNames = Object.fromEntries(Object.entries(passengers).map(([key, value]) => [key, value.name]));
      const nextNames = typeof update === "function" ? update(currentNames) : update;
      Object.keys(currentNames).concat(Object.keys(nextNames)).forEach((key) => setPassengerField(key, "name", nextNames[key] || ""));
    },
    passengerAges: Object.fromEntries(Object.entries(passengers).map(([key, value]) => [key, value.age])),
    setPassengerAges: (update: Record<string, string> | ((current: Record<string, string>) => Record<string, string>)) => {
      const current = Object.fromEntries(Object.entries(passengers).map(([key, value]) => [key, value.age]));
      const next = typeof update === "function" ? update(current) : update;
      Object.keys(current).concat(Object.keys(next)).forEach((key) => setPassengerField(key, "age", next[key] || ""));
    },
    passengerGenders: Object.fromEntries(Object.entries(passengers).map(([key, value]) => [key, value.gender])),
    setPassengerGenders: (update: Record<string, string> | ((current: Record<string, string>) => Record<string, string>)) => {
      const current = Object.fromEntries(Object.entries(passengers).map(([key, value]) => [key, value.gender]));
      const next = typeof update === "function" ? update(current) : update;
      Object.keys(current).concat(Object.keys(next)).forEach((key) => setPassengerField(key, "gender", next[key] || ""));
    },
    customerId, setCustomerId, paymentMethod, setPaymentMethod, createOfflineBooking,
    manifestTripId, setManifestTripId, loadManifest, manifest, bookingReference, setBookingReference,
    ticketCode, setTicketCode, verifyTicket, verification, visibleBookings, confirmedBookingCount,
    searchTrips, updateBooking, logout,
  };
}
