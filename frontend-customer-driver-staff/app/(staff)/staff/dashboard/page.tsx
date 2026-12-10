"use client";

import { useState, type FormEvent } from "react";
import { deleteCookie } from "cookies-next";
import { useRouter } from "next/navigation";
import {
  Banknote,
  BusFront,
  CalendarDays,
  Check,
  ClipboardList,
  LogOut,
  RefreshCw,
  Search,
  TicketCheck,
  Users,
} from "lucide-react";
import axiosInstance from "@/services/axios/axiosInstance";
import { SkeletonBlock } from "@/components/PageSkeleton";
import type { Booking, BookingTableProps, Passenger, Payment, Seat, StaffApiError, StaffDataResponse, StaffNavigationItem, StaffTab, Trip } from "@/types/staff";
import useStaffRecords from "@/features/hooks/staff/useStaffRecords";
const extractMessage = (error: unknown, fallback: string) => {
  const e = error as StaffApiError;
  return e.response?.data?.message || e.message || fallback;
};
const itemsFrom = <T,>(response: StaffDataResponse<T>) =>
  response.data?.data || [];
const dateLabel = (date?: string) =>
  date
    ? new Date(date).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "—";

export default function StaffDashboardPage() {
  const router = useRouter();
  const [tab, setTab] = useState<StaffTab>("overview");
  const [statusFilter, setStatusFilter] = useState("");
  const { bookings, payments, loading, setLoading, error, setError, loadBookings, loadData } = useStaffRecords(statusFilter);
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [travelDate, setTravelDate] = useState("");
  const [trips, setTrips] = useState<Trip[]>([]);
  const [tripId, setTripId] = useState("");
  const [seats, setSeats] = useState<Seat[]>([]);
  const [selectedSeats, setSelectedSeats] = useState<Seat[]>([]);
  const [passengerNames, setPassengerNames] = useState<Record<string, string>>(
    {},
  );
  const [passengerAges, setPassengerAges] = useState<Record<string, string>>(
    {},
  );
  const [passengerGenders, setPassengerGenders] = useState<
    Record<string, string>
  >({});
  const [customerId, setCustomerId] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "manual">("cash");
  const [manifestTripId, setManifestTripId] = useState("");
  const [manifest, setManifest] = useState<Passenger[]>([]);
  const [bookingReference, setBookingReference] = useState("");
  const [ticketCode, setTicketCode] = useState("");
  const [verification, setVerification] = useState("");

  const searchTrips = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setTrips([]);
    setTripId("");
    setSeats([]);
    setSelectedSeats([]);
    try {
      const response = await axiosInstance.get("/api/v1/trips/search", {
        params: { from, to, date: travelDate, page: 1, limit: 50 },
      });
      setTrips(itemsFrom<Trip>(response));
    } catch (e) {
      setError(extractMessage(e, "Could not search trips."));
    }
  };
  const chooseTrip = async (id: string) => {
    setTripId(id);
    setSelectedSeats([]);
    setSeats([]);
    setError("");
    try {
      const response = await axiosInstance.get(`/api/v1/trips/${id}/seats`);
      setSeats(response.data?.data?.seats || []);
    } catch (e) {
      setError(extractMessage(e, "Could not load seats."));
    }
  };
  const toggleSeat = (seat: Seat) =>
    setSelectedSeats((current) =>
      current.some((item) => item.seatNumber === seat.seatNumber)
        ? current.filter((item) => item.seatNumber !== seat.seatNumber)
        : [...current, seat],
    );
  const createOfflineBooking = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setNotice("");
    if (!tripId || selectedSeats.length === 0) {
      setError("Choose a trip and at least one available seat.");
      return;
    }
    const passengers = selectedSeats.map((seat) => ({
      name: passengerNames[seat.seatNumber]?.trim(),
      age: Number(passengerAges[seat.seatNumber]),
      ...(passengerGenders[seat.seatNumber] &&
      passengerGenders[seat.seatNumber] !== "unspecified"
        ? { gender: passengerGenders[seat.seatNumber] }
        : {}),
    }));
    if (passengers.some((p) => !p.name || !p.age || p.age < 1)) {
      setError("Enter a passenger name and valid age for every selected seat.");
      return;
    }
    setLoading(true);
    try {
      await axiosInstance.post("/api/v1/admin/bookings", {
        tripId,
        seats: selectedSeats.map((seat) => ({
          seatNumber: seat.seatNumber,
          seatType: seat.seatType,
          price: seat.price,
        })),
        passengers,
        paymentMethod,
        ...(customerId.trim() ? { customerId: customerId.trim() } : {}),
      });
      setNotice("Offline booking confirmed and paid.");
      setSelectedSeats([]);
      setPassengerNames({});
      setPassengerAges({});
      setPassengerGenders({});
      setCustomerId("");
      await loadBookings();
    } catch (e) {
      setError(extractMessage(e, "Could not create booking."));
    } finally {
      setLoading(false);
    }
  };
  const updateBooking = async (
    booking: Booking,
    value: "completed" | "boardingPoint" | "droppingPoint",
  ) => {
    setError("");
    setNotice("");
    const body =
      value === "completed"
        ? { bookingStatus: "completed" }
        : {
            [value]: window.prompt(
              `Enter ${value === "boardingPoint" ? "boarding" : "dropping"} point`,
            ),
          };
    if (
      value !== "completed" &&
      !(body as Record<string, string | null>)[value]
    )
      return;
    try {
      await axiosInstance.patch(`/api/v1/admin/bookings/${booking._id}`, body);
      setNotice(`Booking ${booking.bookingReference || ""} updated.`);
      await loadBookings();
    } catch (e) {
      setError(extractMessage(e, "Could not update booking."));
    }
  };
  const loadManifest = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    try {
      const response = await axiosInstance.get(
        `/api/v1/trips/${manifestTripId.trim()}/manifest`,
      );
      setManifest(itemsFrom<Passenger>(response));
    } catch (e) {
      setManifest([]);
      setError(extractMessage(e, "Could not load passenger manifest."));
    }
  };
  const verifyTicket = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setVerification("");
    try {
      const response = await axiosInstance.post("/api/v1/tickets/verify", {
        bookingReference,
        ticketCode,
      });
      const result = response.data?.data;
      setVerification(
        `Valid ticket · ${result?.bookingReference} · Seats ${result?.seatNumbers?.join(", ") || "—"}`,
      );
    } catch (e) {
      setError(extractMessage(e, "Ticket could not be verified."));
    }
  };
  const logout = () => {
    deleteCookie("token", { path: "/" });
    deleteCookie("refresh-token", { path: "/" });
    router.push("/login");
  };
  const nav: StaffNavigationItem[] = [
    { id: "overview", label: "Overview", icon: BusFront },
    { id: "bookings", label: "Bookings", icon: ClipboardList },
    { id: "sale", label: "Offline sale", icon: Banknote },
    { id: "passengers", label: "Passengers & tickets", icon: Users },
    { id: "payments", label: "Payments", icon: TicketCheck },
  ];
  const visibleBookings = bookings.filter((b) =>
    `${b.bookingReference} ${b.userId?.name} ${b.userId?.email}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.24em] text-emerald-400">
              BusGo operations
            </p>
            <h1 className="mt-2 text-3xl font-bold">Staff workspace</h1>
            <p className="mt-1 text-sm text-slate-400">
              Bookings, passenger lists, ticket checks, and payment records.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={logout}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 px-4 py-2 text-sm font-semibold hover:bg-slate-800"
            >
              <LogOut size={16} /> Sign out
            </button>
          </div>
        </header>
        <nav className="mb-6 flex gap-2 overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900 p-2">
          {nav.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setTab(item.id);
                  setError("");
                  setNotice("");
                }}
                className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold ${tab === item.id ? "bg-emerald-400 text-slate-950" : "text-slate-300 hover:bg-slate-800"}`}
              >
                <Icon size={17} />
                {item.label}
              </button>
            );
          })}
          <button
            onClick={() => void loadData()}
            className="ml-auto inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-3 text-sm text-slate-300 hover:bg-slate-800"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </nav>
        {error && (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-rose-800 bg-rose-950/60 px-4 py-3 text-sm text-rose-200"
          >
            {error}
          </div>
        )}
        {notice && (
          <div
            role="status"
            className="mb-5 rounded-xl border border-emerald-800 bg-emerald-950/50 px-4 py-3 text-sm text-emerald-200"
          >
            {notice}
          </div>
        )}
        {loading && (
          <div className="mb-5 grid gap-3 sm:grid-cols-3" role="status" aria-label="Loading staff operations">
            {Array.from({ length: 3 }, (_, index) => <SkeletonBlock key={index} className="h-24 bg-slate-800" />)}
          </div>
        )}

        {tab === "overview" && (
          <section className="grid gap-4 sm:grid-cols-3">
            {[
              {
                label: "Bookings loaded",
                value: bookings.length,
                icon: ClipboardList,
              },
              {
                label: "Payment records",
                value: payments.length,
                icon: Banknote,
              },
              {
                label: "Confirmed bookings",
                value: bookings.filter((b) =>
                  ["confirmed", "CONFIRMED"].includes(b.bookingStatus || ""),
                ).length,
                icon: Check,
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <article
                  key={card.label}
                  className="rounded-2xl border border-slate-800 bg-slate-900 p-6"
                >
                  <Icon className="text-emerald-400" />
                  <p className="mt-5 text-sm text-slate-400">{card.label}</p>
              <p className="mt-1 text-3xl font-bold">{loading ? <SkeletonBlock className="h-9 w-20 bg-slate-800" /> : card.value}</p>
                </article>
              );
            })}
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:col-span-3">
              <h2 className="mb-4 text-lg font-bold">Recent bookings</h2>
              {loading ? (
                <div className="space-y-3" role="status" aria-label="Loading recent bookings">
                  {Array.from({ length: 4 }, (_, index) => <SkeletonBlock key={index} className="h-14 bg-slate-800" />)}
                </div>
              ) : (
                <BookingTable
                  bookings={bookings.slice(0, 6)}
                  onComplete={(booking) => void updateBooking(booking, "completed")}
                />
              )}
            </div>
          </section>
        )}

        {tab === "bookings" && (
          <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6">
            <div className="mb-5 flex flex-wrap gap-3">
              <label className="relative min-w-56 flex-1">
                <Search
                  className="absolute left-3 top-3 text-slate-500"
                  size={17}
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search booking or passenger"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-emerald-400"
                />
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm"
              >
                <option value="">All statuses</option>
                <option value="confirmed">Confirmed</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
                <option value="pending">Pending</option>
              </select>
            </div>
            {loading ? (
              <div className="space-y-3" role="status" aria-label="Loading bookings">
                {Array.from({ length: 5 }, (_, index) => <SkeletonBlock key={index} className="h-16 bg-slate-800" />)}
              </div>
            ) : (
              <BookingTable
                bookings={visibleBookings}
                onComplete={(booking) => void updateBooking(booking, "completed")}
                onBoarding={(booking) => void updateBooking(booking, "boardingPoint")}
                onDropping={(booking) => void updateBooking(booking, "droppingPoint")}
              />
            )}
          </section>
        )}

        {tab === "sale" && (
          <section className="grid gap-5 lg:grid-cols-[1fr_1fr]">
            <div className="space-y-5 rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6">
              <div>
                <h2 className="text-xl font-bold">Find a trip</h2>
                <p className="mt-1 text-sm text-slate-400">
                  Search the scheduled route, then choose available seats.
                </p>
              </div>
              <form
                onSubmit={searchTrips}
                className="grid gap-3 sm:grid-cols-2"
              >
                <input
                  required
                  value={from}
                  onChange={(e) => setFrom(e.target.value)}
                  placeholder="From city"
                  className="field"
                />
                <input
                  required
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                  placeholder="To city"
                  className="field"
                />
                <input
                  required
                  type="date"
                  value={travelDate}
                  onChange={(e) => setTravelDate(e.target.value)}
                  className="field"
                />
                <button className="rounded-xl bg-emerald-400 px-4 py-3 font-bold text-slate-950">
                  Search trips
                </button>
              </form>
              <div className="space-y-2">
                {trips.map((trip) => (
                  <button
                    key={trip._id}
                    onClick={() => void chooseTrip(trip._id)}
                    className={`w-full rounded-xl border p-4 text-left ${tripId === trip._id ? "border-emerald-400 bg-emerald-950/30" : "border-slate-700 hover:border-slate-500"}`}
                  >
                    <span className="font-semibold">
                      {trip.route?.sourceCity} → {trip.route?.destinationCity}
                    </span>
                    <span className="block mt-1 text-sm text-slate-400">
                      {trip.bus?.busName || trip.bus?.busNumber} ·{" "}
                      {dateLabel(trip.departureAt || trip.departureDate)} ·{" "}
                      {trip.availableSeats ?? "—"} seats
                    </span>
                  </button>
                ))}
              </div>
              {tripId && (
                <div>
                  <h3 className="mb-3 font-bold">Available seats</h3>
                  <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                    {seats.map((seat) => {
                      const selected = selectedSeats.some(
                        (s) => s.seatNumber === seat.seatNumber,
                      );
                      return (
                        <button
                          key={seat.seatNumber}
                          disabled={!seat.isAvailable}
                          onClick={() => toggleSeat(seat)}
                          className={`rounded-lg border px-2 py-2 text-sm ${selected ? "border-emerald-300 bg-emerald-400 font-bold text-slate-950" : seat.isAvailable ? "border-slate-700 bg-slate-950 hover:border-emerald-400" : "cursor-not-allowed border-slate-800 bg-slate-800 text-slate-500"}`}
                        >
                          {seat.seatNumber}
                          <span className="block text-[10px]">
                            ₹{seat.price ?? 0}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
            <form
              onSubmit={createOfflineBooking}
              className="space-y-5 rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6"
            >
              <div>
                <h2 className="text-xl font-bold">Passenger details</h2>
                <p className="mt-1 text-sm text-slate-400">
                  Selected seats:{" "}
                  {selectedSeats.map((s) => s.seatNumber).join(", ") || "none"}
                </p>
              </div>
              {selectedSeats.map((seat) => (
                <div
                  key={seat.seatNumber}
                  className="grid gap-2 rounded-xl border border-slate-800 p-3 sm:grid-cols-3"
                >
                  <div className="self-center text-sm font-bold">
                    Seat {seat.seatNumber}
                  </div>
                  <input
                    required
                    value={passengerNames[seat.seatNumber] || ""}
                    onChange={(e) =>
                      setPassengerNames((v) => ({
                        ...v,
                        [seat.seatNumber]: e.target.value,
                      }))
                    }
                    placeholder="Passenger name"
                    className="field"
                  />
                  <input
                    required
                    min="1"
                    type="number"
                    value={passengerAges[seat.seatNumber] || ""}
                    onChange={(e) =>
                      setPassengerAges((v) => ({
                        ...v,
                        [seat.seatNumber]: e.target.value,
                      }))
                    }
                    placeholder="Age"
                    className="field"
                  />
                  <select
                    value={passengerGenders[seat.seatNumber] || "unspecified"}
                    onChange={(e) =>
                      setPassengerGenders((v) => ({
                        ...v,
                        [seat.seatNumber]: e.target.value,
                      }))
                    }
                    className="field sm:col-start-2"
                  >
                    <option value="unspecified">Gender (optional)</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              ))}
              <label className="block text-sm text-slate-300">
                Existing customer ID{" "}
                <span className="text-slate-500">(optional)</span>
                <input
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                  placeholder="Customer account ID"
                  className="field mt-2 w-full"
                />
              </label>
              <label className="block text-sm text-slate-300">
                Payment received
                <select
                  value={paymentMethod}
                  onChange={(e) =>
                    setPaymentMethod(e.target.value as "cash" | "manual")
                  }
                  className="field mt-2 w-full"
                >
                  <option value="cash">Cash</option>
                  <option value="manual">Manual</option>
                </select>
              </label>
              <button
                disabled={loading || selectedSeats.length === 0}
                className="w-full rounded-xl bg-emerald-400 px-4 py-3 font-bold text-slate-950 disabled:opacity-50"
              >
                Confirm offline booking
              </button>
            </form>
          </section>
        )}

        {tab === "passengers" && (
          <section className="grid gap-5 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
              <h2 className="text-xl font-bold">Passenger manifest</h2>
              <form onSubmit={loadManifest} className="mt-4 flex gap-2">
                <input
                  required
                  value={manifestTripId}
                  onChange={(e) => setManifestTripId(e.target.value)}
                  placeholder="Trip ID"
                  className="field min-w-0 flex-1"
                />
                <button className="rounded-xl bg-emerald-400 px-4 font-bold text-slate-950">
                  Load
                </button>
              </form>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="text-slate-400">
                    <tr>
                      <th className="py-2">Passenger</th>
                      <th>Seat</th>
                      <th>Booking ref</th>
                    </tr>
                  </thead>
                  <tbody>
                    {manifest.map((p, i) => (
                      <tr
                        key={`${p.bookingReference}-${p.seatNumber}-${i}`}
                        className="border-t border-slate-800"
                      >
                        <td className="py-3">
                          {p.name}{" "}
                          <span className="text-slate-500">
                            {p.age ? `(${p.age})` : ""}
                          </span>
                        </td>
                        <td>{p.seatNumber}</td>
                        <td>{p.bookingReference}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {manifest.length === 0 && (
                  <p className="py-5 text-sm text-slate-500">
                    Enter a trip ID to view passengers.
                  </p>
                )}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
              <h2 className="text-xl font-bold">Verify ticket</h2>
              <p className="mt-1 text-sm text-slate-400">
                Enter the booking reference and ticket code from its QR ticket.
              </p>
              <form onSubmit={verifyTicket} className="mt-4 space-y-3">
                <input
                  required
                  value={bookingReference}
                  onChange={(e) => setBookingReference(e.target.value)}
                  placeholder="Booking reference"
                  className="field w-full"
                />
                <input
                  required
                  value={ticketCode}
                  onChange={(e) => setTicketCode(e.target.value)}
                  placeholder="Ticket code"
                  className="field w-full"
                />
                <button className="w-full rounded-xl bg-emerald-400 px-4 py-3 font-bold text-slate-950">
                  Verify ticket
                </button>
              </form>
              {verification && (
                <p
                  role="status"
                  className="mt-4 rounded-xl bg-emerald-950 p-3 text-sm text-emerald-200"
                >
                  {verification}
                </p>
              )}
            </div>
          </section>
        )}

        {tab === "payments" && (
          <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <h2 className="mb-4 text-xl font-bold">Payment records</h2>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left text-sm">
                <thead className="text-slate-400">
                  <tr>
                    <th className="pb-3">Created</th>
                    <th>Customer</th>
                    <th>Booking</th>
                    <th>Provider</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? Array.from({ length: 5 }, (_, index) => (
                    <tr key={`payment-skeleton-${index}`} className="border-t border-slate-800" aria-hidden="true">
                      <td colSpan={6} className="py-3"><SkeletonBlock className="h-5 bg-slate-800" /></td>
                    </tr>
                  )) : payments.map((payment) => (
                    <tr key={payment._id} className="border-t border-slate-800">
                      <td className="py-3">{dateLabel(payment.createdAt)}</td>
                      <td>{payment.userId?.name || "—"}</td>
                      <td>{payment.bookingId?.bookingReference || "—"}</td>
                      <td>{payment.provider || "—"}</td>
                      <td>
                        ₹{Number(payment.amount || 0).toLocaleString("en-IN")}
                      </td>
                      <td className="capitalize">{payment.status || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!loading && payments.length === 0 && (
                <p className="py-6 text-center text-slate-500">
                  No payment records found.
                </p>
              )}
            </div>
          </section>
        )}
        <footer className="mt-8 flex items-center gap-2 text-xs text-slate-500">
          <CalendarDays size={14} />
          Staff actions follow your account permissions.
        </footer>
      </div>
      <style jsx>{`
        .field {
          border: 1px solid #334155;
          border-radius: 0.75rem;
          background: #020617;
          padding: 0.7rem 0.8rem;
          color: #f1f5f9;
          font-size: 0.875rem;
          outline: none;
        }
        .field:focus {
          border-color: #34d399;
        }
      `}</style>
    </main>
  );
}

function BookingTable({
  bookings,
  onComplete,
  onBoarding,
  onDropping,
}: BookingTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead className="text-slate-400">
          <tr>
            <th className="pb-3">Booking</th>
            <th>Customer</th>
            <th>Trip</th>
            <th>Seats</th>
            <th>Amount</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {bookings.map((booking) => (
            <tr key={booking._id} className="border-t border-slate-800">
              <td className="py-3 font-semibold">
                {booking.bookingReference || "—"}
              </td>
              <td>{booking.userId?.name || booking.userId?.email || "—"}</td>
              <td>
                {booking.tripId?.routeId?.sourceCity || "—"} →{" "}
                {booking.tripId?.routeId?.destinationCity || "—"}
                <span className="block text-xs text-slate-500">
                  {dateLabel(booking.tripId?.departureAt)}
                </span>
              </td>
              <td>{booking.seatNumbers?.join(", ") || "—"}</td>
              <td>
                ₹{Number(booking.totalAmount || 0).toLocaleString("en-IN")}
              </td>
              <td className="capitalize">
                {booking.bookingStatus || "—"} / {booking.paymentStatus || "—"}
              </td>
              <td>
                <div className="flex gap-2">
                  {booking.bookingStatus === "confirmed" &&
                    booking.paymentStatus === "paid" && (
                      <button
                        onClick={() => onComplete(booking)}
                        className="rounded-lg border border-slate-700 px-2 py-1 text-xs hover:border-emerald-400"
                      >
                        Complete
                      </button>
                    )}
                  {onBoarding && (
                    <>
                      <button
                        onClick={() => onBoarding(booking)}
                        className="rounded-lg border border-slate-700 px-2 py-1 text-xs"
                      >
                        Boarding
                      </button>
                      <button
                        onClick={() => onDropping?.(booking)}
                        className="rounded-lg border border-slate-700 px-2 py-1 text-xs"
                      >
                        Dropping
                      </button>
                    </>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {bookings.length === 0 && (
        <p className="py-6 text-center text-slate-500">No bookings found.</p>
      )}
    </div>
  );
}
