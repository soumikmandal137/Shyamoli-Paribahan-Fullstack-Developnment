
"use client";

import { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { deleteCookie } from "cookies-next";
import {
  BusFront,
  CalendarDays,
  ChevronDown,
  ClipboardList,
  Eye,
  LayoutDashboard,
  LogOut,
  MapPin,
  RefreshCw,
  Search,
  Users,
  Route,
  Ticket,
  CheckCircle2,
  Clock,
} from "lucide-react";

import axiosInstance from "@/services/axios/axiosInstance";
import { SkeletonBlock } from "@/components/PageSkeleton";

type Trip = {
  _id: string;
  departureAt?: string;
  departureDate?: string;
  departureTime?: string;
  arrivalTime?: string;
  status?: string;
  availableSeats?: number;
  baseFare?: number;
  routeId?: {
    sourceCity?: string;
    destinationCity?: string;
  };
  busId?: {
    busName?: string;
    busNumber?: string;
    busType?: string;
  };
};

type Passenger = {
  _id?: string;
  name?: string;
  seatNumber?: string;
  bookingReference?: string;
};

export default function DriverDashboardPage() {
  const router = useRouter();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [manifests, setManifests] = useState<
    Record<string, Passenger[]>
  >({});
  const [loadingManifest, setLoadingManifest] = useState<string | null>(
    null
  );
  const [updatingTripId, setUpdatingTripId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const logout = () => {
    deleteCookie("token", { path: "/" });
    deleteCookie("refresh-token", { path: "/" });
    sessionStorage.removeItem("bus-login-success");
    router.replace("/login");
  };

  const loadTrips = useCallback(async (showLoading = true) => {
    if (showLoading) setLoading(true);
    setError("");

    try {
      const response = await axiosInstance.get(
        "/api/v1/driver/trips?page=1&limit=100"
      );

      const assignedTrips: Trip[] = response.data?.data || [];

      setTrips(assignedTrips);

      const manifestResults = await Promise.all(
        assignedTrips.map(async (trip) => {
          try {
            const manifest = await axiosInstance.get(
              `/api/v1/trips/${trip._id}/manifest`
            );

            return [
              trip._id,
              manifest.data?.data || [],
            ] as const;
          } catch {
            return [trip._id, []] as const;
          }
        })
      );

      setManifests(Object.fromEntries(manifestResults));
    } catch (cause) {
      const apiError = cause as {
        response?: { data?: { message?: string } };
        message?: string;
      };

      setError(
        apiError.response?.data?.message ||
          apiError.message ||
          "Could not load your trips."
      );
    } finally {
      if (showLoading) setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    let refreshTimer: number | undefined;

    const verifyRoleAndLoadTrips = async () => {
      try {
        const response = await axiosInstance.get("/auth/me");
        if (!active) return;

        const role = String(response.data?.data?.role || "").trim().toLowerCase();
        if (role === "staff") {
          router.replace("/staff/dashboard");
          return;
        }
        if (role !== "driver") {
          router.replace(role === "customer" ? "/user/dashboard" : "/login");
          return;
        }

        void loadTrips();
        refreshTimer = window.setInterval(() => {
          void loadTrips(false);
        }, 30_000);
      } catch {
        if (active) router.replace("/login");
      }
    };

    void verifyRoleAndLoadTrips();
    return () => {
      active = false;
      if (refreshTimer !== undefined) window.clearInterval(refreshTimer);
    };
  }, [loadTrips, router]);

  const completeTrip = async (tripId: string) => {
    setUpdatingTripId(tripId);
    setError("");
    try {
      const response = await axiosInstance.patch(
        `/api/v1/driver/trips/${tripId}/status`,
        { status: "completed" },
      );
      const updatedTrip = response.data?.data as Trip | undefined;
      setTrips((current) => current.map((trip) =>
        trip._id === tripId ? { ...trip, ...updatedTrip, status: "completed" } : trip,
      ));
      await loadTrips(false);
    } catch (cause) {
      const apiError = cause as {
        response?: { data?: { message?: string } };
        message?: string;
      };
      setError(
        apiError.response?.data?.message ||
          apiError.message ||
          "Could not mark this trip as completed.",
      );
    } finally {
      setUpdatingTripId(null);
    }
  };

  const loadManifest = async (tripId: string) => {
    setLoadingManifest(tripId);

    try {
      const response = await axiosInstance.get(
        `/api/v1/trips/${tripId}/manifest`
      );

      setManifests((current) => ({
        ...current,
        [tripId]: response.data?.data || [],
      }));
    } catch (cause) {
      const apiError = cause as {
        response?: { data?: { message?: string } };
        message?: string;
      };

      setError(
        apiError.response?.data?.message ||
          apiError.message ||
          "Could not load the passenger manifest."
      );
    } finally {
      setLoadingManifest(null);
    }
  };

  const filteredTrips = useMemo(() => {
    return trips.filter((trip) => {
      const searchText =
        `${trip.busId?.busName || ""} ${
          trip.busId?.busNumber || ""
        } ${trip.routeId?.sourceCity || ""} ${
          trip.routeId?.destinationCity || ""
        }`.toLowerCase();

      const matchesSearch = searchText.includes(
        search.trim().toLowerCase()
      );

      const matchesStatus =
        statusFilter === "all" ||
        (trip.status || "scheduled").toLowerCase() === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [trips, search, statusFilter]);

  const passengerCount = Object.values(manifests).reduce(
    (total, passengers) => total + passengers.length,
    0
  );

  const upcomingCount = trips.filter((trip) => {
    const status = (trip.status || "scheduled").toLowerCase();
    if (["completed", "cancelled"].includes(status)) return false;
    const departure = trip.departureAt || trip.departureDate;
    if (departure) return new Date(departure).getTime() >= Date.now();
    return !["boarding", "departed", "running"].includes(status);
  }).length;

  const completedCount = trips.filter(
    (trip) => (trip.status || "").toLowerCase() === "completed"
  ).length;

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-50 text-green-700 border-green-200";
      case "boarding":
        return "bg-orange-50 text-orange-700 border-orange-200";
      case "running":
      case "departed":
        return "bg-blue-50 text-blue-700 border-blue-200";
      case "delayed":
        return "bg-red-50 text-red-700 border-red-200";
      default:
        return "bg-red-50 text-red-700 border-red-200";
    }
  };

  const formatDate = (date?: string) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatTime = (trip: Trip) => {
    const departure = trip.departureAt || trip.departureDate;

    return (
      trip.departureTime ||
      (departure
        ? new Date(departure).toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
          })
        : "Time TBD")
    );
  };

  return (
    <main className="min-h-screen bg-[#f8fafc] text-slate-800">
      <div className="flex min-h-screen">

        {/* SIDEBAR */}
        <aside className="hidden w-[255px] shrink-0 flex-col bg-white border-r border-slate-200 md:flex">

          <div className="flex h-[76px] items-center gap-3 border-b border-slate-100 px-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-600 text-white shadow-lg shadow-red-200">
              <BusFront size={25} />
            </div>

            <div>
              <h2 className="text-xl font-black tracking-tight text-slate-900">
                Express<span className="text-red-600">Line</span>
              </h2>
              <p className="text-[10px] font-bold uppercase tracking-[2px] text-slate-400">
                Driver Portal
              </p>
            </div>
          </div>

          <div className="px-5 pt-8">
            <p className="text-[10px] font-bold uppercase tracking-[2px] text-slate-400">
              Main Menu
            </p>
          </div>

          <nav className="mt-4 space-y-2 px-3">

            <a
              href="#dashboard"
              className="flex items-center gap-3 rounded-xl bg-red-600 px-4 py-3.5 text-sm font-bold text-white shadow-md shadow-red-200"
            >
              <LayoutDashboard size={19} />
              Dashboard
            </a>

            <a
              href="#assigned-trips"
              className="flex items-center gap-3 rounded-xl px-4 py-3.5 text-sm font-semibold text-slate-600 transition hover:bg-red-50 hover:text-red-600"
            >
              <BusFront size={19} />
              My Assigned Trips
            </a>

            <a
              href="#passenger-manifests"
              className="flex items-center gap-3 rounded-xl px-4 py-3.5 text-sm font-semibold text-slate-600 transition hover:bg-red-50 hover:text-red-600"
            >
              <ClipboardList size={19} />
              Passenger List
            </a>

          </nav>

          {/* SIDEBAR BOTTOM */}
          <div className="mt-auto p-4">
            <div className="rounded-2xl bg-red-50 p-4">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-red-100 text-red-600">
                <BusFront size={21} />
              </div>

              <p className="text-sm font-bold text-slate-800">
                Drive Safely!
              </p>

              <p className="mt-1 text-xs leading-5 text-slate-500">
                Check your assigned trips and passenger details before departure.
              </p>
            </div>

            <p className="mt-5 text-center text-[11px] text-slate-400">
              © 2026 ExpressLine
            </p>
          </div>

        </aside>

        {/* MAIN CONTENT */}
        <section id="dashboard" className="min-w-0 flex-1">

          {/* TOP NAVBAR */}
          <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-7">

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-600 text-white md:hidden">
                <BusFront size={21} />
              </div>

              <div>
                <p className="text-sm font-bold text-slate-800">
                  ExpressLine
                </p>
                <p className="text-xs text-slate-400">
                  Driver Workspace / Dashboard
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 sm:gap-5">


              <div className="flex items-center gap-2 border-l border-slate-200 pl-3 sm:pl-5">

                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-600 text-sm font-bold text-white">
                  D
                </div>

                <div className="hidden sm:block">
                  <p className="text-sm font-bold text-slate-800">
                    Driver Account
                  </p>
                  <p className="text-xs text-slate-400">
                    ExpressLine Partner
                  </p>
                </div>

                <ChevronDown
                  size={16}
                  className="text-slate-400"
                />

              </div>

              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                aria-label="Sign out"
              >
                <LogOut size={17} />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </div>
          </header>

          {/* DASHBOARD BODY */}
          <div className="mx-auto max-w-[1500px] px-4 py-7 sm:px-7 lg:px-9">

            {/* PAGE TITLE */}
            <div className="mb-7 flex flex-wrap items-center justify-between gap-4">

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-red-600">
                  DRIVER OVERVIEW
                </p>

                <h1 className="mt-2 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
                  Welcome Back, Driver!
                </h1>

                <p className="mt-2 text-sm text-slate-500">
                  Manage your assigned buses, trips and passenger bookings.
                </p>
              </div>

              <button
                onClick={() => void loadTrips()}
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-red-200 transition hover:bg-red-700 disabled:opacity-60"
              >
                <RefreshCw
                  size={16}
                  className={loading ? "animate-spin" : ""}
                />
                Refresh Data
              </button>

            </div>

            {/* ERROR MESSAGE */}
            {error && (
              <div
                role="alert"
                className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            {/* STATISTICS */}
            <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

              {/* ASSIGNED TRIPS */}
              <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-slate-500">
                      Assigned Trips
                    </p>
                    <h2 className="mt-3 text-3xl font-black text-slate-900">
                      {trips.length}
                    </h2>
                    <p className="mt-1 text-xs text-slate-400">
                      Total assigned trips
                    </p>
                  </div>

                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
                    <BusFront size={24} />
                  </div>
                </div>
              </div>

              {/* PASSENGERS */}
              <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-slate-500">
                      Confirmed Passengers
                    </p>
                    <h2 className="mt-3 text-3xl font-black text-slate-900">
                      {passengerCount}
                    </h2>
                    <p className="mt-1 text-xs text-slate-400">
                      Across loaded manifests
                    </p>
                  </div>

                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                    <Users size={24} />
                  </div>
                </div>
              </div>

              {/* UPCOMING */}
              <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-slate-500">
                      Upcoming Trips
                    </p>
                    <h2 className="mt-3 text-3xl font-black text-slate-900">
                      {upcomingCount}
                    </h2>
                    <p className="mt-1 text-xs text-slate-400">
                      Not completed or cancelled
                    </p>
                  </div>

                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <Clock size={24} />
                  </div>
                </div>
              </div>

              {/* COMPLETED */}
              <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-slate-500">
                      Completed Trips
                    </p>
                    <h2 className="mt-3 text-3xl font-black text-slate-900">
                      {completedCount}
                    </h2>
                    <p className="mt-1 text-xs text-slate-400">
                      Successfully completed
                    </p>
                  </div>

                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-green-600">
                    <CheckCircle2 size={24} />
                  </div>
                </div>
              </div>

            </div>

            {/* ASSIGNED TRIPS */}
            <section
              id="assigned-trips"
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
            >

              {/* SECTION HEADER */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-5 sm:px-6">

                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">
                    My Assigned Trips
                  </h2>

                  <p className="mt-1 text-xs text-slate-500">
                    View your bus schedule and confirmed bookings.
                  </p>
                </div>

                <span className="rounded-full bg-red-50 px-4 py-2 text-xs font-bold text-red-600">
                  {filteredTrips.length} Trips
                </span>

              </div>

              {/* SEARCH AND FILTER */}
              <div className="flex flex-wrap gap-3 border-b border-slate-100 bg-slate-50/70 px-5 py-4 sm:px-6">

                <label className="flex min-w-[220px] flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-400 transition focus-within:border-red-500 sm:max-w-sm">
                  <Search size={17} />

                  <input
                    value={search}
                    onChange={(event) =>
                      setSearch(event.target.value)
                    }
                    placeholder="Search bus or route..."
                    className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
                  />
                </label>

                <select
                  value={statusFilter}
                  onChange={(event) =>
                    setStatusFilter(event.target.value)
                  }
                  aria-label="Filter trips by status"
                  className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-600 outline-none transition focus:border-red-500"
                >
                  <option value="all">All Statuses</option>
                  <option value="scheduled">Scheduled</option>
                  <option value="boarding">Boarding</option>
                  <option value="departed">Departed</option>
                  <option value="running">Running</option>
                  <option value="completed">Completed</option>
                  <option value="delayed">Delayed</option>
                </select>

              </div>

              {/* LOADING */}
              {loading ? (
                <div className="space-y-3 p-5" role="status" aria-label="Loading assigned trips">
                  {Array.from({ length: 4 }, (_, index) => <SkeletonBlock key={index} className="h-20" />)}
                </div>
              ) : trips.length === 0 ? (
                <div className="p-16 text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-500">
                    <BusFront size={32} />
                  </div>

                  <h3 className="mt-4 font-bold text-slate-800">
                    No Trips Assigned Yet
                  </h3>

                  <p className="mt-2 text-sm text-slate-500">
                    Trips appear here after an admin assigns them to your driver account. Confirmed passenger details update automatically.
                  </p>
                </div>
              ) : filteredTrips.length === 0 ? (
                <div className="p-12 text-center">
                  <Search
                    size={30}
                    className="mx-auto text-slate-300"
                  />
                  <p className="mt-3 font-semibold text-slate-700">
                    No trips found
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    Try changing your search or status filter.
                  </p>
                </div>
              ) : (

                /* TRIPS TABLE */
                <div className="overflow-x-auto">

                  <table className="w-full min-w-[900px] text-left text-sm">

                    <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="px-6 py-4">Bus Details</th>
                        <th className="px-4 py-4">Bus Number</th>
                        <th className="px-4 py-4">Route</th>
                        <th className="px-4 py-4">Departure</th>
                        <th className="px-4 py-4">Passengers</th>
                        <th className="px-4 py-4">Status</th>
                        <th className="px-6 py-4 text-right">
                          Action
                        </th>
                      </tr>
                    </thead>

                    <tbody>

                      {filteredTrips.map((trip) => {
                        const departure =
                          trip.departureAt || trip.departureDate;

                        const passengers =
                          manifests[trip._id] || [];

                        const status = (
                          trip.status || "scheduled"
                        ).toLowerCase();

                        return (
                          <Fragment key={trip._id}>

                            <tr className="border-t border-slate-100 transition hover:bg-red-50/30">

                              {/* BUS DETAILS */}
                              <td className="px-6 py-5">
                                <div className="flex items-center gap-3">

                                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                                    <BusFront size={21} />
                                  </div>

                                  <div>
                                    <p className="font-bold text-slate-800">
                                      {trip.busId?.busName || "Bus"}
                                    </p>

                                    <p className="mt-1 text-xs text-slate-400">
                                      {trip.busId?.busType || "Passenger Bus"}
                                    </p>
                                  </div>

                                </div>
                              </td>

                              {/* BUS NUMBER */}
                              <td className="px-4 py-5">
                                <span className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700">
                                  {trip.busId?.busNumber || "—"}
                                </span>
                              </td>

                              {/* ROUTE */}
                              <td className="px-4 py-5">
                                <div className="flex items-center gap-2 text-slate-600">

                                  <MapPin
                                    size={16}
                                    className="shrink-0 text-red-600"
                                  />

                                  <div>
                                    <p className="font-semibold">
                                      {trip.routeId?.sourceCity || "Origin"}
                                    </p>

                                    <p className="my-1 text-xs text-slate-400">
                                      ↓
                                    </p>

                                    <p className="font-semibold">
                                      {trip.routeId?.destinationCity ||
                                        "Destination"}
                                    </p>
                                  </div>

                                </div>
                              </td>

                              {/* DEPARTURE */}
                              <td className="px-4 py-5">
                                <p className="font-bold text-slate-800">
                                  {formatDate(departure)}
                                </p>

                                <p className="mt-1 text-xs font-semibold text-red-600">
                                  {formatTime(trip)}
                                </p>

                              </td>

                              {/* PASSENGERS */}
                              <td className="px-4 py-5">
                                <div className="flex items-center gap-2">

                                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-50 text-orange-600">
                                    <Users size={16} />
                                  </div>

                                  <span className="font-bold text-slate-700">
                                    {passengers.length}
                                  </span>

                                </div>
                              </td>

                              {/* STATUS */}
                              <td className="px-4 py-5">
                                <span
                                  className={`inline-flex items-center rounded-full border px-3 py-1.5 text-[11px] font-bold capitalize ${getStatusStyle(status)}`}
                                >
                                  {status}
                                </span>
                              </td>

                              {/* ACTION */}
                              <td className="px-6 py-5 text-right">
                                <div className="flex flex-col items-end gap-2">
                                  <button
                                    onClick={() => void loadManifest(trip._id)}
                                    disabled={loadingManifest === trip._id}
                                    className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-white px-3 py-2.5 text-xs font-bold text-red-600 transition hover:bg-red-600 hover:text-white disabled:opacity-50"
                                  >
                                    <Eye size={15} />
                                    {loadingManifest === trip._id ? "Loading..." : "View Passengers"}
                                  </button>
                                  {!['completed', 'cancelled'].includes(status) && (
                                    <button
                                      onClick={() => void completeTrip(trip._id)}
                                      disabled={updatingTripId === trip._id}
                                      className="rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                                    >
                                      {updatingTripId === trip._id ? "Updating..." : "Mark Completed"}
                                    </button>
                                  )}
                                </div>
                              </td>

                            </tr>

                            {/* PASSENGER MANIFEST */}
                            {manifests[trip._id] && (
                              <tr
                                id={
                                  trip._id === filteredTrips[0]?._id
                                    ? "passenger-manifests"
                                    : undefined
                                }
                                className="border-t border-slate-100 bg-red-50/30"
                              >
                                <td
                                  colSpan={7}
                                  className="px-5 py-6 sm:px-7"
                                >

                                  <div className="mb-4 flex items-center gap-3">

                                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-600 text-white">
                                      <ClipboardList size={18} />
                                    </div>

                                    <div>
                                      <h3 className="font-bold text-slate-800">
                                        Confirmed Passenger List
                                      </h3>

                                      <p className="text-xs text-slate-500">
                                        Passengers booked for this trip
                                      </p>
                                    </div>

                                    <span className="ml-auto rounded-full bg-white px-3 py-1.5 text-xs font-bold text-red-600 shadow-sm">
                                      {passengers.length} Passengers
                                    </span>

                                  </div>

                                  {passengers.length === 0 ? (
                                    <div className="rounded-xl border border-dashed border-red-200 bg-white p-6 text-center">

                                      <Users
                                        size={27}
                                        className="mx-auto text-slate-300"
                                      />

                                      <p className="mt-2 text-sm font-semibold text-slate-600">
                                        No confirmed passengers
                                      </p>

                                      <p className="mt-1 text-xs text-slate-400">
                                        Passenger bookings will appear here.
                                      </p>

                                    </div>
                                  ) : (

                                    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">

                                      <table className="w-full min-w-[550px] text-left text-xs">

                                        <thead className="bg-slate-50 font-bold uppercase tracking-wider text-slate-500">
                                          <tr>
                                            <th className="px-5 py-4">
                                              Seat Number
                                            </th>

                                            <th className="px-5 py-4">
                                              Passenger Name
                                            </th>

                                            <th className="px-5 py-4">
                                              Booking Reference
                                            </th>
                                          </tr>
                                        </thead>

                                        <tbody>
                                          {passengers.map(
                                            (passenger, index) => (
                                              <tr
                                                key={
                                                  passenger._id ||
                                                  `${passenger.seatNumber}-${index}`
                                                }
                                                className="border-t border-slate-100 transition hover:bg-red-50/40"
                                              >

                                                <td className="px-5 py-4">
                                                  <span className="inline-flex rounded-lg bg-red-50 px-3 py-2 font-bold text-red-600">
                                                    {passenger.seatNumber ||
                                                      "—"}
                                                  </span>
                                                </td>

                                                <td className="px-5 py-4 font-semibold text-slate-700">
                                                  {passenger.name ||
                                                    "Passenger"}
                                                </td>

                                                <td className="px-5 py-4 font-medium text-slate-500">
                                                  {passenger.bookingReference ||
                                                    "—"}
                                                </td>

                                              </tr>
                                            )
                                          )}
                                        </tbody>

                                      </table>

                                    </div>
                                  )}

                                </td>
                              </tr>
                            )}

                          </Fragment>
                        );
                      })}

                    </tbody>
                  </table>
                </div>
              )}

            </section>

            {/* FOOTER NOTE */}
            <div className="mt-6 flex flex-wrap items-center gap-2 rounded-xl border border-red-100 bg-white px-5 py-4">

              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-50 text-red-600">
                <Ticket size={18} />
              </div>

              <div>
                <p className="text-xs font-bold text-slate-800">
                  Passenger Booking Information
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Passenger counts are based on confirmed bookings from your assigned trips.
                </p>
              </div>

            </div>

          </div>
        </section>
      </div>
    </main>
  );
}
