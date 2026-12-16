"use client";

import PageChildren from "@/components/PageChildren";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, FileBarChart2, RefreshCw } from "lucide-react";
import axiosInstance from "@/services/axios/axiosInstance";
import { SkeletonBlock } from "@/components/PageSkeleton";

type ReportRow = Record<string, string | number | null | undefined> & { _id?: string };
type ReportsData = {
  period?: { start?: string; end?: string };
  dailyBookings?: ReportRow[];
  paymentSummary?: ReportRow[];
  paymentStatuses?: ReportRow[];
  couponUsage?: ReportRow[];
  routeRevenue?: ReportRow[];
  busOccupancy?: ReportRow[];
  customerReport?: ReportRow[];
  driverReport?: ReportRow[];
  monthlyBookings?: ReportRow[];
};

const defaultStart = () => {
  const date = new Date();
  date.setDate(date.getDate() - 30);
  return date.toISOString().slice(0, 10);
};
const today = () => new Date().toISOString().slice(0, 10);
const money = (value: unknown) => new Intl.NumberFormat("en-IN", {
  style: "currency", currency: "INR", maximumFractionDigits: 0,
}).format(Number(value) || 0);
const label = (value: unknown) => {
  if (value == null || value === "") return "—";
  if (typeof value === "object") {
    const route = value as { source?: string; destination?: string };
    if (route.source || route.destination) return `${route.source || "Origin"} → ${route.destination || "Destination"}`;
    return JSON.stringify(value);
  }
  return String(value);
};

function ReportTable({ title, rows, columns }: { title: string; rows: ReportRow[]; columns: { key: string; label: string; money?: boolean }[] }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <h2 className="border-b border-slate-100 px-5 py-4 text-base font-bold">{title}</h2>
      {!rows.length ? <p className="px-5 py-8 text-center text-sm text-slate-500">No data for this period.</p> : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr>{columns.map((column) => <th key={column.key} className="whitespace-nowrap px-5 py-3 font-bold">{column.label}</th>)}</tr></thead>
            <tbody>{rows.map((row, index) => <tr key={row._id || index} className="border-t border-slate-100">{columns.map((column) => <td key={column.key} className="whitespace-nowrap px-5 py-3 text-slate-700">{column.money ? money(row[column.key]) : label(row[column.key])}</td>)}</tr>)}</tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default function AdminReportsPage() {
  const router = useRouter();
  const [startDate, setStartDate] = useState(defaultStart);
  const [endDate, setEndDate] = useState(today);
  const [data, setData] = useState<ReportsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadReports = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await axiosInstance.get("/api/v1/admin/reports", { params: { startDate, endDate } });
      setData(response.data?.data ?? null);
    } catch (cause) {
      const message = (cause as { response?: { data?: { message?: string } } }).response?.data?.message;
      setError(message || "Reports could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate]);

  useEffect(() => { void loadReports(); }, [loadReports]);

  return <PageChildren>{(
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <button onClick={() => router.push("/admin/dashboard")} className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-900"><ArrowLeft size={16} /> Dashboard</button>
            <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[.2em] text-red-600"><FileBarChart2 size={15} /> Analytics</p>
            <h1 className="mt-1 text-3xl font-black">Reports</h1>
            <p className="mt-2 text-sm text-slate-500">Bookings, payments, routes, occupancy, customers, and drivers.</p>
          </div>
          <div className="flex flex-wrap items-end gap-3">
            <label className="grid gap-1 text-xs font-semibold text-slate-500">From<input type="date" value={startDate} max={endDate} onChange={(event) => setStartDate(event.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800" /></label>
            <label className="grid gap-1 text-xs font-semibold text-slate-500">To<input type="date" value={endDate} min={startDate} max={today()} onChange={(event) => setEndDate(event.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800" /></label>
            <button onClick={() => void loadReports()} disabled={loading} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold shadow-sm hover:bg-slate-50 disabled:opacity-60"><RefreshCw size={16} className={loading ? "animate-spin" : ""} /> Refresh</button>
          </div>
        </header>

        {error && <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</div>}
        {loading && !data ? <div className="grid gap-4 sm:grid-cols-2" role="status" aria-label="Loading reports">{Array.from({ length: 6 }, (_, index) => <SkeletonBlock key={index} className="h-48 bg-white" />)}</div> : data && (
          <div className="space-y-6">
            <p className="text-xs text-slate-500">Showing {data.period?.start ? new Date(data.period.start).toLocaleDateString("en-IN") : startDate} – {data.period?.end ? new Date(data.period.end).toLocaleDateString("en-IN") : endDate}</p>
            <div className="grid gap-6 xl:grid-cols-2">
              <ReportTable title="Daily bookings" rows={data.dailyBookings || []} columns={[{ key: "_id", label: "Date" }, { key: "bookings", label: "Bookings" }, { key: "seats", label: "Seats" }, { key: "revenue", label: "Revenue", money: true }]} />
              <ReportTable title="Payment summary" rows={data.paymentSummary || []} columns={[{ key: "_id", label: "Status" }, { key: "count", label: "Payments" }, { key: "amount", label: "Amount", money: true }]} />
              <ReportTable title="Revenue by route" rows={data.routeRevenue || []} columns={[{ key: "_id", label: "Route" }, { key: "bookings", label: "Bookings" }, { key: "revenue", label: "Revenue", money: true }]} />
              <ReportTable title="Bus occupancy" rows={data.busOccupancy || []} columns={[{ key: "busNumber", label: "Bus" }, { key: "trips", label: "Trips" }, { key: "occupiedSeats", label: "Occupied" }, { key: "capacity", label: "Capacity" }, { key: "occupancyPercent", label: "Occupancy %" }]} />
              <ReportTable title="Coupon usage" rows={data.couponUsage || []} columns={[{ key: "_id", label: "Coupon" }, { key: "uses", label: "Uses" }, { key: "discount", label: "Discount", money: true }]} />
              <ReportTable title="Monthly bookings" rows={data.monthlyBookings || []} columns={[{ key: "_id", label: "Month" }, { key: "bookings", label: "Bookings" }, { key: "seats", label: "Seats" }, { key: "revenue", label: "Revenue", money: true }]} />
              <ReportTable title="Top customers" rows={data.customerReport || []} columns={[{ key: "name", label: "Customer" }, { key: "email", label: "Email" }, { key: "bookings", label: "Bookings" }, { key: "revenue", label: "Revenue", money: true }]} />
              <ReportTable title="Driver activity" rows={data.driverReport || []} columns={[{ key: "name", label: "Driver" }, { key: "email", label: "Email" }, { key: "trips", label: "Trips" }, { key: "passengers", label: "Passengers" }]} />
            </div>
          </div>
        )}
      </div>
    </main>
  )}</PageChildren>;
}
