"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { toast } from "@/features/notifications/toastOnce";
import {
  ArrowLeft,
  BusFront,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  Mail,
  MapPin,
  TicketCheck,
} from "lucide-react";
import { getCookie } from "cookies-next";
import QRCode from "qrcode";
import axiosInstance from "@/services/axios/axiosInstance";
import { sharedRequest } from "@/features/dashboard/sharedRequest";
import { SkeletonBlock } from "@/components/PageSkeleton";

type Passenger = {
  _id?: string;
  title?: string;
  name?: string;
  age?: number;
  gender?: string;
  seatNumber?: string;
};

type Trip = {
  _id?: string;
  departureAt?: string;
  departureDate?: string;
  departureTime?: string;
  arrivalAt?: string;
  arrivalTime?: string;
  routeId?: { sourceCity?: string; destinationCity?: string };
  busId?: { busName?: string; busNumber?: string; busType?: string };
};

type Booking = {
  _id: string;
  bookingReference?: string;
  ticketCode?: string;
  createdAt?: string;
  bookingStatus?: string;
  paymentStatus?: string;
  paymentMethod?: string;
  totalAmount?: number;
  boardingPoint?: string;
  droppingPoint?: string;
  seatNumbers?: string[];
  tripId?: string | Trip;
  passengers?: Passenger[];
};

const getTrip = (booking: Booking) =>
  typeof booking.tripId === "object" ? booking.tripId : undefined;

