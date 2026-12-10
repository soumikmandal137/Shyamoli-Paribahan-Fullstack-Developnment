"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { getCookie } from "cookies-next";
import { SkeletonBlock } from "@/components/PageSkeleton";
import {
  BusFront,
  LayoutDashboard,
  Ticket,
  Search,
  MapPin,
  CalendarDays,
  Users,
  ChevronDown,
  Menu,
  X,
  LogOut,
  UserRound,
  Headphones,
  Gift,
  ArrowRight,
  ArrowUpRight,
  Star,
  ShieldCheck,
} from "lucide-react";
import axiosInstance from "@/services/axios/axiosInstance";
import { sharedRequest } from "@/features/dashboard/sharedRequest";

const navigation = [
  { label: "Overview", icon: LayoutDashboard, href: "/user/dashboard" },
  { label: "Book a Trip", icon: BusFront, href: "/booking" },
  { label: "View Tickets", icon: Ticket, href: "/viewtickets" },
  { label: "My Profile", icon: UserRound, href: "/myprofile" },
];

const getLocalDate = () => {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 10);
};

type RouteRef = string | { _id?: string; sourceCity?: string; destinationCity?: string };
type BusRef = string | { _id?: string; busName?: string; busNumber?: string; busType?: string };
type ScheduledTrip = {
  _id: string;
  routeId?: RouteRef;
  busId?: BusRef;
  departureAt?: string;
  departureDate?: string;
  departureTime?: string;
  arrivalTime?: string;
  baseFare?: number;
  availableSeats?: number;
};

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

