"use client";

import PageChildren from "@/components/PageChildren";
import { useRouter } from "next/navigation";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BusFront,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock3,
  RefreshCw,
  Route,
  Ticket,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";
import { SkeletonBlock } from "@/components/PageSkeleton";
import ContentPanel from "@/components/ContentPanel";
import useAdminDashboardData from "@/features/hooks/admindashboard/useAdminDashboardData";

const money = (amount = 0) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

const dateLabel = (value?: string) =>
  value
    ? new Date(value).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "—";

export default function AdminDashboard() {
  const router = useRouter();
  const { data, loading, error, refresh: loadDashboard } = useAdminDashboardData();

  const cards = [
    {
      label: "Total revenue",
      value: money(data?.totalRevenue),
      detail: `${money(data?.monthlyRevenue)} this month`,
      icon: Wallet,
      color: "text-emerald-700 bg-emerald-50",
      trend: "up",
    },
    {
      label: "Confirmed bookings",
      value: (data?.totalBookings ?? 0).toLocaleString("en-IN"),
      detail: `${data?.dailyBookings ?? 0} added today`,
      icon: Ticket,
      color: "text-indigo-700 bg-indigo-50",
      trend: "up",
    },
    {
      label: "Customers",
      value: (data?.totalCustomers ?? 0).toLocaleString("en-IN"),
      detail: "Registered accounts",
      icon: Users,
      color: "text-sky-700 bg-sky-50",
      trend: "flat",
    },
    {
      label: "Buses & routes",
      value: `${data?.totalBuses ?? 0} / ${data?.totalRoutes ?? 0}`,
      detail: "Active fleet / routes",
      icon: BusFront,
      color: "text-orange-700 bg-orange-50",
      trend: "flat",
    },
  ];
  const maxRouteRevenue = Math.max(
    1,
    ...(data?.topRoutes ?? []).map((route) => Number(route.revenue) || 0),
  );

  return <PageChildren>{(
    <div className="min-h-screen w-full min-w-0 bg-[#f6f7fb] text-slate-900">
      <main className="min-h-screen w-full min-w-0">
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-7">
          <div className="flex items-center gap-3">
            <div>
              <h1 className="text-lg font-bold">Dashboard</h1>
              <p className="hidden text-xs text-slate-500 sm:block">
                Your operations at a glance
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => void loadDashboard()}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-600 shadow-sm hover:bg-slate-50 disabled:opacity-60"
            >
              <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>
        </header>

        <div className="w-full space-y-6 p-4 sm:p-7">
          <section className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-red-700">Overview</p>
              <h2 className="mt-1 text-2xl font-black tracking-tight sm:text-3xl">
                Welcome back
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Here’s what’s happening across your bus service.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => router.push("/admin/bookings")}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-red-700"
              >
                <Ticket size={16} />
                Bookings
                <ArrowRight size={15} />
              </button>
              <button
                onClick={() => router.push("/admin/addbus")}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
              >
                <BusFront size={16} />
                Add bus
              </button>
            </div>
          </section>

          {error && (
            <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              <span>{error}</span>
              <button
                onClick={() => void loadDashboard()}
                className="font-bold underline"
              >
                Try again
              </button>
            </section>
          )}

          <ContentPanel className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map(({ label, value, detail, icon: Icon, color, trend }) => (
              <article
                key={label}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500">
                      {label}
                    </p>
                    <p className="mt-3 text-2xl font-black tracking-tight">
                      {loading ? (
                        <span className="inline-block h-7 w-24 animate-pulse rounded bg-slate-100" />
                      ) : (
                        value
                      )}
                    </p>
                  </div>
                  <span
                    className={`grid h-11 w-11 place-items-center rounded-xl ${color}`}
                  >
                    <Icon size={20} />
                  </span>
                </div>
                <div className="mt-4 flex items-center gap-1.5 text-xs text-slate-500">
                  {trend === "up" ? (
                    <TrendingUp size={14} className="text-emerald-600" />
                  ) : (
                    <Activity size={14} className="text-slate-400" />
                  )}
                  {detail}
                </div>
              </article>
            ))}
          </ContentPanel>

          <ContentPanel className="grid gap-5 xl:grid-cols-[1.35fr_1fr]">
            <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <div>
                  <h3 className="font-bold">Recent bookings</h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Latest customer reservations
                  </p>
                </div>
                <button
                  onClick={() => router.push("/admin/bookings")}
                  className="inline-flex items-center gap-1 text-xs font-bold text-red-700 hover:text-red-800"
                >
                  All bookings
                  <ChevronRight size={15} />
                </button>
              </div>
              {loading ? (
                <div className="space-y-4 p-5">
                  {[1, 2, 3, 4].map((item) => (
                    <div
                      key={item}
                      className="h-12 animate-pulse rounded-lg bg-slate-50"
                    />
                  ))}
                </div>
              ) : data?.recentBookings?.length ? (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[560px] text-left">
                    <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wide text-slate-400">
                      <tr>
                        <th className="px-5 py-3">Booking</th>
                        <th className="px-4 py-3">Customer</th>
                        <th className="px-4 py-3">Date</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-5 py-3 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {data.recentBookings.map((booking) => {
                        const customer =
                          typeof booking.userId === "object" && booking.userId
                            ? booking.userId
                            : undefined;
                        const status = (
                          booking.bookingStatus || "pending"
                        ).toLowerCase();
                        const confirmed = ["confirmed", "completed"].includes(
                          status,
                        );
                        return (
                          <tr
                            key={booking._id}
                            className="hover:bg-slate-50/70"
                          >
                            <td className="px-5 py-3.5 text-sm font-bold">
                              {booking.bookingReference ||
                                `#${booking._id.slice(-7)}`}
                            </td>
                            <td className="px-4 py-3.5">
                              <span className="block max-w-[150px] truncate text-sm font-semibold">
                                {customer?.name || "Customer"}
                              </span>
                              <span className="block max-w-[150px] truncate text-xs text-slate-400">
                                {customer?.email || "—"}
                              </span>
                            </td>
                            <td className="px-4 py-3.5 text-xs text-slate-500">
                              {dateLabel(booking.createdAt)}
                            </td>
                            <td className="px-4 py-3.5">
                              <span
                                className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold capitalize ${confirmed ? "bg-emerald-50 text-emerald-700" : status === "cancelled" ? "bg-slate-100 text-slate-500" : "bg-amber-50 text-amber-700"}`}
                              >
                                {status.replaceAll("_", " ")}
                              </span>
                            </td>
                            <td className="px-5 py-3.5 text-right text-sm font-bold">
                              {money(booking.totalAmount)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-10 text-center">
                  <Ticket className="mx-auto text-slate-300" size={26} />
                  <p className="mt-2 text-sm font-semibold">
                    No bookings to show yet
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    New reservations will appear here.
                  </p>
                </div>
              )}
            </article>

            <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold">Top routes</h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Revenue by confirmed route
                  </p>
                </div>
                <span className="grid h-9 w-9 place-items-center rounded-lg bg-orange-50 text-orange-700">
                  <Route size={17} />
                </span>
              </div>
              {loading ? (
                <div className="mt-6 space-y-5">
                  {[1, 2, 3].map((item) => (
                    <div
                      key={item}
                      className="h-10 animate-pulse rounded bg-slate-50"
                    />
                  ))}
                </div>
              ) : data?.topRoutes?.length ? (
                <div className="mt-6 space-y-5">
                  {data.topRoutes.slice(0, 5).map((route, index) => (
                    <div key={`${route.source}-${route.destination}-${index}`}>
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold">
                            {route.source || "Origin"}
                            <span className="mx-1.5 text-slate-300">→</span>
                            {route.destination || "Destination"}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-400">
                            {route.bookings ?? 0} bookings
                          </p>
                        </div>
                        <p className="shrink-0 text-sm font-bold">
                          {money(route.revenue)}
                        </p>
                      </div>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-red-500"
                          style={{
                            width: `${Math.max(4, (Number(route.revenue || 0) / maxRouteRevenue) * 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-12 text-center">
                  <Route className="mx-auto text-slate-300" size={25} />
                  <p className="mt-2 text-sm font-semibold">
                    Route data will appear here
                  </p>
                </div>
              )}
              <div className="mt-6 grid grid-cols-2 gap-3 border-t border-slate-100 pt-5">
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-xs text-slate-500">Seats booked</p>
                  <p className="mt-1 text-lg font-black">
                    {loading
                      ? "—"
                      : (data?.totalBookedSeats ?? 0).toLocaleString("en-IN")}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-xs text-slate-500">Payments this month</p>
                  <p className="mt-1 text-lg font-black">
                    {loading
                      ? "—"
                      : (data?.monthlyPayments ?? 0).toLocaleString("en-IN")}
                  </p>
                </div>
              </div>
            </article>
          </ContentPanel>

          <section className="grid gap-5 lg:grid-cols-2">
            <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-700">
                  <CheckCircle2 size={19} />
                </span>
                <div>
                  <h3 className="font-bold">Trip operations</h3>
                  <p className="text-xs text-slate-500">
                    Current trip status totals
                  </p>
                </div>
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                {loading ? (
                  <div className="flex w-full flex-wrap gap-2" role="status" aria-label="Loading trip statuses">
                    {Array.from({ length: 4 }, (_, index) => <SkeletonBlock key={index} className="h-16 min-w-28 flex-1" />)}
                  </div>
                ) : data?.tripStats?.length ? (
                  data.tripStats.map((trip) => (
                    <div
                      key={trip._id || "unknown"}
                      className="min-w-28 flex-1 rounded-xl bg-slate-50 px-4 py-3"
                    >
                      <p className="text-xs capitalize text-slate-500">
                        {(trip._id || "Other").replaceAll("_", " ")}
                      </p>
                      <p className="mt-1 text-xl font-black">{trip.count}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-slate-500">
                    No trips have been scheduled yet.
                  </p>
                )}
              </div>
            </article>
            <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-blue-700">
                  <CalendarDays size={19} />
                </span>
                <div>
                  <h3 className="font-bold">Today at a glance</h3>
                  <p className="text-xs text-slate-500">
                    A quick pulse on today’s activity
                  </p>
                </div>
              </div>
              <div className="mt-5 flex items-end justify-between gap-4">
                <div>
                  <p className="text-4xl font-black tracking-tight">
                    {loading ? "—" : (data?.dailyBookings ?? 0)}
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    confirmed bookings today
                  </p>
                </div>
                <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                  <Clock3 size={22} />
                </div>
              </div>
              <button
                onClick={() => router.push("/admin/reports")}
                className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-slate-700 hover:text-red-700"
              >
                View reports
                <ArrowUpRight size={15} />
              </button>
            </article>
          </section>

          <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 py-4 text-xs text-slate-400">
            <span>ExpressLine Admin</span>
            <span>Dashboard figures update when you refresh.</span>
          </footer>
        </div>
      </main>
    </div>
  )}</PageChildren>;
}
