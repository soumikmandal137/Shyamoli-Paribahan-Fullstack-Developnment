"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, BusFront, CalendarDays, MapPin, Ticket, TicketCheck } from "lucide-react";
import { getCookie } from "cookies-next";
import axiosInstance from "@/services/axios/axiosInstance";
import { sharedRequest } from "@/features/dashboard/sharedRequest";
import { SkeletonBlock } from "@/components/PageSkeleton";

type Trip = {
  departureAt?: string;
  departureDate?: string;
  departureTime?: string;
  routeId?: { sourceCity?: string; destinationCity?: string };
  busId?: { busName?: string; busNumber?: string };
};

type Booking = {
  _id: string;
  bookingReference?: string;
  bookingStatus?: string;
  paymentStatus?: string;
  totalAmount?: number;
  seatNumbers?: string[];
  seats?: Array<{ seatNumber?: string }>;
  tripId?: string | Trip;
};

const getTrip = (booking: Booking) =>
  typeof booking.tripId === "object" ? booking.tripId : undefined;

const formatDate = (value?: string) => value
  ? new Date(value).toLocaleString("en-IN", {
      weekday: "short",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  : "Travel date unavailable";

export default function ViewTicketsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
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
    const loadBookings = async () => {
      const response = await sharedRequest(`viewtickets:bookings:${tokenKey}:page:${page}`, () =>
        axiosInstance.get("/api/v1/customer/bookings", { params: { page, limit: 10 } }),
      );
      return response.data;
    };

    loadBookings()
      .then((data) => {
        if (!active) return;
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

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 text-slate-900 sm:px-6">
      <div className="mx-auto max-w-4xl">
        <Link href="/user/dashboard" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-red-700">
          <ArrowLeft size={16} /> My dashboard
        </Link>

        <header className="mt-7 flex items-center gap-4">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-red-100 text-red-700"><Ticket size={23} /></div>
          <div>
            <h1 className="text-3xl font-black">My tickets</h1>
            <p className="mt-1 text-sm text-slate-500">View your bookings and open any ticket for details or a PDF download. {total} total.</p>
          </div>
        </header>

        {loading ? (
          <div className="mt-8 space-y-4" role="status" aria-label="Loading tickets">
            {Array.from({ length: 3 }, (_, index) => (
              <article key={index} className="space-y-5 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
                <div className="flex items-start justify-between gap-4"><div className="space-y-2"><SkeletonBlock className="h-3 w-32" /><SkeletonBlock className="h-6 w-52 max-w-full" /></div><SkeletonBlock className="h-6 w-20" /></div>
                <div className="grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">{Array.from({ length: 4 }, (_, item) => <SkeletonBlock key={item} className="h-5 w-full" />)}</div>
                <div className="border-t border-slate-100 pt-4"><SkeletonBlock className="h-10 w-32" /></div>
              </article>
            ))}
          </div>
        ) : error ? (
          <div role="alert" className="mt-8 rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
            <TicketCheck className="mx-auto text-red-600" size={32} />
            <p className="mt-3 text-sm text-slate-600">{error}</p>
            {needsSignIn
              ? <Link href="/login" className="mt-5 inline-flex rounded-xl bg-red-600 px-5 py-3 text-sm font-bold text-white">Sign in</Link>
              : <Link href="/user/dashboard" className="mt-5 inline-flex rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-700">Back to dashboard</Link>}
          </div>
        ) : bookings.length === 0 ? (
          <div className="mt-8 rounded-2xl bg-white p-10 text-center shadow-sm">
            <TicketCheck className="mx-auto text-slate-300" size={38} />
            <h2 className="mt-4 text-lg font-extrabold">No tickets yet</h2>
            <p className="mt-2 text-sm text-slate-500">Your confirmed bookings will appear here.</p>
            <Link href="/booking" className="mt-6 inline-flex rounded-xl bg-red-600 px-5 py-3 text-sm font-bold text-white">Find a bus</Link>
          </div>
        ) : (
          <div className="mt-8 space-y-4">
            {bookings.map((booking) => {
              const trip = getTrip(booking);
              const route = trip?.routeId;
              const bus = trip?.busId;
              const seats = booking.seatNumbers?.length
                ? booking.seatNumbers.join(", ")
                : booking.seats?.map((seat) => seat.seatNumber).filter(Boolean).join(", ") || "—";
              const status = String(booking.bookingStatus || "pending").replaceAll("_", " ");

              return (
                <article key={booking._id} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-red-700">Ticket {booking.bookingReference || booking._id}</p>
                      <h2 className="mt-2 text-lg font-extrabold">
                        {route?.sourceCity || "Journey"} <span className="text-slate-400">→</span> {route?.destinationCity || "details"}
                      </h2>
                    </div>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold capitalize text-slate-700">{status}</span>
                  </div>

                  <div className="mt-5 grid gap-4 text-sm text-slate-600 sm:grid-cols-2">
                    <p className="flex items-center gap-2"><CalendarDays size={16} className="text-red-600" />{formatDate(trip?.departureAt || trip?.departureDate)}</p>
                    <p className="flex items-center gap-2"><BusFront size={16} className="text-red-600" />{bus?.busName || "Bus"}{bus?.busNumber ? ` · ${bus.busNumber}` : ""}</p>
                    <p className="flex items-center gap-2"><MapPin size={16} className="text-red-600" />Seat(s): {seats}</p>
                    <p className="font-bold text-slate-800">Amount: ₹{Number(booking.totalAmount || 0).toLocaleString("en-IN")}</p>
                  </div>

                  <div className="mt-5 border-t border-slate-100 pt-4">
                    <Link href={`/dashboard/bookings/${booking._id}`} className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-red-700">
                      <TicketCheck size={16} /> View ticket
                    </Link>
                  </div>
                </article>
              );
            })}
            {pages > 1 && (
              <nav aria-label="Ticket pages" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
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
  );
}
