"use client";

import type { Dispatch, FormEventHandler, SetStateAction } from "react";
import {
  Banknote,
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ClipboardList,
  Search,
} from "lucide-react";
import ContentPanel from "@/components/ContentPanel";
import { SkeletonBlock } from "@/components/PageSkeleton";
import BookingTable from "@/components/staff/BookingTable";
import {
  STAFF_PAGE_SIZE,
  type Booking,
  type Passenger,
  type Payment,
  type Seat,
  type StaffTab,
  type Trip,
} from "@/types/staff";

const dateFormatter = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
});
const dateLabel = (date?: string) =>
  date ? dateFormatter.format(new Date(date)) : "—";

type BookingUpdate = (booking: Booking, value: "completed" | "boardingPoint" | "droppingPoint") => Promise<void>;
type StringSetter = Dispatch<SetStateAction<string>>;
type StringRecordSetter = Dispatch<SetStateAction<Record<string, string>>>;

export type StaffDashboardTabsProps = {
  tab: StaffTab;
  bookings: Booking[];
  payments: Payment[];
  bookingPage: number;
  setBookingPage: (page: number) => void;
  bookingPages: number;
  bookingTotal: number;
  paymentPage: number;
  setPaymentPage: (page: number) => void;
  paymentPages: number;
  paymentTotal: number;
  loading: boolean;
  confirmedBookingCount: number;
  visibleBookings: Booking[];
  search: string;
  setSearch: StringSetter;
  statusFilter: string;
  setStatusFilter: StringSetter;
  updateBooking: BookingUpdate;
  from: string;
  setFrom: StringSetter;
  to: string;
  setTo: StringSetter;
  travelDate: string;
  setTravelDate: StringSetter;
  searchTrips: FormEventHandler<HTMLFormElement>;
  trips: Trip[];
  tripId: string;
  chooseTrip: (id: string) => Promise<void>;
  seats: Seat[];
  selectedSeatNumbers: Set<string>;
  toggleSeat: (seat: Seat) => void;
  selectedSeats: Seat[];
  passengerNames: Record<string, string>;
  setPassengerNames: StringRecordSetter;
  passengerAges: Record<string, string>;
  setPassengerAges: StringRecordSetter;
  passengerGenders: Record<string, string>;
  setPassengerGenders: StringRecordSetter;
  customerId: string;
  setCustomerId: StringSetter;
  paymentMethod: "cash" | "manual";
  setPaymentMethod: (method: "cash" | "manual") => void;
  createOfflineBooking: FormEventHandler<HTMLFormElement>;
  manifestTripId: string;
  setManifestTripId: StringSetter;
  loadManifest: FormEventHandler<HTMLFormElement>;
  manifest: Passenger[];
  bookingReference: string;
  setBookingReference: StringSetter;
  ticketCode: string;
  setTicketCode: StringSetter;
  verifyTicket: FormEventHandler<HTMLFormElement>;
  verification: string;
};