function ScheduledBusList({ onBook }: { onBook: (busId: string, from: string, to: string, date: string) => void }) {
  const [trips, setTrips] = useState<Array<ScheduledTrip & { route?: Exclude<RouteRef, string>; bus?: Exclude<BusRef, string> }>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const listOptions = { params: { page: 1, limit: 100 } };
    Promise.all([
      sharedRequest("dashboard:trips", () => axiosInstance.get("/api/v1/trips", listOptions)),
      sharedRequest("dashboard:buses", () => axiosInstance.get("/api/v1/buses", listOptions)),
      sharedRequest("dashboard:routes", () => axiosInstance.get("/api/v1/routes", listOptions)),
    ]).then(([tripResponse, busResponse, routeResponse]) => {
      if (!active) return;
      const busById = new Map<string, Exclude<BusRef, string>>(
        (busResponse.data?.data || []).map((bus: Exclude<BusRef, string>) => [bus._id || "", bus]),
      );
      const routeById = new Map<string, Exclude<RouteRef, string>>(
        (routeResponse.data?.data || []).map((route: Exclude<RouteRef, string>) => [route._id || "", route]),
      );
      const getId = (ref?: string | { _id?: string }) => typeof ref === "string" ? ref : ref?._id || "";
      const now = Date.now();
      const upcoming = (tripResponse.data?.data || [])
        .map((trip: ScheduledTrip) => ({
          ...trip,
          bus: typeof trip.busId === "object" ? trip.busId : busById.get(getId(trip.busId)),
          route: typeof trip.routeId === "object" ? trip.routeId : routeById.get(getId(trip.routeId)),
        }))
        .filter((trip: ScheduledTrip & { departureAt?: string; departureDate?: string }) => {
          const departure = trip.departureAt || trip.departureDate;
          return departure && new Date(departure).getTime() >= now;
        })
        .sort((a: ScheduledTrip, b: ScheduledTrip) =>
          new Date(a.departureAt || a.departureDate || "").getTime() -
          new Date(b.departureAt || b.departureDate || "").getTime(),
        );
      const uniqueTrips = new Map<string, (typeof upcoming)[number]>();
      upcoming.forEach((trip: (typeof upcoming)[number]) => {
        const busKey =
          getId(trip.busId) ||
          trip.bus?._id ||
          trip.bus?.busNumber ||
          trip.bus?.busName ||
          trip._id;
        if (!uniqueTrips.has(busKey)) uniqueTrips.set(busKey, trip);
      });
      setTrips(Array.from(uniqueTrips.values()));
    }).catch((cause: { response?: { data?: { message?: string } }; message?: string }) => {
      if (active) setError(cause.response?.data?.message || cause.message || "Could not load scheduled buses.");
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, []);

  const visibleTrips = useMemo(() => trips.slice(0, 6), [trips]);

  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-7">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-extrabold text-slate-900">Scheduled buses</h3>
          <p className="mt-1 text-xs text-slate-400">Upcoming trips scheduled by the bus operator</p>
        </div>
        <span className="rounded-full bg-red-50 px-3 py-1.5 text-xs font-bold text-[#E00016]">{trips.length} buses</span>
      </div>
      {loading ? (
        <div className="space-y-3" role="status" aria-label="Loading scheduled buses">
          {Array.from({ length: 3 }, (_, index) => <SkeletonBlock key={index} className="h-20" />)}
        </div>
      ) : error ? (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>
      ) : visibleTrips.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500">
          No buses have been scheduled yet. They’ll appear here after an admin adds a bus and trip.
        </p>
      ) : (
        <div className="space-y-3">
          {visibleTrips.map((trip) => {
            const from = trip.route?.sourceCity || "";
            const to = trip.route?.destinationCity || "";
            const departure = trip.departureAt || trip.departureDate || "";
            const date = departure.slice(0, 10);
            const busId = typeof trip.busId === "string" ? trip.busId : trip.busId?._id || "";
            return (
              <article key={trip._id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-100 p-4">
                <div className="flex items-center gap-3">
                  <span className="rounded-xl bg-red-50 p-3 text-[#E00016]"><BusFront size={20} /></span>
                  <div>
                    <p className="font-bold text-slate-900">{trip.bus?.busName || trip.bus?.busNumber || "Bus"}</p>
                    <p className="text-sm text-slate-500">{from} → {to} · {trip.bus?.busType || "Bus service"}</p>
                    <p className="mt-1 text-xs text-slate-400">{new Date(departure).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })} · {trip.availableSeats ?? "—"} seats · ₹{Number(trip.baseFare || 0).toLocaleString("en-IN")}</p>
                  </div>
                </div>
                <button
                  onClick={() => onBook(busId, from, to, date)}
                  disabled={!busId || !from || !to || !date}
                  className="rounded-xl bg-[#E00016] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#B90012] disabled:opacity-50"
                >
                  Book this bus
                </button>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default function UserDashboard() {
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
          } catch { /* The populated booking still provides its departure details. */ }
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
        setUpcomingJourney({
          booking,
          trip,
          route: routeResponse?.data?.data,
          bus: busResponse?.data?.data,
        });
      } catch (cause) {
        if (active) {
          const requestError = cause as { response?: { status?: number; data?: { message?: string } | string }; message?: string };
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
    const params = new URLSearchParams({
      from,
      to,
      date: journeyDate,
      passengers,
    });
    router.push(`/findbus?${params.toString()}`);
  };

  const bookListedBus = (busId: string, source: string, destination: string, date: string) => {
    router.push(`/booking?${new URLSearchParams({ busId, from: source, to: destination, date }).toString()}`);
  };

  const logout = () => {
    router.push("/login");
  };

  const journeyBooking = upcomingJourney?.booking;
  const journeyTrip = upcomingJourney?.trip;
  const journeyDeparture = journeyTrip?.departureAt || journeyTrip?.departureDate;
  const journeyDepartureTime = journeyTrip?.departureAt
    ? new Date(journeyTrip.departureAt).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })
    : journeyTrip?.departureTime || "—";
  const journeyArrivalTime = journeyTrip?.arrivalAt
    ? new Date(journeyTrip.arrivalAt).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })
    : journeyTrip?.arrivalTime || "—";
  const journeyFrom = upcomingJourney?.route?.sourceCity || journeyBooking?.boardingPoint || "Origin";
  const journeyTo = upcomingJourney?.route?.destinationCity || journeyBooking?.droppingPoint || "Destination";
  const journeySeats = journeyBooking?.seatNumbers?.join(", ") || journeyBooking?.seats?.map((seat) => seat.seatNumber).filter(Boolean).join(", ") || "—";
  const journeyPassengers = journeyBooking?.totalSeats || journeyBooking?.seats?.length || journeyBooking?.seatNumbers?.length || 0;
  const journeyStatus = String(journeyBooking?.paymentStatus || journeyBooking?.bookingStatus || "pending").toLowerCase();
  const journeyIsPending = journeyStatus === "pending" || journeyStatus === "pending_payment";
  const printJourneyTicket = () => window.print();

  return (
    <div className="min-h-screen bg-[#F7F7F8] text-slate-800">
      <style jsx global>{`
        .print-ticket { display: none; }
        @media print {
          @page { size: A4; margin: 16mm; }
          body * { visibility: hidden !important; }
          .print-ticket, .print-ticket * { visibility: visible !important; }
          .print-ticket { display: block !important; position: absolute; left: 0; top: 0; width: 100%; }
        }
      `}</style>
      {journeyBooking && !journeyIsPending && (
        <section className="print-ticket" aria-label="Printable bus ticket">
          <div style={{ border: "1px solid #d7dce3", borderRadius: 16, overflow: "hidden", color: "#172033", fontFamily: "Arial, sans-serif" }}>
            <header style={{ background: "#b51224", color: "white", padding: "22px 26px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div><div style={{ fontSize: 23, fontWeight: 800, letterSpacing: 1 }}>EXPRESSLINE</div><div style={{ fontSize: 10, letterSpacing: 2, marginTop: 4 }}>YOUR JOURNEY PARTNER</div></div>
              <div style={{ textAlign: "right" }}><div style={{ fontSize: 11, opacity: 0.85 }}>E-TICKET</div><div style={{ fontSize: 17, fontWeight: 700, marginTop: 4 }}>{journeyBooking.bookingReference || journeyBooking._id}</div></div>
            </header>
            <div style={{ padding: 26 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingBottom: 22, borderBottom: "1px dashed #cbd1da" }}>
                <div><div style={{ fontSize: 28, fontWeight: 800 }}>{journeyFrom}</div><div style={{ color: "#64748b", marginTop: 5 }}>FROM</div></div>
                <div style={{ color: "#b51224", fontSize: 22 }}>✦ ───────── ✦</div>
                <div style={{ textAlign: "right" }}><div style={{ fontSize: 28, fontWeight: 800 }}>{journeyTo}</div><div style={{ color: "#64748b", marginTop: 5 }}>TO</div></div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 22, padding: "22px 0", borderBottom: "1px dashed #cbd1da" }}>
                <div><small style={{ color: "#64748b" }}>TRAVEL DATE</small><div style={{ fontWeight: 700, marginTop: 6 }}>{journeyDeparture ? new Date(journeyDeparture).toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" }) : "—"}</div></div>
                <div><small style={{ color: "#64748b" }}>DEPARTURE</small><div style={{ fontWeight: 700, marginTop: 6 }}>{journeyDepartureTime}</div></div>
                <div><small style={{ color: "#64748b" }}>ARRIVAL</small><div style={{ fontWeight: 700, marginTop: 6 }}>{journeyArrivalTime}</div></div>
                <div><small style={{ color: "#64748b" }}>BUS</small><div style={{ fontWeight: 700, marginTop: 6 }}>{upcomingJourney.bus?.busName || "Bus"} {upcomingJourney.bus?.busNumber ? `· ${upcomingJourney.bus.busNumber}` : ""}</div></div>
                <div><small style={{ color: "#64748b" }}>SEAT(S)</small><div style={{ fontWeight: 700, marginTop: 6 }}>{journeySeats}</div></div>
                <div><small style={{ color: "#64748b" }}>PASSENGERS</small><div style={{ fontWeight: 700, marginTop: 6 }}>{journeyPassengers}</div></div>
                <div><small style={{ color: "#64748b" }}>BOARDING POINT</small><div style={{ fontWeight: 700, marginTop: 6 }}>{journeyBooking.boardingPoint || journeyFrom}</div></div>
                <div><small style={{ color: "#64748b" }}>DROPPING POINT</small><div style={{ fontWeight: 700, marginTop: 6 }}>{journeyBooking.droppingPoint || journeyTo}</div></div>
                <div><small style={{ color: "#64748b" }}>PAID</small><div style={{ fontWeight: 700, marginTop: 6 }}>₹{Number(journeyBooking.totalAmount || 0).toLocaleString("en-IN")}</div></div>
              </div>
              <footer style={{ paddingTop: 18, display: "flex", justifyContent: "space-between", color: "#64748b", fontSize: 11 }}><span>Present this ticket and a valid ID at boarding.</span><span>Booking confirmed</span></footer>
            </div>
          </div>
        </section>
      )}
      {menuOpen && (
        <button
          aria-label="Close navigation"
          onClick={() => setMenuOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[265px] flex-col border-r border-slate-100 bg-white transition-transform duration-300 ${
          menuOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        <div className="flex h-[82px] items-center justify-between border-b border-slate-100 px-6">
          <button
            onClick={() => router.push("/user/dashboard")}
            className="flex items-center gap-3 text-left"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E00016] text-white shadow-lg shadow-red-200">
              <BusFront size={25} />
            </span>
            <span>
              <span className="block text-[21px] font-black leading-none tracking-tight text-slate-900">
                EXPRESS<span className="text-[#E00016]">LINE</span>
              </span>
              <span className="mt-1 block text-[9px] font-bold tracking-[2.5px] text-slate-400">
                YOUR JOURNEY PARTNER
              </span>
            </span>
          </button>
          <button
            onClick={() => setMenuOpen(false)}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-7">
          <p className="mb-4 px-3 text-[10px] font-extrabold tracking-[2px] text-slate-400">
            MENU
          </p>
          <nav className="space-y-1.5">
            {navigation.map((item) => {
              const Icon = item.icon;
              const active = item.label === "Overview";
              return (
                <button
                  key={item.label}
                  onClick={() => {
                    setMenuOpen(false);
                    router.push(item.href);
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl px-4 py-3.5 text-sm font-semibold transition ${
                    active
                      ? "bg-[#E00016] text-white shadow-lg shadow-red-200"
                      : "text-slate-500 hover:bg-red-50 hover:text-[#E00016]"
                  }`}
                >
                  <Icon size={19} />
                  {item.label}
                  {active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-white" />}
                </button>
              );
            })}
          </nav>

          <p className="mb-4 mt-9 px-3 text-[10px] font-extrabold tracking-[2px] text-slate-400">
            SUPPORT
          </p>
          <button
            onClick={() => router.push("/offers")}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3.5 text-sm font-semibold text-slate-500 transition hover:bg-red-50 hover:text-[#E00016]"
          >
            <Gift size={19} /> Offers & Deals
          </button>
          <button
            onClick={() => router.push("/support")}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3.5 text-sm font-semibold text-slate-500 transition hover:bg-red-50 hover:text-[#E00016]"
          >
            <Headphones size={19} /> Help & Support
          </button>

          <div className="mt-10 overflow-hidden rounded-2xl bg-[#FFF1F2] p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#E00016]">
              <ShieldCheck size={21} />
            </div>
            <h3 className="mt-3 text-sm font-extrabold text-slate-900">Travel with confidence</h3>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              Safe booking, reliable journeys and support when you need it.
            </p>
            <button
              onClick={() => router.push("/support")}
              className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#E00016]"
            >
              Get help <ArrowRight size={14} />
            </button>
          </div>
        </div>

        <div className="border-t border-slate-100 p-4">
          <div className="mb-3 flex items-center gap-3 rounded-xl bg-slate-50 p-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100 text-sm font-black text-[#E00016]">
              SM
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-slate-800">Welcome, Passenger</p>
              <p className="text-[11px] text-slate-400">Regular member</p>
            </div>
            <ChevronDown size={16} className="text-slate-400" />
          </div>
          <button
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-slate-500 transition hover:bg-red-50 hover:text-[#E00016]"
          >
            <LogOut size={18} /> Logout
          </button>
        </div>
      </aside>

      {/* Main area */}
      <main className="min-h-screen lg:ml-[265px]">
        <header className="sticky top-0 z-30 flex h-[78px] items-center justify-between border-b border-slate-100 bg-white/95 px-4 backdrop-blur-xl sm:px-7 lg:px-9">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMenuOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu size={22} />
            </button>
            <div>
              <h1 className="text-lg font-extrabold text-slate-900 sm:text-xl">My Dashboard</h1>
              <p className="hidden text-xs text-slate-400 sm:block">
                Plan your next journey with ExpressLine
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 sm:gap-5">
            <button
              onClick={() => router.push("/myprofile")}
              className="flex items-center gap-2 rounded-xl border border-slate-100 p-1.5 pr-3 transition hover:bg-slate-50"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-50 text-sm font-black text-[#E00016]">
                SM
              </span>
              <span className="hidden text-left sm:block">
                <span className="block text-xs font-bold text-slate-800">My Account</span>
                <span className="block text-[10px] text-slate-400">Passenger</span>
              </span>
              <ChevronDown size={15} className="hidden text-slate-400 sm:block" />
            </button>
          </div>
        </header>

        <div className="mx-auto max-w-[1500px] space-y-7 p-4 sm:p-7 lg:p-9">
          {/* Welcome banner */}
          <section className="relative overflow-hidden rounded-[26px] bg-[#D90016] px-6 py-8 text-white shadow-xl shadow-red-100 sm:px-9 sm:py-10">
            <div className="absolute -right-16 -top-28 h-80 w-80 rounded-full border-[42px] border-white/[0.07]" />
            <div className="absolute -bottom-36 right-52 h-72 w-72 rounded-full border-[35px] border-white/[0.07]" />
            <div className="relative z-10 flex flex-col justify-between gap-7 md:flex-row md:items-center">
              <div className="max-w-xl">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[1.8px] text-red-50">
                  <span className="h-1.5 w-1.5 rounded-full bg-white" />
                  Your journey starts here
                </span>
                <h2 className="mt-5 text-3xl font-black tracking-tight sm:text-4xl">
                  Hello, Passenger!
                  <br />
                  Where are you going?
                </h2>
                <p className="mt-3 max-w-md text-sm leading-6 text-red-100">
                  Book your bus tickets easily and enjoy a comfortable, reliable journey with ExpressLine.
                </p>
                <button
                  onClick={() => router.push("/booking")}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#D90016] shadow-md transition hover:bg-red-50"
                >
                  <BusFront size={18} /> Book a Trip <ArrowRight size={16} />
                </button>
              </div>
              <div className="hidden h-36 w-44 items-center justify-center rounded-3xl border border-white/20 bg-white/10 md:flex">
                <BusFront size={100} strokeWidth={1.1} className="text-white" />
              </div>
            </div>
          </section>

          {/* Bus search */}
          <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">Find your bus</h3>
                <p className="mt-1 text-xs text-slate-400">Search routes and book your next trip</p>
              </div>
              <span className="rounded-full bg-red-50 px-3 py-1.5 text-[10px] font-bold text-[#E00016]">
                EASY ONLINE BOOKING
              </span>
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-[1fr_1fr_1fr_0.8fr_auto]">
              <label className="block">
                <span className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-slate-400">From</span>
                <span className="flex h-12 items-center gap-2 rounded-xl border border-slate-200 px-3 focus-within:border-[#E00016]">
                  <MapPin size={18} className="shrink-0 text-[#E00016]" />
                  <input value={from} onChange={(e) => setFrom(e.target.value)} placeholder="Leaving from" className="w-full min-w-0 bg-transparent text-sm font-semibold text-slate-700 outline-none" />
                </span>
              </label>
              <label className="block">
                <span className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-slate-400">To</span>
                <span className="flex h-12 items-center gap-2 rounded-xl border border-slate-200 px-3 focus-within:border-[#E00016]">
                  <MapPin size={18} className="shrink-0 text-[#E00016]" />
                  <input value={to} onChange={(e) => setTo(e.target.value)} placeholder="Going to" className="w-full min-w-0 bg-transparent text-sm font-semibold text-slate-700 outline-none" />
                </span>
              </label>
              <label className="block">
                <span className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-slate-400">Journey date</span>
                <span className="flex h-12 items-center gap-2 rounded-xl border border-slate-200 px-3 focus-within:border-[#E00016]">
                  <CalendarDays size={18} className="shrink-0 text-[#E00016]" />
                  <input type="date" min={today} value={journeyDate} onChange={(e) => setJourneyDate(e.target.value)} className="w-full min-w-0 bg-transparent text-sm font-semibold text-slate-700 outline-none" />
                </span>
              </label>
              <label className="block">
                <span className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-slate-400">Passengers</span>
                <span className="flex h-12 items-center gap-2 rounded-xl border border-slate-200 px-3 focus-within:border-[#E00016]">
                  <Users size={18} className="shrink-0 text-[#E00016]" />
                  <select value={passengers} onChange={(e) => setPassengers(e.target.value)} className="w-full min-w-0 bg-transparent text-sm font-semibold text-slate-700 outline-none">
                    <option>1 Passenger</option>
                    <option>2 Passengers</option>
                    <option>3 Passengers</option>
                    <option>4 Passengers</option>
                    <option>5 Passengers</option>
                  </select>
                </span>
              </label>
              <div className="flex items-end">
                <button onClick={searchBuses} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#E00016] px-6 text-sm font-bold text-white shadow-lg shadow-red-100 transition hover:bg-[#B90012]">
                  <Search size={18} /> Search
                </button>
              </div>
            </div>
          </section>

          <ScheduledBusList onBook={bookListedBus} />

          {/* Stats */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              { label: "Total Bookings", value: "12", note: "All time bookings", icon: Ticket },
              { label: "Upcoming Trips", value: "01", note: "Your next adventure", icon: BusFront },
              { label: "Completed Trips", value: "11", note: "Journeys completed", icon: CheckCircleIcon },
              { label: "Reward Points", value: "450", note: "Available points", icon: Star },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div key={stat.label} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-[#E00016]">
                      <Icon size={21} />
                    </div>
                    <ArrowUpRight size={17} className="text-slate-300" />
                  </div>
                  <p className="mt-4 text-xs font-semibold text-slate-500">{stat.label}</p>
                  <h3 className="mt-1 text-3xl font-black tracking-tight text-slate-900">{stat.value}</h3>
                  <p className="mt-1 text-[11px] text-slate-400">{stat.note}</p>
                </div>
              );
            })}
          </section>

          {/* Upcoming trip */}
          <section className="grid grid-cols-1 gap-6 xl:grid-cols-[1.55fr_1fr]">
            <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5 sm:px-6">
                <div>
                  <h3 className="font-extrabold text-slate-900">Your upcoming journey</h3>
                  <p className="mt-1 text-xs text-slate-400">Your next active bus booking</p>
                </div>
                {upcomingJourney && (
                  <span className={`rounded-full px-3 py-1.5 text-[10px] font-bold ${journeyIsPending ? "bg-amber-50 text-amber-700" : "bg-emerald-50 text-emerald-600"}`}>
                    {journeyIsPending ? "PAYMENT PENDING" : journeyStatus.toUpperCase()}
                  </span>
                )}
              </div>
              {journeyLoading ? (
                <div className="space-y-3 p-5" role="status" aria-label="Loading upcoming journey">
                  <SkeletonBlock className="h-6 w-2/3" />
                  <SkeletonBlock className="h-16" />
                </div>
              ) : journeyError ? (
                <p role="alert" className="m-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{journeyError}</p>
              ) : !upcomingJourney ? (
                <div className="p-8 text-center">
                  <BusFront className="mx-auto text-slate-300" size={34} />
                  <p className="mt-3 font-bold text-slate-700">No upcoming journey yet</p>
                  <p className="mt-1 text-sm text-slate-500">Book a bus and your trip details will appear here.</p>
                  <button onClick={() => router.push("/booking")} className="mt-4 rounded-xl bg-[#E00016] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#B90012]">Book a trip</button>
                </div>
              ) : (
                <div className="p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-[#E00016]"><BusFront size={23} /></div>
                      <div>
                        <p className="text-sm font-extrabold text-slate-900">{upcomingJourney.bus?.busName || "Bus trip"}</p>
                        <p className="mt-1 text-xs text-slate-400">{[upcomingJourney.bus?.busNumber, upcomingJourney.bus?.busType].filter(Boolean).join(" · ") || "Your booked bus"}</p>
                      </div>
                    </div>
                    <p className="text-xs font-bold text-[#E00016]">{journeyBooking?.bookingReference || "Booking"}</p>
                  </div>
                  <div className="my-6 grid grid-cols-[1fr_auto_1fr] items-center gap-3 rounded-2xl bg-[#FFF7F7] p-4 sm:p-5">
                    <div>
                      <p className="text-2xl font-black text-slate-900">{journeyFrom.slice(0, 3).toUpperCase()}</p>
                      <p className="mt-1 text-xs font-semibold text-slate-500">{journeyFrom}</p>
                      <p className="mt-2 text-[11px] text-slate-400">{journeyDepartureTime}</p>
                    </div>
                    <div className="flex flex-col items-center gap-1 text-[#E00016]">
                      <div className="flex w-20 items-center">
                        <span className="h-2 w-2 rounded-full border-2 border-[#E00016] bg-white" />
                        <span className="h-px flex-1 border-t border-dashed border-[#E00016]" />
                        <BusFront size={17} />
                        <span className="h-px flex-1 border-t border-dashed border-[#E00016]" />
                        <span className="h-2 w-2 rounded-full bg-[#E00016]" />
                      </div>
                      <span className="text-[10px] font-semibold text-slate-400">Arrival {journeyArrivalTime}</span>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-black text-slate-900">{journeyTo.slice(0, 3).toUpperCase()}</p>
                      <p className="mt-1 text-xs font-semibold text-slate-500">{journeyTo}</p>
                      <p className="mt-2 text-[11px] text-slate-400">{journeyDeparture ? new Date(journeyDeparture).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "Date unavailable"}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                    <div><p className="text-[10px] font-bold uppercase text-slate-400">Travel date</p><p className="mt-1 text-xs font-bold text-slate-800">{journeyDeparture ? new Date(journeyDeparture).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—"}</p></div>
                    <div><p className="text-[10px] font-bold uppercase text-slate-400">Seats</p><p className="mt-1 text-xs font-bold text-slate-800">{journeySeats}</p></div>
                    <div><p className="text-[10px] font-bold uppercase text-slate-400">Passengers</p><p className="mt-1 text-xs font-bold text-slate-800">{journeyPassengers}</p></div>
                    <div><p className="text-[10px] font-bold uppercase text-slate-400">Total amount</p><p className="mt-1 text-xs font-black text-[#E00016]">{new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(journeyBooking?.totalAmount || 0))}</p></div>
                  </div>
                  {!journeyIsPending && (
                    <div className="mt-6 border-t border-slate-100 pt-5">
                      <button onClick={printJourneyTicket} className="rounded-xl border border-[#E00016] px-4 py-2.5 text-xs font-bold text-[#E00016] hover:bg-red-50">Print / Save ticket as PDF</button>
                    </div>
                  )}
                  {journeyIsPending && journeyBooking?._id && (
                    <div className="mt-6 border-t border-slate-100 pt-5">
                      <button onClick={() => router.push(`/payment/${journeyBooking._id}`)} className="rounded-xl bg-[#E00016] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#B90012]">Complete payment</button>
                    </div>
                  )}
                </div>
              )}
            </div>
            {/* Promo card */}
            <div className="relative overflow-hidden rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
              <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-red-50" />
              <div className="relative">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#E00016]">
                  <Gift size={13} /> Special offer
                </span>
                <h3 className="mt-5 max-w-xs text-2xl font-black leading-tight text-slate-900">
                  Make your next trip more rewarding.
                </h3>
                <p className="mt-3 max-w-xs text-sm leading-6 text-slate-500">
                  Explore available offers and enjoy great value on your next ExpressLine booking.
                </p>
                <div className="my-6 flex items-center gap-3 rounded-xl border border-dashed border-red-200 bg-red-50/70 p-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-[#E00016]">
                    <Star size={20} />
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-slate-900">450 reward points</p>
                    <p className="mt-0.5 text-[11px] text-slate-500">Your current rewards balance</p>
                  </div>
                </div>
                <button onClick={() => router.push("/offers")} className="flex items-center gap-2 rounded-xl bg-[#E00016] px-5 py-3 text-xs font-bold text-white transition hover:bg-[#B90012]">
                  Explore offers <ArrowRight size={15} />
                </button>
              </div>
            </div>
          </section>
          <footer className="flex flex-col items-center justify-between gap-2 border-t border-slate-200 py-6 text-center sm:flex-row">
            <p className="text-[11px] text-slate-400">© 2026 ExpressLine. All rights reserved.</p>
            <p className="text-[11px] text-slate-400">Travel easy. Travel safe. Travel ExpressLine.</p>
          </footer>
        </div>
      </main>
    </div>
  );
}

function CheckCircleIcon({ size = 20 }: { size?: number }) {
  return <span className="inline-flex"><ShieldCheck size={size} /></span>;
}