const formatDate = (value?: string) =>
  value
    ? new Date(value).toLocaleString("en-IN", {
        weekday: "long",
        day: "2-digit",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "Travel date unavailable";

const formatTicketDate = (value?: string) =>
  value
    ? new Date(value).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "Travel date unavailable";

export default function UserTicketClient({ bookingId }: { bookingId: string }) {
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [downloadingTicket, setDownloadingTicket] = useState(false);
  const [qrCode, setQrCode] = useState("");
  const [error, setError] = useState("");

  const loadBooking = useCallback(async () => {
    if (!bookingId) return;
    setLoading(true);
    setError("");
    try {
      const response = await sharedRequest(
        `user-ticket:${getCookie("token") || "anonymous"}:${bookingId}`,
        () => axiosInstance.get(`/api/v1/bookings/${bookingId}`),
      );
      setBooking(response.data?.data || null);
    } catch (cause) {
      const apiError = cause as {
        response?: { data?: { message?: string } };
        message?: string;
      };
      setError(
        apiError.response?.data?.message ||
          apiError.message ||
          "This ticket could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }, [bookingId]);

  useEffect(() => {
    void loadBooking();
  }, [loadBooking]);

  useEffect(() => {
    if (!booking) {
      setQrCode("");
      return;
    }
    let active = true;
    const trip = getTrip(booking);
    const departureValue = trip?.departureAt || trip?.departureDate;
    const departureDate = departureValue ? new Date(departureValue) : null;
    const tripDate = departureDate
      ? departureDate.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "2-digit", month: "short", year: "numeric" })
      : "Not available";
    const tripTime = trip?.departureTime || (departureDate
      ? departureDate.toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hour12: true })
      : "Not available");
    const arrivalDate = trip?.arrivalAt ? new Date(trip.arrivalAt) : null;
    const passengers = (booking.passengers || []).map((passenger) => ({
      name: `${passenger.title ? `${passenger.title} ` : ""}${passenger.name || "Passenger"}`,
      age: passenger.age ?? "Not specified",
      gender: passenger.gender || "Not specified",
      seatNo: passenger.seatNumber || "Not assigned",
    }));
    const payload = JSON.stringify({
      type: "BUS_TICKET",
      pnr: booking.bookingReference || booking._id,
      bookingReference: booking.bookingReference || booking._id,
      customerName: passengers[0]?.name || "Not available",
      passengers,
      tripDate,
      tripTime,
      arrivalDate: arrivalDate
        ? arrivalDate.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "2-digit", month: "short", year: "numeric" })
        : "Not available",
      arrivalTime: trip?.arrivalTime || (arrivalDate
        ? arrivalDate.toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hour12: true })
        : "Not available"),
      from: trip?.routeId?.sourceCity || "Origin",
      to: trip?.routeId?.destinationCity || "Destination",
      busName: trip?.busId?.busName || "Bus",
      busNumber: trip?.busId?.busNumber || "Not available",
      tripId: trip?._id || (typeof booking.tripId === "string" ? booking.tripId : "Not available"),
      boardingPoint: booking.boardingPoint || "As selected",
      droppingPoint: booking.droppingPoint || "As selected",
      seatNumbers: booking.seatNumbers || passengers.map((passenger) => passenger.seatNo),
      totalPaid: Number(booking.totalAmount || 0),
      currency: "INR",
      paymentStatus: booking.paymentStatus || "Not available",
      paymentMethod: booking.paymentMethod || "Not available",
      bookingStatus: booking.bookingStatus || "Not available",
      ticketCode: booking.ticketCode || undefined,
    });
    setQrCode("");
    void QRCode.toDataURL(payload, {
      errorCorrectionLevel: "M",
      margin: 2,
      width: 420,
      color: { dark: "#172033", light: "#ffffff" },
    }).then((dataUrl) => {
      if (active) setQrCode(dataUrl);
    }).catch(() => {
      if (active) toast.error("Could not create the ticket QR code.");
    });
    return () => { active = false; };
  }, [booking]);

  const printTicket = async () => {
    if (!booking) return;
    setDownloadingTicket(true);
    try {
      if (!qrCode) {
        toast.error("Ticket QR code is still being prepared. Please try again.");
        return;
      }
      const originalTitle = document.title;
      document.title = `ticket-${booking.bookingReference || booking._id}`;
      const restoreTitle = () => {
        document.title = originalTitle;
        window.removeEventListener("afterprint", restoreTitle);
      };
      window.addEventListener("afterprint", restoreTitle, { once: true });
      window.print();
    } finally {
      setDownloadingTicket(false);
    }
  };

  const emailTicket = async () => {
    if (!booking) return;
    setSendingEmail(true);
    try {
      const response = await axiosInstance.post(
        `/api/v1/bookings/${booking._id}/email-ticket`,
      );
      toast.success(response.data?.message || "Ticket emailed successfully.");
    } catch (cause) {
      const apiError = cause as {
        response?: { data?: { message?: string } };
        message?: string;
      };
      toast.error(
        apiError.response?.data?.message ||
          "Could not email the ticket. Please try again.",
      );
    } finally {
      setSendingEmail(false);
    }
  };

  const trip = booking ? getTrip(booking) : undefined;
  const route = trip?.routeId;
  const bus = trip?.busId;
  const confirmed = ["confirmed", "CONFIRMED", "completed"].includes(
    booking?.bookingStatus || "",
  );
  const bookingStatusLabel =
    booking?.bookingStatus?.toLowerCase() === "pending" &&
    booking?.paymentStatus?.toLowerCase() === "paid"
      ? "Paid · awaiting admin confirmation"
      : String(booking?.bookingStatus || "pending").replaceAll("_", " ");

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900 sm:px-6 sm:py-12">
      <style>{`
        @page { size: A4; margin: 12mm; }
        #print-ticket-layout { display: none; }
        @media print {
          html, body { background: #fff !important; }
          body * { visibility: hidden !important; }
          #print-ticket-layout, #print-ticket-layout * { visibility: visible !important; }
          main { padding: 0 !important; }
          main > div { max-width: none !important; margin: 0 !important; padding: 0 !important; }
          main > div > *:not(#print-ticket-layout) { display: none !important; }
          #print-ticket-layout {
            display: block !important;
            width: 100% !important;
            color: #111 !important;
            font-family: Arial, Helvetica, sans-serif !important;
            font-size: 8pt !important;
          }
          .print-meta { display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 7pt; }
          .print-main-ticket { height: 500px; padding: 14px; border: 1px solid #222; border-radius: 5px; box-sizing: border-box; }
          .print-brand { display: flex; align-items: center; gap: 12px; height: 104px; border-bottom: 1px solid #bbb; }
          .print-brand-mark { display: grid; width: 58px; height: 58px; place-items: center; border: 2px solid #344054; border-radius: 50%; }
          .print-brand-mark svg { width: 32px; height: 32px; }
          .print-brand-name { font-size: 15pt; font-weight: 700; }
          .print-brand-sub { margin-top: 3px; font-size: 8pt; }
          .print-bus-image { width: 190px; height: 78px; margin-left: auto; border: 1px solid #d0d5dd; border-radius: 4px; object-fit: cover; }
          .print-qr-wrap { display: flex; flex: none; flex-direction: column; align-items: center; margin-left: 2px; }
          .print-qr { width: 78px; height: 78px; object-fit: contain; }
          .print-qr-caption { margin-top: 2px; font-size: 5.5pt; font-weight: 700; letter-spacing: .04em; }
          .print-trip-grid { display: grid; grid-template-columns: 1fr 155px; gap: 12px; margin-top: 12px; }
          .print-trip-table { width: 100%; border-collapse: collapse; table-layout: fixed; }
          .print-trip-table td { height: 21px; padding: 2px 5px; border: 1px solid #333; font-size: 8pt; }
          .print-trip-table td:nth-child(odd) { font-weight: 700; }
          .print-trip-id { overflow-wrap: anywhere; word-break: break-all; font-size: 6.5pt !important; line-height: 1.1; }
          .print-payment-box { min-height: 92px; padding: 9px; border: 1px solid #333; }
          .print-payment-box h3, .print-terms h3 { margin: 0 0 7px; font-size: 9pt; text-decoration: underline; }
          .print-payment-box p { margin: 3px 0; }
          .print-passenger-table { width: 100%; margin-top: 13px; border-collapse: collapse; }
          .print-passenger-table th, .print-passenger-table td { padding: 4px 5px; border-bottom: 1px solid #555; text-align: left; }
          .print-passenger-table th { font-size: 8pt; }
          .print-route-banner { margin-top: 14px; padding: 8px; border-top: 1px dashed #888; border-bottom: 1px dashed #888; text-align: center; font-size: 12pt; font-weight: 700; }
          .print-terms { margin-top: 11px; }
          .print-terms-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
          .print-terms-grid ol { margin: 0; padding-left: 17px; font-size: 6.5pt; line-height: 1.35; }
          .print-safe-note { margin-top: 7px; font-size: 7pt; text-align: center; }
          .print-stub { display: grid; grid-template-columns: 1fr 1.3fr; gap: 14px; height: 108px; margin-top: 14px; padding: 12px 14px; border: 1px solid #333; border-radius: 5px; box-sizing: border-box; break-inside: avoid; }
          .print-stub h3 { margin: 0 0 5px; font-size: 8pt; text-align: center; text-decoration: underline; }
          .print-stub p { margin: 2px 0; font-size: 7pt; }
          .ticket-no-print { display: none !important; }
        }
      `}</style>
      <div className="mx-auto max-w-3xl">
        <Link
          href="/viewtickets"
          className="ticket-no-print inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-red-700"
        >
          <ArrowLeft size={16} /> Back to My Tickets
        </Link>

        {loading ? (
          <div className="mt-8 space-y-5" role="status" aria-label="Loading ticket">
            <div className="flex items-end justify-between gap-4"><div className="space-y-2"><SkeletonBlock className="h-3 w-24" /><SkeletonBlock className="h-8 w-48" /><SkeletonBlock className="h-4 w-64 max-w-full" /></div><SkeletonBlock className="h-7 w-24" /></div>
            <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
              <div className="flex items-center justify-between gap-4 bg-slate-100 p-6"><div className="space-y-2"><SkeletonBlock className="h-6 w-40" /><SkeletonBlock className="h-3 w-32" /></div><SkeletonBlock className="h-20 w-20" /></div>
              <div className="grid gap-5 p-6 sm:grid-cols-2">{Array.from({ length: 6 }, (_, index) => <div key={index} className="space-y-2"><SkeletonBlock className="h-3 w-24" /><SkeletonBlock className="h-5 w-40 max-w-full" /></div>)}</div>
              <div className="space-y-3 border-t border-slate-100 p-6">{Array.from({ length: 3 }, (_, index) => <SkeletonBlock key={index} className="h-8" />)}</div>
            </section>
          </div>
        ) : error || !booking ? (
          <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
            <TicketCheck className="mx-auto text-red-600" size={34} />
            <h1 className="mt-4 text-xl font-extrabold">
              Ticket not available
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              {error || "We could not find this booking."}
            </p>
            <Link
              href="/viewtickets"
              className="mt-6 inline-flex rounded-xl bg-red-600 px-5 py-3 text-sm font-bold text-white"
            >
              Return to My Tickets
            </Link>
          </section>
        ) : (
          <>
            <header className="ticket-no-print mb-6 mt-7 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[.18em] text-red-700">
                  Your booking
                </p>
                <h1 className="mt-1 text-3xl font-black">E-ticket</h1>
                <p className="mt-1 text-sm text-slate-500">
                  Trip ID: {trip?._id || (typeof booking.tripId === "string" ? booking.tripId : "Not available")}
                </p>
              </div>
              <span
                className={`rounded-full px-3 py-1.5 text-xs font-bold capitalize ${confirmed ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}
              >
                {bookingStatusLabel}
              </span>
            </header>

            <article id="ticket-print-area" className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg shadow-slate-200/60">
              <div className="flex flex-wrap items-center justify-between gap-4 bg-[#a80f20] px-6 py-6 text-white sm:px-8">
                <div className="flex items-center gap-3">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-white/15">
                    <BusFront size={24} />
                  </span>
                  <div>
                    <p className="text-lg font-black">EXPRESSLINE</p>
                    <p className="text-xs text-white/75">
                      Your journey partner
                    </p>
                  </div>
                </div>
                <div className="grid gap-3 text-left sm:text-right">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-white/75">Booking reference</p>
                    <p className="mt-1 font-extrabold">{booking.bookingReference || booking._id}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-white/75">Ticket code</p>
                    <p className="mt-1 break-all font-mono text-xs font-bold">{booking.ticketCode || "Included in official ticket QR"}</p>
                  </div>
                </div>
              </div>

              <div className="grid gap-6 bg-red-50/70 px-6 py-6 sm:grid-cols-[1fr_auto_1fr] sm:items-center sm:px-8">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    From
                  </p>
                  <p className="mt-1 text-xl font-black uppercase">
                    {route?.sourceCity || "Origin"}
                  </p>
                </div>
                <div className="hidden text-2xl font-light text-red-500 sm:block">
                  →
                </div>
                <div className="sm:text-right">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    To
                  </p>
                  <p className="mt-1 text-xl font-black uppercase">
                    {route?.destinationCity || "Destination"}
                  </p>
                </div>
                <p className="flex items-center gap-2 text-sm font-semibold text-slate-600 sm:col-span-3">
                  <CalendarDays size={16} className="text-red-600" />
                  {formatDate(trip?.departureAt || trip?.departureDate)}
                </p>
              </div>

              <div className="grid gap-5 px-6 py-7 sm:grid-cols-2 sm:px-8">
                <Detail icon={<TicketCheck size={17} />} label="Trip ID" value={trip?._id || (typeof booking.tripId === "string" ? booking.tripId : "Not available")} />
                <Detail icon={<TicketCheck size={17} />} label="Booking reference" value={booking.bookingReference || booking._id} />
                <Detail icon={<TicketCheck size={17} />} label="Ticket code" value={booking.ticketCode || "Included in official ticket QR"} />
                <Detail
                  icon={<BusFront size={17} />}
                  label="Bus"
                  value={`${bus?.busName || "Bus"}${bus?.busNumber ? ` · ${bus.busNumber}` : ""}`}
                />
                <Detail
                  icon={<MapPin size={17} />}
                  label="Boarding point"
                  value={booking.boardingPoint || "As selected"}
                />
                <Detail
                  icon={<MapPin size={17} />}
                  label="Dropping point"
                  value={booking.droppingPoint || "As selected"}
                />
                <Detail
                  icon={<TicketCheck size={17} />}
                  label="Seat(s)"
                  value={
                    (
                      booking.seatNumbers ||
                      booking.passengers
                        ?.map((passenger) => passenger.seatNumber)
                        .filter(Boolean) ||
                      []
                    ).join(", ") || "—"
                  }
                />
                <Detail
                  icon={<CreditCard size={17} />}
                  label="Payment"
                  value={`${String(booking.paymentStatus || booking.bookingStatus || "confirmed").toUpperCase()} · ${String(booking.paymentMethod || "Unknown").toUpperCase()}`}
                />
              </div>

              <div className="grid border-t border-dashed border-slate-200 md:grid-cols-[minmax(0,1fr)_230px]">
                <section className="px-6 py-6 sm:px-8">
                  <h2 className="mb-4 text-sm font-extrabold uppercase tracking-wider text-slate-700">
                    Passenger details
                  </h2>
                  {booking.passengers?.length ? (
                    <div className="space-y-3">
                      {booking.passengers.map((passenger, index) => (
                        <div
                          key={passenger._id || `${passenger.seatNumber}-${index}`}
                          className="ticket-passenger-row grid gap-2 rounded-xl border border-slate-100 bg-slate-50 p-4 sm:grid-cols-4 sm:gap-4"
                        >
                          <div>
                            <p className="text-[10px] font-bold uppercase text-slate-400">Passenger</p>
                            <p className="mt-1 text-sm font-bold">{passenger.title} {passenger.name}</p>
                          </div>
                          <div>
                            <p className="text-[10px] font-bold uppercase text-slate-400">Age</p>
                            <p className="mt-1 text-sm font-semibold">{passenger.age ?? "—"}</p>
                          </div>
                          <div>
                            <p className="text-[10px] font-bold uppercase text-slate-400">Gender</p>
                            <p className="mt-1 text-sm font-semibold capitalize">{passenger.gender || "—"}</p>
                          </div>
                          <div>
                            <p className="text-[10px] font-bold uppercase text-slate-400">Seat</p>
                            <p className="mt-1 text-sm font-extrabold text-red-700">{passenger.seatNumber || "—"}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-slate-500">Passenger information is unavailable.</p>
                  )}
                </section>

                <aside className="flex flex-col items-center justify-center border-t border-dashed border-slate-200 bg-[#fcfcfd] px-5 py-6 text-center md:border-l md:border-t-0">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-slate-700">Ticket QR</p>
                  {qrCode ? (
                    <img src={qrCode} alt="QR code with ticket journey and passenger details" className="mt-3 h-32 w-32 rounded-lg border border-slate-200 bg-white p-2" />
                  ) : (
                    <p className="mt-3 text-[11px] text-slate-500">Preparing QR code…</p>
                  )}
                  <p className="mt-2 max-w-[190px] text-[11px] leading-4 text-slate-500">Scan to view the customer, PNR, passenger ages and genders, seats, trip date and time, route, bus and payment details.</p>
                </aside>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 bg-slate-50 px-6 py-5 sm:px-8">
                <div>
                  <p className="text-xs text-slate-500">Total paid</p>
                  <p className="mt-1 text-lg font-black">
                    ₹{Number(booking.totalAmount || 0).toLocaleString("en-IN")}
                  </p>
                </div>
                <div className="ticket-no-print flex flex-wrap gap-3">
                  <button
                    onClick={() => void emailTicket()}
                    disabled={sendingEmail || !confirmed}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Mail size={16} />
                    {sendingEmail ? "Sending…" : "Email ticket"}
                  </button>
                  <button
                    onClick={printTicket}
                    disabled={!confirmed || downloadingTicket || !qrCode}
                    className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-bold text-white shadow-md shadow-red-200 transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <TicketCheck size={16} />
                    {downloadingTicket ? "Preparing ticket…" : "Save / Print PDF"}
                  </button>
                </div>
              </div>
            </article>
            <section id="print-ticket-layout" aria-label="Printable bus ticket">
              <div className="print-meta">
                <span>Issued: {booking.createdAt ? new Date(booking.createdAt).toLocaleDateString("en-IN") : "—"}</span>
                <span>Ticket: {booking.bookingReference || booking._id}</span>
              </div>
              <div className="print-main-ticket">
                <header className="print-brand">
                  <span className="print-brand-mark"><BusFront /></span>
                  <div>
                    <div className="print-brand-name">EXPRESSLINE</div>
                    <div className="print-brand-sub">Bus travel ticket · Keep this ticket for boarding</div>
                  </div>
                  <img className="print-bus-image" src="/ticket-bus.jpg" alt="Bus on the road" />
                  {qrCode && (
                    <div className="print-qr-wrap">
                      <img className="print-qr" src={qrCode} alt="Ticket QR code for scanning" />
                      <span className="print-qr-caption">SCAN TO VERIFY</span>
                    </div>
                  )}
                </header>

                <div className="print-trip-grid">
                  <table className="print-trip-table"><tbody>
                    <tr><td>PNR</td><td>{booking.bookingReference || booking._id}</td><td>Trip Date</td><td>{formatTicketDate(trip?.departureAt || trip?.departureDate)}</td></tr>
                    <tr><td>From</td><td>{route?.sourceCity || "Origin"}</td><td>To</td><td>{route?.destinationCity || "Destination"}</td></tr>
                    <tr><td>Boarding</td><td>{booking.boardingPoint || "As selected"}</td><td>Dropping</td><td>{booking.droppingPoint || "As selected"}</td></tr>
                    <tr><td>Bus</td><td>{bus?.busName || "Bus"} {bus?.busNumber || ""}</td><td>Trip ID</td><td className="print-trip-id">{trip?._id || "—"}</td></tr>
                    <tr><td>Booked On</td><td>{booking.createdAt ? new Date(booking.createdAt).toLocaleDateString("en-IN") : "—"}</td><td>Status</td><td>{String(booking.bookingStatus || "confirmed").toUpperCase()}</td></tr>
                  </tbody></table>
                  <aside className="print-payment-box">
                    <h3>Payment Details</h3>
                    <p><b>Total paid:</b> INR {Number(booking.totalAmount || 0).toFixed(2)}</p>
                    <p><b>Method:</b> {String(booking.paymentMethod || "Unknown").toUpperCase()}</p>
                    <p><b>Status:</b> {String(booking.paymentStatus || booking.bookingStatus || "confirmed").toUpperCase()}</p>
                  </aside>
                </div>

                <table className="print-passenger-table">
                  <thead><tr><th>Passenger</th><th>Age</th><th>Gender</th><th>Seat(s)</th></tr></thead>
                  <tbody>{booking.passengers?.length ? booking.passengers.map((passenger, index) => (
                    <tr key={passenger._id || `${passenger.seatNumber}-${index}`}>
                      <td>{passenger.title} {passenger.name || "Passenger"}</td><td>{passenger.age ?? "—"}</td><td>{passenger.gender || "—"}</td><td>{passenger.seatNumber || "—"}</td>
                    </tr>
                  )) : <tr><td colSpan={4}>Passenger information unavailable</td></tr>}</tbody>
                </table>

                <div className="print-route-banner">{route?.sourceCity || "Origin"} &nbsp; → &nbsp; {route?.destinationCity || "Destination"}</div>
                <section className="print-terms">
                  <h3>Travel Terms &amp; Conditions</h3>
                  <div className="print-terms-grid">
                    <ol>
                      <li>Arrive at your boarding point at least 20 minutes before departure.</li>
                      <li>Carry a valid photo ID for every passenger listed on this ticket.</li>
                      <li>Show this ticket to the operator when boarding.</li>
                    </ol>
                    <ol start={4}>
                      <li>Boarding and dropping points are those shown above.</li>
                      <li>Seat assignments follow the passenger details on this ticket.</li>
                      <li>Contact the bus operator for trip changes or cancellation questions.</li>
                    </ol>
                  </div>
                </section>
                <p className="print-safe-note">Scan the QR code for ticket details · Have a safe journey</p>
              </div>

              {[1, 2].map((stub) => (
                <section className="print-stub" key={stub} aria-label={`Ticket summary copy ${stub}`}>
                  <div>
                    <h3>Payment Details</h3>
                    <p><b>Total paid:</b> INR {Number(booking.totalAmount || 0).toFixed(2)}</p>
                    <p><b>Payment:</b> {String(booking.paymentMethod || "Unknown").toUpperCase()}</p>
                    <p><b>Status:</b> {String(booking.paymentStatus || "confirmed").toUpperCase()}</p>
                  </div>
                  <div>
                    <h3>Trip Summary</h3>
                    <p><b>PNR:</b> {booking.bookingReference || booking._id} &nbsp; <b>Date:</b> {formatTicketDate(trip?.departureAt || trip?.departureDate)}</p>
                    <p><b>Route:</b> {route?.sourceCity || "Origin"} to {route?.destinationCity || "Destination"}</p>
                    <p><b>Bus:</b> {bus?.busName || "Bus"} {bus?.busNumber || ""} &nbsp; <b>Seats:</b> {(booking.seatNumbers || []).join(", ") || "—"}</p>
                    <p><b>Boarding:</b> {booking.boardingPoint || "As selected"}</p>
                  </div>
                </section>
              ))}
            </section>
            <p className="mt-4 flex items-center justify-center gap-2 text-xs text-slate-500">
              <CheckCircle2 size={14} className="text-emerald-600" />
              Scan the QR code on this ticket to view its passenger and journey details.
            </p>
          </>
        )}
      </div>
    </main>
  );
}

function Detail({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex min-w-0 items-start gap-3">
      <span className="mt-0.5 text-red-600">{icon}</span>
      <div className="min-w-0">
        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
          {label}
        </p>
        <p className="mt-1 break-words text-sm font-semibold text-slate-800">
          {value}
        </p>
      </div>
    </div>
  );
}
