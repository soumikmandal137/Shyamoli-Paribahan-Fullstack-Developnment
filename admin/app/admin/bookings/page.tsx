"use client";

import PageChildren from "@/components/PageChildren";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import {
  ArrowLeft,
  BusFront,
  CalendarDays,
  Check,
  LoaderCircle,
  RefreshCw,
  Ticket,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import axiosInstance from "@/services/axios/axiosInstance";
import { SkeletonBlock } from "@/components/PageSkeleton";

type Populated<T> = string | (T & { _id?: string });
type Customer = { name?: string; email?: string; phone?: string };
type Trip = {
  _id?: string;
  driverId?: Populated<{ _id?: string; name?: string }>;
  departureAt?: string;
  departureDate?: string;
  busId?: Populated<{ busName?: string; busNumber?: string }>;
  routeId?: Populated<{ sourceCity?: string; destinationCity?: string }>;
};
type Driver = { _id: string; name?: string; email?: string; status?: string };
type Booking = {
  _id: string;
  bookingReference?: string;
  bookingStatus?: string;
  paymentStatus?: string;
  totalAmount?: number;
  seatNumbers?: string[];
  createdAt?: string;
  userId?: Populated<Customer>;
  tripId?: Populated<Trip>;
};

const asObject = <T,>(value?: Populated<T>): T | undefined =>
  value && typeof value === "object" ? value : undefined;

export default function AdminBookingsPage() {
  const router = useRouter();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [workingId, setWorkingId] = useState<string | null>(null);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [selectedDrivers, setSelectedDrivers] = useState<Record<string, string>>({});

  const loadBookings = useCallback(async (showLoading = true) => {
    if (showLoading) setLoading(true);
    try {
      const response = await axiosInstance.get("/api/v1/admin/bookings", {
        params: { page, limit: 10 },
      });
      setBookings(Array.isArray(response.data?.data) ? response.data.data : []);
      setPages(Math.max(1, Number(response.data?.pagination?.pages) || 1));
      setTotal(Number(response.data?.pagination?.total) || 0);
    } catch (error) {
      const message = (error as { response?: { data?: { message?: string } } })
        .response?.data?.message;
      if (showLoading) toast.error(message || "Could not load booking requests.");
    } finally {
      if (showLoading) setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    void loadBookings();
    const refreshTimer = window.setInterval(() => {
      void loadBookings(false);
    }, 15_000);
    return () => window.clearInterval(refreshTimer);
  }, [loadBookings]);

  useEffect(() => {
    axiosInstance.get("/api/v1/admin/drivers", { params: { page: 1, limit: 100 } })
      .then((response) => {
        const items = response.data?.data;
        if (Array.isArray(items)) setDrivers(items.filter((driver: Driver) => driver.status?.toLowerCase() === "active"));
      })
      .catch(() => toast.error("Could not load drivers for trip assignment."));
  }, []);

  useEffect(() => {
    if (page > pages) setPage(pages);
  }, [page, pages]);

  const visibleBookings = bookings;

  const updateBooking = async (booking: Booking, action: "accept" | "reject") => {
    setWorkingId(booking._id);
    try {
      if (action === "accept") {
        await axiosInstance.patch(`/api/v1/admin/bookings/${booking._id}`, {
          bookingStatus: "confirmed",
        });
        toast.success("Booking confirmed.");
      } else {
        // The cancellation endpoint also releases the reserved seats and processes
        // any required refund, so rejected seats become available again.
        await axiosInstance.delete(`/api/v1/bookings/${booking._id}`);
        toast.success("Booking rejected and seats released.");
      }
      await loadBookings();
    } catch (error) {
      const message = (error as { response?: { data?: { message?: string } } })
        .response?.data?.message;
      toast.error(message || `Could not ${action} this booking.`);
    } finally {
      setWorkingId(null);
    }
  };

  const assignDriver = async (tripId: string) => {
    const driverId = selectedDrivers[tripId];
    if (!driverId) return toast.error("Select a driver first.");
    setWorkingId(tripId);
    try {
      await axiosInstance.patch(`/api/v1/admin/trips/${tripId}`, { driverId });
      toast.success("Driver assigned. The trip will now appear in their workspace.");
      await loadBookings();
    } catch (error) {
      const message = (error as { response?: { data?: { message?: string } } }).response?.data?.message;
      toast.error(message || "Could not assign this driver to the trip.");
    } finally {
      setWorkingId(null);
    }
  };

  return <PageChildren>{(
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <button
              onClick={() => router.push("/admin/dashboard")}
              className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-900"
            >
              <ArrowLeft size={16} /> Dashboard
            </button>
            <p className="text-xs font-extrabold uppercase tracking-[.2em] text-red-600">
              Operations
            </p>
            <h1 className="mt-1 text-3xl font-black">Bus bookings</h1>
            <p className="mt-2 text-sm text-slate-500">
              Review customer requests and confirm or reject reservations. New requests refresh automatically.
            </p>
          </div>
          <button
            onClick={() => void loadBookings()}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold shadow-sm hover:bg-slate-100 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </header>

        <h2 className="mb-4 text-lg font-extrabold text-slate-900">All bookings <span className="text-sm font-medium text-slate-400">({total})</span></h2>

        {loading ? (
          <div className="space-y-4" role="status" aria-label="Loading bookings">
            {Array.from({ length: 4 }, (_, index) => (
              <article key={index} className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="w-full max-w-sm space-y-2"><SkeletonBlock className="h-5 w-44" /><SkeletonBlock className="h-3 w-60 max-w-full" /></div>
                  <SkeletonBlock className="h-6 w-20" />
                </div>
                <div className="grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2 lg:grid-cols-4">
                  {Array.from({ length: 4 }, (_, item) => <div key={item} className="space-y-2"><SkeletonBlock className="h-3 w-20" /><SkeletonBlock className="h-4 w-full max-w-32" /><SkeletonBlock className="h-3 w-24" /></div>)}
                </div>
                <SkeletonBlock className="ml-auto h-9 w-40" />
              </article>
            ))}
          </div>
        ) : visibleBookings.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-14 text-center">
            <Ticket className="mx-auto text-slate-300" size={34} />
            <h2 className="mt-3 font-bold">No bookings here</h2>
            <p className="mt-1 text-sm text-slate-500">New customer reservations will appear on this page.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {visibleBookings.map((booking) => {
              const customer = asObject(booking.userId);
              const trip = asObject(booking.tripId);
              const bus = asObject(trip?.busId);
              const route = asObject(trip?.routeId);
              const status = (booking.bookingStatus || "pending").toLowerCase();
              const pending = ["pending", "pending_payment"].includes(status);
              const tripId = typeof booking.tripId === "string" ? booking.tripId : trip?._id;
              const busy = workingId === booking._id || (!!tripId && workingId === tripId);
              const assignedDriver = asObject(trip?.driverId);
              return (
                <article key={booking._id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-extrabold">{booking.bookingReference || `Booking ${booking._id.slice(-7)}`}</h2>
                        <span className={`rounded-full px-2.5 py-1 text-xs font-bold capitalize ${status === "confirmed" ? "bg-emerald-50 text-emerald-700" : status === "cancelled" ? "bg-slate-100 text-slate-500" : "bg-amber-50 text-amber-700"}`}>
                          {status.replaceAll("_", " ")}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-slate-500">{customer?.name || "Customer"} · {customer?.email || "No email provided"}</p>
                    </div>
                    <p className="text-lg font-black">₹{Number(booking.totalAmount || 0).toLocaleString("en-IN")}</p>
                  </div>

                  <div className="mt-5 grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="flex gap-3"><BusFront className="mt-0.5 shrink-0 text-red-600" size={18} /><div><p className="text-xs font-semibold uppercase text-slate-400">Bus / route</p><p className="mt-1 text-sm font-bold">{bus?.busName || "Bus trip"}</p><p className="text-xs text-slate-500">{route?.sourceCity || "Origin"} → {route?.destinationCity || "Destination"}</p></div></div>
                    <div className="flex gap-3"><CalendarDays className="mt-0.5 shrink-0 text-red-600" size={18} /><div><p className="text-xs font-semibold uppercase text-slate-400">Departure</p><p className="mt-1 text-sm font-bold">{trip?.departureAt || trip?.departureDate ? new Date(trip.departureAt || trip.departureDate || "").toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "Date unavailable"}</p></div></div>
                    <div><p className="text-xs font-semibold uppercase text-slate-400">Seats</p><p className="mt-1 text-sm font-bold">{booking.seatNumbers?.join(", ") || "Not listed"}</p></div>
                    <div><p className="text-xs font-semibold uppercase text-slate-400">Payment</p><p className="mt-1 text-sm font-bold capitalize">{booking.paymentStatus || "pending"}</p></div>
                  </div>

                  {pending && (
                    <div className="mt-5 flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-4">
                      <button
                        onClick={() => void updateBooking(booking, "reject")}
                        disabled={busy}
                        className="inline-flex items-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-bold text-red-700 hover:bg-red-50 disabled:opacity-50"
                      >
                        <X size={16} /> Reject
                      </button>
                      <button
                        onClick={() => void updateBooking(booking, "accept")}
                        disabled={busy}
                        className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                      >
                        {busy ? <LoaderCircle size={16} className="animate-spin" /> : <Check size={16} />} Confirm booking
                      </button>
                    </div>
                  )}
                  {tripId && (
                    <div className="mt-4 flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-4">
                      <span className="mr-auto text-xs text-slate-500">
                        {assignedDriver?.name ? `Assigned to ${assignedDriver.name}` : "No driver assigned to this trip"}
                      </span>
                      <select
                        aria-label="Assign driver to trip"
                        value={selectedDrivers[tripId] || (typeof trip?.driverId === "string" ? trip.driverId : assignedDriver?._id) || ""}
                        onChange={(event) => setSelectedDrivers((current) => ({ ...current, [tripId]: event.target.value }))}
                        className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"
                      >
                        <option value="">Select active driver</option>
                        {drivers.map((driver) => <option key={driver._id} value={driver._id}>{driver.name || driver.email || driver._id}</option>)}
                      </select>
                      <button
                        type="button"
                        onClick={() => void assignDriver(tripId)}
                        disabled={busy || drivers.length === 0}
                        className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-50"
                      >
                        {workingId === tripId ? "Assigning..." : "Assign driver"}
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
            {pages > 1 && (
              <nav aria-label="Booking pages" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
                <span className="text-sm text-slate-500">Page {page} of {pages}</span>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page === 1 || loading} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-bold disabled:opacity-40">Previous</button>
                  <button type="button" onClick={() => setPage((current) => Math.min(pages, current + 1))} disabled={page === pages || loading} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-bold disabled:opacity-40">Next</button>
                </div>
              </nav>
            )}
          </div>
        )}
      </div>
    </main>
  )}</PageChildren>;
}
