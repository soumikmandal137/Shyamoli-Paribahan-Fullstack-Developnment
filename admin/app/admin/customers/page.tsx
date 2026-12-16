"use client";

import PageChildren from "@/components/PageChildren";
import { Fragment, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Mail, Phone, RefreshCw, Search, Users } from "lucide-react";
import axiosInstance from "@/services/axios/axiosInstance";
import { SkeletonBlock } from "@/components/PageSkeleton";

type Customer = {
  _id: string;
  name?: string;
  email?: string;
  phone?: string;
  status?: string;
  createdAt?: string;
};
type Passenger = { title?: string; name?: string; gender?: string; age?: number; seatNumber?: string };
type Booking = {
  _id: string;
  bookingReference?: string;
  userId?: string | { _id?: string };
  seatNumbers?: string[];
  boardingPoint?: string;
  droppingPoint?: string;
  createdAt?: string;
  tripId?: {
    departureAt?: string;
    departureDate?: string;
    busId?: { busName?: string; busNumber?: string };
    routeId?: { sourceCity?: string; destinationCity?: string };
  };
  passengers?: Passenger[];
};

export default function AdminCustomersPage() {
  const router = useRouter();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [bookingsByCustomer, setBookingsByCustomer] = useState<Record<string, Booking[]>>({});
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await axiosInstance.get("/api/v1/admin/customers", {
        params: { page, limit: 20, ...(search ? { search } : {}) },
      });
      const pageCustomers: Customer[] = Array.isArray(response.data?.data) ? response.data.data : [];
      setCustomers(pageCustomers);
      setPages(Math.max(1, Number(response.data?.pagination?.pages) || 1));
      setTotal(Number(response.data?.pagination?.total) || 0);

      const firstBookings = await axiosInstance.get("/api/v1/admin/bookings", {
        params: { page: 1, limit: 100 },
      });
      const bookingPages = Math.max(1, Number(firstBookings.data?.pagination?.pages) || 1);
      const remainingPages = await Promise.all(
        Array.from({ length: bookingPages - 1 }, (_, index) =>
          axiosInstance.get("/api/v1/admin/bookings", {
            params: { page: index + 2, limit: 100 },
          }),
        ),
      );
      const allBookings: Booking[] = [
        ...(Array.isArray(firstBookings.data?.data) ? firstBookings.data.data : []),
        ...remainingPages.flatMap((pageResponse) =>
          Array.isArray(pageResponse.data?.data) ? pageResponse.data.data : [],
        ),
      ];
      const customerIds = new Set(pageCustomers.map((customer) => customer._id));
      const matchingBookings = allBookings.filter((booking) => {
        const customerId = typeof booking.userId === "object" ? booking.userId?._id : booking.userId;
        return Boolean(customerId && customerIds.has(customerId));
      });
      const bookingDetails = await Promise.all(
        matchingBookings.map(async (booking) => {
          try {
            const detailResponse = await axiosInstance.get(`/api/v1/bookings/${booking._id}`);
            return detailResponse.data?.data as Booking;
          } catch {
            return booking;
          }
        }),
      );
      const groupedBookings: Record<string, Booking[]> = {};
      bookingDetails.forEach((booking) => {
        const customerId = typeof booking.userId === "object" ? booking.userId?._id : booking.userId;
        if (customerId) groupedBookings[customerId] = [...(groupedBookings[customerId] || []), booking];
      });
      setBookingsByCustomer(groupedBookings);
    } catch (cause) {
      const message = (cause as { response?: { data?: { message?: string } } })
        .response?.data?.message;
      setError(message || "Could not load customers. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    void loadCustomers();
  }, [loadCustomers]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setPage(1);
      setSearch(searchInput.trim());
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  return <PageChildren>{(
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <button
              onClick={() => router.push("/admin/dashboard")}
              className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-900"
            >
              <ArrowLeft size={16} /> Dashboard
            </button>
            <p className="text-xs font-extrabold uppercase tracking-[.2em] text-red-600">People</p>
            <h1 className="mt-1 text-3xl font-black">Customers</h1>
            <p className="mt-2 text-sm text-slate-500">View registered customer accounts.</p>
          </div>
          <button
            onClick={() => void loadCustomers()}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold shadow-sm hover:bg-slate-100 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} /> Refresh
          </button>
        </header>

        <form onSubmit={(event) => event.preventDefault()} role="search" className="mb-5">
          <label className="relative flex-1">
            <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              aria-label="Search customers by name"
              placeholder="Search by customer name"
              className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm outline-none focus:border-red-400"
            />
          </label>
        </form>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div className="flex items-center gap-3">
              <span className="rounded-xl bg-red-50 p-2.5 text-red-600"><Users size={19} /></span>
              <div>
                <h2 className="font-extrabold">Customer accounts</h2>
                <p className="text-xs text-slate-500">{total} total customers</p>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="divide-y divide-slate-100" role="status" aria-label="Loading customers">
              {Array.from({ length: 5 }, (_, index) => (
                <div key={index} className="space-y-4 p-5">
                  <div className="grid gap-4 sm:grid-cols-[1.2fr_1fr_.6fr_.7fr] sm:items-center">
                    <div className="space-y-2"><SkeletonBlock className="h-4 w-36" /><SkeletonBlock className="h-3 w-48 max-w-full" /></div>
                    <div className="space-y-2"><SkeletonBlock className="h-3 w-44 max-w-full" /><SkeletonBlock className="h-3 w-28" /></div>
                    <SkeletonBlock className="h-6 w-20" />
                    <div className="space-y-2"><SkeletonBlock className="h-4 w-24" /><SkeletonBlock className="h-3 w-16" /></div>
                  </div>
                  <SkeletonBlock className="h-12" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="p-12 text-center">
              <p className="text-sm font-semibold text-red-700">{error}</p>
              <button onClick={() => void loadCustomers()} className="mt-4 text-sm font-bold text-red-600 hover:text-red-800">Try again</button>
            </div>
          ) : customers.length === 0 ? (
            <div className="p-14 text-center text-sm text-slate-500">No customers found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-4 font-bold">Customer</th>
                    <th className="px-5 py-4 font-bold">Contact</th>
                    <th className="px-5 py-4 font-bold">Status</th>
                    <th className="px-5 py-4 font-bold">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {customers.map((customer) => {
                    const bookings = bookingsByCustomer[customer._id] || [];
                    return (
                      <Fragment key={customer._id}>
                      <tr className="align-top hover:bg-slate-50">
                        <td className="px-5 py-4">
                          <p className="font-bold">{customer.name || "Unnamed customer"}</p>
                          <p className="mt-1 text-xs text-slate-500">{customer.email || "No email provided"}</p>
                        </td>
                        <td className="px-5 py-4 text-sm text-slate-600">
                          <span className="inline-flex items-center gap-2"><Mail size={14} />{customer.email || "—"}</span>
                          <span className="mt-1 flex items-center gap-2"><Phone size={14} />{customer.phone || "—"}</span>
                        </td>
                        <td className="px-5 py-4">
                          <span className={`rounded-full px-2.5 py-1 text-xs font-bold capitalize ${customer.status === "active" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                            {customer.status || "Unknown"}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-sm text-slate-500">
                          {customer.createdAt ? new Date(customer.createdAt).toLocaleDateString("en-IN", { dateStyle: "medium" }) : "—"}
                          <div className="mt-2 text-xs font-bold text-slate-700">{bookings.length} {bookings.length === 1 ? "booking" : "bookings"}</div>
                        </td>
                      </tr>
                      <tr className="bg-slate-50/60">
                        <td colSpan={4} className="px-5 py-4">
                          {bookings.length === 0 ? (
                            <p className="text-sm text-slate-400">No bus bookings</p>
                          ) : (
                            <div className="space-y-3">
                              {bookings.map((booking) => (
                                <article key={booking._id} className="rounded-xl border border-slate-200 bg-white p-4">
                                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                                    <div>
                                      <h3 className="text-sm font-extrabold">{booking.bookingReference || `Booking ${booking._id.slice(-7)}`}</h3>
                                      <p className="mt-1 text-xs text-slate-500">
                                        {booking.tripId?.busId?.busName || "Bus"}
                                        {booking.tripId?.busId?.busNumber ? ` · ${booking.tripId.busId.busNumber}` : ""}
                                        {booking.tripId?.routeId?.sourceCity || booking.tripId?.routeId?.destinationCity
                                          ? ` · ${booking.tripId.routeId.sourceCity || "Origin"} → ${booking.tripId.routeId.destinationCity || "Destination"}`
                                          : ""}
                                      </p>
                                    </div>
                                    <span className="text-xs text-slate-500">
                                      {booking.tripId?.departureAt || booking.tripId?.departureDate
                                        ? new Date(booking.tripId.departureAt || booking.tripId.departureDate || "").toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })
                                        : booking.createdAt ? new Date(booking.createdAt).toLocaleDateString("en-IN", { dateStyle: "medium" }) : "Date unavailable"}
                                    </span>
                                  </div>
                                  <div className="grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-4">
                                    <p><strong>Seats:</strong> {booking.seatNumbers?.join(", ") || booking.passengers?.map((passenger) => passenger.seatNumber).filter(Boolean).join(", ") || "—"}</p>
                                    <p><strong>Boarding point:</strong> {booking.boardingPoint || "—"}</p>
                                    <p><strong>Dropping point:</strong> {booking.droppingPoint || "—"}</p>
                                  </div>
                                  <div className="mt-3 border-t border-slate-100 pt-3">
                                    <p className="mb-2 text-xs font-extrabold uppercase tracking-wide text-slate-500">Passenger details</p>
                                    {booking.passengers?.length ? (
                                      <div className="space-y-1.5">
                                        {booking.passengers.map((passenger, index) => (
                                          <p key={`${passenger.seatNumber || "seat"}-${index}`} className="text-sm text-slate-700">
                                            <span className="font-semibold">{passenger.seatNumber ? `Seat ${passenger.seatNumber}: ` : ""}</span>
                                            {[passenger.title, passenger.name].filter(Boolean).join(" ") || "Passenger"}
                                            {passenger.gender ? ` · ${passenger.gender}` : ""}
                                            {passenger.age ? ` · ${passenger.age} years` : ""}
                                          </p>
                                        ))}
                                      </div>
                                    ) : <p className="text-sm text-slate-400">Passenger details unavailable.</p>}
                                  </div>
                                </article>
                              ))}
                            </div>
                          )}
                        </td>
                      </tr>
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {!loading && !error && pages > 1 && (
          <div className="mt-4 flex items-center justify-between text-sm text-slate-500">
            <span>Page {page} of {pages}</span>
            <div className="flex gap-2">
              <button onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page === 1} className="rounded-lg border border-slate-200 bg-white px-4 py-2 font-bold disabled:opacity-40">Previous</button>
              <button onClick={() => setPage((current) => Math.min(pages, current + 1))} disabled={page === pages} className="rounded-lg border border-slate-200 bg-white px-4 py-2 font-bold disabled:opacity-40">Next</button>
            </div>
          </div>
        )}
      </div>
    </main>
  )}</PageChildren>;
}
