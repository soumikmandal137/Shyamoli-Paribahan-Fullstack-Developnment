"use client";

import PageChildren from "@/components/PageChildren";
import {
  Banknote,
  BusFront,
  CalendarDays,
  ClipboardList,
  LogOut,
  RefreshCw,
  TicketCheck,
  Users,
} from "lucide-react";
import { SkeletonBlock } from "@/components/PageSkeleton";
import type { StaffNavigationItem, StaffTab } from "@/types/staff";
import useStaffDashboard from "@/features/hooks/staff/useStaffDashboard";
import StaffDashboardTabs from "@/components/staff/StaffDashboardTabs";
export default function StaffDashboardPage() {
  const {
    tab,
    setTab,
    statusFilter,
    setStatusFilter,
    notice,
    setNotice,
    search,
    setSearch,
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
    error,
    setError,
    loadData,
    from,
    setFrom,
    to,
    setTo,
    travelDate,
    setTravelDate,
    trips,
    tripId,
    chooseTrip,
    seats,
    selectedSeatNumbers,
    selectedSeats,
    toggleSeat,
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
    visibleBookings,
    confirmedBookingCount,
    searchTrips,
    updateBooking,
    logout,
  } = useStaffDashboard();
  const nav: StaffNavigationItem[] = [
    { id: "overview", label: "Overview", icon: BusFront },
    { id: "bookings", label: "Bookings", icon: ClipboardList },
    { id: "sale", label: "Offline sale", icon: Banknote },
    { id: "passengers", label: "Passengers & tickets", icon: Users },
    { id: "payments", label: "Payments", icon: TicketCheck },
  ];
  return (
    <PageChildren>
      {
        <main className="min-h-screen bg-red-50 text-slate-900">
          <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
            <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[.24em] text-red-600">
                  BusGo operations
                </p>
                <h1 className="mt-2 text-3xl font-bold">Staff workspace</h1>
                <p className="mt-1 text-sm text-slate-500">
                  Bookings, passenger lists, ticket checks, and payment records.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={logout}
                  className="inline-flex items-center gap-2 rounded-xl border border-red-200 px-4 py-2 text-sm font-semibold hover:bg-red-100"
                >
                  <LogOut size={16} /> Sign out
                </button>
              </div>
            </header>
            <div className="grid gap-6 lg:grid-cols-[250px_minmax(0,1fr)]">
              <aside className="h-fit rounded-2xl border border-red-100 bg-white p-3 lg:sticky lg:top-6">
                <div className="mb-3 hidden items-center gap-3 rounded-xl px-3 py-4 lg:flex">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-600 text-white">
                    <BusFront size={20} />
                  </span>
                  <span>
                    <span className="block text-sm font-bold">Staff tools</span>
                    <span className="text-xs text-slate-500">
                      Operations menu
                    </span>
                  </span>
                </div>
                <nav
                  aria-label="Staff dashboard"
                  className="flex gap-2 overflow-x-auto lg:flex-col"
                >
                  {nav.map((item) => {
                    const Icon = item.icon;
                    const active = tab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        aria-current={active ? "page" : undefined}
                        onClick={() => {
                          setTab(item.id);
                          setError("");
                          setNotice("");
                        }}
                        className={`inline-flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition-colors lg:w-full ${active ? "bg-red-600 text-white" : "text-slate-600 hover:bg-red-100"}`}
                      >
                        <Icon size={18} />
                        {item.label}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => void loadData()}
                    className="inline-flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-left text-sm text-slate-600 transition-colors hover:bg-red-100 lg:mt-3 lg:w-full lg:border-t lg:border-red-100 lg:pt-5"
                  >
                    <RefreshCw size={18} />
                    Refresh data
                  </button>
                </nav>
              </aside>
              <section className="min-w-0">
                {error && (
                  <div
                    role="alert"
                    className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
                  >
                    {error}
                  </div>
                )}
                {notice && (
                  <div
                    role="status"
                    className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
                  >
                    {notice}
                  </div>
                )}
                {loading && (
                  <div
                    className="mb-5 grid gap-3 sm:grid-cols-3"
                    role="status"
                    aria-label="Loading staff operations"
                  >
                    {Array.from({ length: 3 }, (_, index) => (
                      <SkeletonBlock key={index} className="h-24 bg-red-100" />
                    ))}
                  </div>
                )}

                <StaffDashboardTabs
                  tab={tab}
                  bookings={bookings}
                  payments={payments}
                  bookingPage={bookingPage}
                  setBookingPage={setBookingPage}
                  bookingPages={bookingPages}
                  bookingTotal={bookingTotal}
                  paymentPage={paymentPage}
                  setPaymentPage={setPaymentPage}
                  paymentPages={paymentPages}
                  paymentTotal={paymentTotal}
                  loading={loading}
                  confirmedBookingCount={confirmedBookingCount}
                  visibleBookings={visibleBookings}
                  search={search}
                  setSearch={setSearch}
                  statusFilter={statusFilter}
                  setStatusFilter={setStatusFilter}
                  updateBooking={updateBooking}
                  from={from}
                  setFrom={setFrom}
                  to={to}
                  setTo={setTo}
                  travelDate={travelDate}
                  setTravelDate={setTravelDate}
                  searchTrips={searchTrips}
                  trips={trips}
                  tripId={tripId}
                  chooseTrip={chooseTrip}
                  seats={seats}
                  selectedSeatNumbers={selectedSeatNumbers}
                  toggleSeat={toggleSeat}
                  selectedSeats={selectedSeats}
                  passengerNames={passengerNames}
                  setPassengerNames={setPassengerNames}
                  passengerAges={passengerAges}
                  setPassengerAges={setPassengerAges}
                  passengerGenders={passengerGenders}
                  setPassengerGenders={setPassengerGenders}
                  customerId={customerId}
                  setCustomerId={setCustomerId}
                  paymentMethod={paymentMethod}
                  setPaymentMethod={setPaymentMethod}
                  createOfflineBooking={createOfflineBooking}
                  manifestTripId={manifestTripId}
                  setManifestTripId={setManifestTripId}
                  loadManifest={loadManifest}
                  manifest={manifest}
                  bookingReference={bookingReference}
                  setBookingReference={setBookingReference}
                  ticketCode={ticketCode}
                  setTicketCode={setTicketCode}
                  verifyTicket={verifyTicket}
                  verification={verification}
                />
                <footer className="mt-8 flex items-center gap-2 text-xs text-slate-500">
                  <CalendarDays size={14} />
                  Staff actions follow your account permissions.
                </footer>
              </section>
            </div>
          </div>
        </main>
      }
    </PageChildren>
  );
}