export default function StaffDashboardTabs({
  tab,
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
  confirmedBookingCount,
  visibleBookings,
  search,
  setSearch,
  statusFilter,
  setStatusFilter,
  updateBooking,
  from,
  setFrom,
  to,
  setTo,
  travelDate,
  setTravelDate,
  searchTrips,
  trips,
  tripId,
  chooseTrip,
  seats,
  selectedSeatNumbers,
  toggleSeat,
  selectedSeats,
  passengerNames,
  setPassengerNames,
  passengerAges,
  setPassengerAges,
  passengerGenders,
  setPassengerGenders,
  customerId,
  setCustomerId,
  paymentMethod,
  setPaymentMethod,
  createOfflineBooking,
  manifestTripId,
  setManifestTripId,
  loadManifest,
  manifest,
  bookingReference,
  setBookingReference,
  ticketCode,
  setTicketCode,
  verifyTicket,
  verification,
}: StaffDashboardTabsProps) {
  return (
    <>            {tab === "overview" && (
              <ContentPanel className="grid gap-4 sm:grid-cols-3">
                {[
                  {
                    label: "Total bookings",
                    value: bookingTotal,
                    icon: ClipboardList,
                  },
                  {
                    label: "Payment records",
                    value: paymentTotal,
                    icon: Banknote,
                  },
                  {
                    label: "Confirmed on this page",
                    value: confirmedBookingCount,
                    icon: Check,
                  },
                ].map((card) => {
                  const Icon = card.icon;
                  return (
                    <article
                      key={card.label}
                      className="rounded-2xl border border-red-100 bg-white p-6"
                    >
                      <Icon className="text-red-600" />
                      <p className="mt-5 text-sm text-slate-500">
                        {card.label}
                      </p>
                      <p className="mt-1 text-3xl font-bold">
                        {loading ? (
                          <SkeletonBlock className="h-9 w-20 bg-red-100" />
                        ) : (
                          card.value
                        )}
                      </p>
                    </article>
                  );
                })}
                <ContentPanel className="rounded-2xl border border-red-100 bg-white p-6 sm:col-span-3">
                  <h2 className="mb-4 text-lg font-bold">Recent bookings</h2>
                  {loading ? (
                    <div
                      className="space-y-3"
                      role="status"
                      aria-label="Loading recent bookings"
                    >
                      {Array.from({ length: 4 }, (_, index) => (
                        <SkeletonBlock
                          key={index}
                          className="h-14 bg-red-100"
                        />
                      ))}
                    </div>
                  ) : (
                    <BookingTable
                      bookings={bookings.slice(0, 6)}
                      onComplete={(booking) =>
                        void updateBooking(booking, "completed")
                      }
                    />
                  )}
                </ContentPanel>
              </ContentPanel>
            )}

            {tab === "bookings" && (
              <section className="rounded-2xl border border-red-100 bg-white p-5 sm:p-6">
                <div className="mb-5 flex flex-wrap gap-3">
                  <label className="relative min-w-56 flex-1">
                    <Search
                      className="absolute left-3 top-3 text-slate-500"
                      size={17}
                    />
                    <input
                      value={search}
                      onChange={(e) => {
                        setSearch(e.target.value);
                        setBookingPage(1);
                      }}
                      placeholder="Search this page's bookings"
                      className="w-full rounded-xl border border-red-200 bg-red-50 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-red-500"
                    />
                  </label>
                  <select
                    value={statusFilter}
                    onChange={(e) => {
                      setStatusFilter(e.target.value);
                      setBookingPage(1);
                    }}
                    className="rounded-xl border border-red-200 bg-red-50 px-3 text-sm"
                  >
                    <option value="">All statuses</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                    <option value="pending">Pending</option>
                  </select>
                </div>
                {loading ? (
                  <div
                    className="space-y-3"
                    role="status"
                    aria-label="Loading bookings"
                  >
                    {Array.from({ length: 5 }, (_, index) => (
                      <SkeletonBlock
                        key={index}
                        className="h-16 bg-red-100"
                      />
                    ))}
                  </div>
                ) : (
                  <BookingTable
                    bookings={visibleBookings}
                    onComplete={(booking) =>
                      void updateBooking(booking, "completed")
                    }
                    onBoarding={(booking) =>
                      void updateBooking(booking, "boardingPoint")
                    }
                    onDropping={(booking) =>
                      void updateBooking(booking, "droppingPoint")
                    }
                  />
                )}
                <PaginationControls
                  page={bookingPage}
                  pages={bookingPages}
                  total={bookingTotal}
                  onPageChange={setBookingPage}
                  disabled={loading}
                  label="Bookings"
                />
              </section>
            )}

            {tab === "sale" && (
              <section className="grid gap-5 lg:grid-cols-[1fr_1fr]">
                <div className="space-y-5 rounded-2xl border border-red-100 bg-white p-5 sm:p-6">
                  <div>
                    <h2 className="text-xl font-bold">Find a trip</h2>
                    <p className="mt-1 text-sm text-slate-500">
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
                    <button className="rounded-xl bg-red-600 px-4 py-3 font-bold text-white">
                      Search trips
                    </button>
                  </form>
                  <div className="space-y-2">
                    {trips.map((trip) => (
                      <button
                        key={trip._id}
                        onClick={() => void chooseTrip(trip._id)}
                        className={`w-full rounded-xl border p-4 text-left ${tripId === trip._id ? "border-red-500 bg-red-50" : "border-red-200 hover:border-red-400"}`}
                      >
                        <span className="font-semibold">
                          {trip.route?.sourceCity} →{" "}
                          {trip.route?.destinationCity}
                        </span>
                        <span className="block mt-1 text-sm text-slate-500">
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
                          const selected = selectedSeatNumbers.has(
                            seat.seatNumber,
                          );
                          return (
                            <button
                              key={seat.seatNumber}
                              disabled={!seat.isAvailable}
                              onClick={() => toggleSeat(seat)}
                              className={`rounded-lg border px-2 py-2 text-sm ${selected ? "border-red-500 bg-red-600 font-bold text-white" : seat.isAvailable ? "border-red-200 bg-red-50 hover:border-red-500" : "cursor-not-allowed border-red-100 bg-red-100 text-slate-500"}`}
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
                  className="space-y-5 rounded-2xl border border-red-100 bg-white p-5 sm:p-6"
                >
                  <div>
                    <h2 className="text-xl font-bold">Passenger details</h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Selected seats:{" "}
                      {selectedSeats.map((s) => s.seatNumber).join(", ") ||
                        "none"}
                    </p>
                  </div>
                  {selectedSeats.map((seat) => (
                    <div
                      key={seat.seatNumber}
                      className="grid gap-2 rounded-xl border border-red-100 p-3 sm:grid-cols-3"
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
                        value={
                          passengerGenders[seat.seatNumber] || "unspecified"
                        }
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
                  <label className="block text-sm text-slate-600">
                    Existing customer ID{" "}
                    <span className="text-slate-500">(optional)</span>
                    <input
                      value={customerId}
                      onChange={(e) => setCustomerId(e.target.value)}
                      placeholder="Customer account ID"
                      className="field mt-2 w-full"
                    />
                  </label>
                  <label className="block text-sm text-slate-600">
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
                    className="w-full rounded-xl bg-red-600 px-4 py-3 font-bold text-white disabled:opacity-50"
                  >
                    Confirm offline booking
                  </button>
                </form>
              </section>
            )}

            {tab === "passengers" && (
              <section className="grid gap-5 lg:grid-cols-2">
                <div className="rounded-2xl border border-red-100 bg-white p-5">
                  <h2 className="text-xl font-bold">Passenger manifest</h2>
                  <form onSubmit={loadManifest} className="mt-4 flex gap-2">
                    <input
                      required
                      value={manifestTripId}
                      onChange={(e) => setManifestTripId(e.target.value)}
                      placeholder="Trip ID"
                      className="field min-w-0 flex-1"
                    />
                    <button className="rounded-xl bg-red-600 px-4 font-bold text-white">
                      Load
                    </button>
                  </form>
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="text-slate-500">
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
                            className="border-t border-red-100"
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
                <div className="rounded-2xl border border-red-100 bg-white p-5">
                  <h2 className="text-xl font-bold">Verify ticket</h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Enter the booking reference and ticket code from its QR
                    ticket.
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
                    <button className="w-full rounded-xl bg-red-600 px-4 py-3 font-bold text-white">
                      Verify ticket
                    </button>
                  </form>
                  {verification && (
                    <p
                      role="status"
                      className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800"
                    >
                      {verification}
                    </p>
                  )}
                </div>
              </section>
            )}

            {tab === "payments" && (
              <section className="rounded-2xl border border-red-100 bg-white p-5">
                <h2 className="mb-4 text-xl font-bold">Payment records</h2>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[650px] text-left text-sm">
                    <thead className="text-slate-500">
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
                      {loading
                        ? Array.from({ length: 5 }, (_, index) => (
                            <tr
                              key={`payment-skeleton-${index}`}
                              className="border-t border-red-100"
                              aria-hidden="true"
                            >
                              <td colSpan={6} className="py-3">
                                <SkeletonBlock className="h-5 bg-red-100" />
                              </td>
                            </tr>
                          ))
                        : payments.map((payment) => (
                            <tr
                              key={payment._id}
                              className="border-t border-red-100"
                            >
                              <td className="py-3">
                                {dateLabel(payment.createdAt)}
                              </td>
                              <td>{payment.userId?.name || "—"}</td>
                              <td>
                                {payment.bookingId?.bookingReference || "—"}
                              </td>
                              <td>{payment.provider || "—"}</td>
                              <td>
                                ₹
                                {Number(payment.amount || 0).toLocaleString(
                                  "en-IN",
                                )}
                              </td>
                              <td className="capitalize">
                                {payment.status || "—"}
                              </td>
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
                <PaginationControls
                  page={paymentPage}
                  pages={paymentPages}
                  total={paymentTotal}
                  onPageChange={setPaymentPage}
                  disabled={loading}
                  label="Payments"
                />
              </section>
            )}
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
    </>
  );
}

function PaginationControls({
  page,
  pages,
  total,
  onPageChange,
  disabled,
  label,
}: {
  page: number;
  pages: number;
  total: number;
  onPageChange: (page: number) => void;
  disabled: boolean;
  label: string;
}) {
  const firstVisiblePage = Math.max(1, Math.min(page - 2, pages - 4));
  const visiblePages = Array.from(
    { length: Math.min(pages, 5) },
    (_, index) => firstVisiblePage + index,
  );
  const firstItem = total === 0 ? 0 : (page - 1) * STAFF_PAGE_SIZE + 1;
  const lastItem = Math.min(page * STAFF_PAGE_SIZE, total);
  const buttonClass =
    "inline-flex h-9 min-w-9 items-center justify-center rounded-lg border px-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <nav
      aria-label={`${label} pagination`}
      className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-red-100 pt-4"
    >
      <p className="text-xs text-slate-500" aria-live="polite">
        Showing {firstItem}–{lastItem} of {total}
      </p>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          aria-label="First page"
          disabled={disabled || page <= 1}
          onClick={() => onPageChange(1)}
          className={`${buttonClass} border-red-200 text-slate-600 hover:bg-red-100`}
        >
          <ChevronsLeft size={16} />
        </button>
        <button
          type="button"
          aria-label="Previous page"
          disabled={disabled || page <= 1}
          onClick={() => onPageChange(page - 1)}
          className={`${buttonClass} border-red-200 text-slate-600 hover:bg-red-100`}
        >
          <ChevronLeft size={16} />
        </button>
        {visiblePages.map((pageNumber) => (
          <button
            key={pageNumber}
            type="button"
            aria-label={`Page ${pageNumber}`}
            aria-current={pageNumber === page ? "page" : undefined}
            disabled={disabled}
            onClick={() => onPageChange(pageNumber)}
            className={`${buttonClass} ${pageNumber === page ? "border-red-500 bg-red-600 text-white" : "border-red-200 text-slate-600 hover:bg-red-100"}`}
          >
            {pageNumber}
          </button>
        ))}
        <button
          type="button"
          aria-label="Next page"
          disabled={disabled || page >= pages}
          onClick={() => onPageChange(page + 1)}
          className={`${buttonClass} border-red-200 text-slate-600 hover:bg-red-100`}
        >
          <ChevronRight size={16} />
        </button>
        <button
          type="button"
          aria-label="Last page"
          disabled={disabled || page >= pages}
          onClick={() => onPageChange(pages)}
          className={`${buttonClass} border-red-200 text-slate-600 hover:bg-red-100`}
        >
          <ChevronsRight size={16} />
        </button>
      </div>
    </nav>
  );
}
