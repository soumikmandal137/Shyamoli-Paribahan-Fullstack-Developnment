"use client";

import PageChildren from "@/components/PageChildren";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, Pencil, RefreshCw, Route, Trash2, X } from "lucide-react";
import axiosInstance from "@/services/axios/axiosInstance";
import { SkeletonBlock } from "@/components/PageSkeleton";

type RouteItem = {
  _id: string;
  sourceCity?: string;
  destinationCity?: string;
  distanceKm?: number;
  estimatedDurationMinutes?: number;
  boardingPoints?: string[];
  droppingPoints?: string[];
  status?: string;
};

type RouteForm = {
  sourceCity: string;
  destinationCity: string;
  distanceKm: string;
  estimatedDurationMinutes: string;
  boardingPoints: string;
  droppingPoints: string;
  status: string;
};

const routeToForm = (route: RouteItem): RouteForm => ({
  sourceCity: route.sourceCity || "",
  destinationCity: route.destinationCity || "",
  distanceKm: String(route.distanceKm ?? ""),
  estimatedDurationMinutes: String(route.estimatedDurationMinutes ?? ""),
  boardingPoints: route.boardingPoints?.join(", ") || "",
  droppingPoints: route.droppingPoints?.join(", ") || "",
  status: route.status || "active",
});

const durationLabel = (minutes?: number) => {
  if (minutes == null) return "—";
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return [hours ? `${hours} hr${hours === 1 ? "" : "s"}` : "", remainder ? `${remainder} min` : ""]
    .filter(Boolean).join(" ") || "0 min";
};

export default function AdminRoutesPage() {
  const router = useRouter();
  const [routes, setRoutes] = useState<RouteItem[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingRoute, setEditingRoute] = useState<RouteItem | null>(null);
  const [editForm, setEditForm] = useState<RouteForm | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [saveSuccess, setSaveSuccess] = useState("");
  const [deletingRouteId, setDeletingRouteId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState("");

  const loadRoutes = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await axiosInstance.get("/api/v1/routes", {
        params: { page, limit: 10 },
      });
      setRoutes(Array.isArray(response.data?.data) ? response.data.data : []);
      setPages(Math.max(1, Number(response.data?.pagination?.pages) || 1));
      setTotal(Number(response.data?.pagination?.total) || 0);
    } catch (cause) {
      const message = (cause as { response?: { data?: { message?: string } } })
        .response?.data?.message;
      setError(message || "Routes could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    void loadRoutes();
  }, [loadRoutes]);

  useEffect(() => {
    if (page > pages) setPage(pages);
  }, [page, pages]);

  const openEditor = (route: RouteItem) => {
    setEditingRoute(route);
    setEditForm(routeToForm(route));
    setSaveError("");
    setSaveSuccess("");
  };

  const saveRoute = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingRoute || !editForm) return;
    setSaving(true);
    setSaveError("");
    setSaveSuccess("");
    if (editForm.sourceCity.trim().toLowerCase() === editForm.destinationCity.trim().toLowerCase()) {
      setSaveError("Departure and arrival cities must be different.");
      setSaving(false);
      return;
    }
    try {
      const response = await axiosInstance.patch(`/api/v1/admin/routes/${editingRoute._id}`, {
        sourceCity: editForm.sourceCity.trim(),
        destinationCity: editForm.destinationCity.trim(),
        distanceKm: Number(editForm.distanceKm),
        estimatedDurationMinutes: Number(editForm.estimatedDurationMinutes),
        boardingPoints: editForm.boardingPoints.split(",").map((point) => point.trim()).filter(Boolean),
        droppingPoints: editForm.droppingPoints.split(",").map((point) => point.trim()).filter(Boolean),
        status: editForm.status,
      });
      const updatedRoute: RouteItem = response.data?.data;
      setRoutes((current) => current.map((route) => route._id === updatedRoute._id ? updatedRoute : route));
      setSaveSuccess("Route updated successfully.");
      setEditingRoute(null);
      setEditForm(null);
    } catch (cause) {
      const message = (cause as { response?: { data?: { message?: string } } }).response?.data?.message;
      setSaveError(message || "The route could not be updated.");
    } finally {
      setSaving(false);
    }
  };

  const deleteRoute = async (route: RouteItem) => {
    const name = `${route.sourceCity || "Unknown"} to ${route.destinationCity || "Unknown"}`;
    if (!window.confirm(`Delete the route ${name}?`)) return;

    setDeletingRouteId(route._id);
    setDeleteError("");
    try {
      await axiosInstance.delete(`/api/v1/admin/routes/${route._id}`);
      setRoutes((current) => current.filter((item) => item._id !== route._id));
      if (routes.length === 1 && page === pages && page > 1) {
        setPage((current) => current - 1);
        setPages((current) => Math.max(1, current - 1));
      }
      setTotal((current) => Math.max(0, current - 1));
      setSaveSuccess("Route deleted successfully.");
    } catch (cause) {
      const message = (cause as { response?: { data?: { message?: string } } }).response?.data?.message;
      setDeleteError(message || "The route could not be deleted.");
    } finally {
      setDeletingRouteId(null);
    }
  };

  return <PageChildren>{(
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <button
              onClick={() => router.push("/admin/dashboard")}
              className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-900"
            >
              <ArrowLeft size={16} /> Dashboard
            </button>
            <p className="text-xs font-extrabold uppercase tracking-[.2em] text-red-600">Operations</p>
            <h1 className="mt-1 text-3xl font-black">Routes</h1>
            <p className="mt-2 text-sm text-slate-500">Manage routes and update their journey details. {total} total.</p>
          </div>
          <button
            onClick={() => void loadRoutes()}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold shadow-sm hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} /> Refresh
          </button>
        </header>

        {saveSuccess && <p role="status" className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-700">{saveSuccess}</p>}
        {deleteError && <p role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">{deleteError}</p>}

        {error ? (
          <section className="rounded-2xl border border-red-200 bg-white p-8 text-center">
            <p className="font-semibold text-red-700">{error}</p>
            <button onClick={() => void loadRoutes()} className="mt-4 text-sm font-bold text-red-700">Try again</button>
          </section>
        ) : loading ? (
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-5" role="status" aria-label="Loading routes">
            <div className="mb-4 grid grid-cols-[1fr_1fr_auto_auto_auto] gap-4 border-b border-slate-100 pb-3">
              {Array.from({ length: 5 }, (_, index) => <SkeletonBlock key={index} className="h-3 w-16" />)}
            </div>
            <div className="space-y-4">
              {Array.from({ length: 6 }, (_, index) => (
                <div key={index} className="grid grid-cols-[1fr_1fr_auto_auto_auto] items-center gap-4 border-b border-slate-100 pb-4 last:border-0">
                  <SkeletonBlock className="h-4 w-28" /><SkeletonBlock className="h-4 w-28" /><SkeletonBlock className="h-4 w-14" /><SkeletonBlock className="h-4 w-16" /><SkeletonBlock className="h-9 w-24" />
                </div>
              ))}
            </div>
          </section>
        ) : routes.length === 0 ? (
          <section className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <Route className="mx-auto text-slate-300" size={32} />
            <p className="mt-3 font-semibold">No routes found</p>
            <p className="mt-1 text-sm text-slate-500">Routes will appear here when they are added to the system.</p>
          </section>
        ) : (
          <section className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="grid min-w-[720px] grid-cols-[1fr_1fr_auto_auto_auto] gap-4 border-b border-slate-100 bg-slate-50 px-5 py-3 text-xs font-bold uppercase tracking-wide text-slate-500">
              <span>From</span><span>To</span><span>Distance</span><span>Duration</span><span>Actions</span>
            </div>
            {routes.map((item) => (
              <div key={item._id} className="grid min-w-[720px] grid-cols-[1fr_1fr_auto_auto_auto] items-center gap-4 border-b border-slate-100 px-5 py-4 last:border-0">
                <span className="font-semibold">{item.sourceCity || "—"}</span>
                <span className="font-semibold">{item.destinationCity || "—"}</span>
                <span className="text-sm text-slate-600">{item.distanceKm != null ? `${item.distanceKm} km` : "—"}</span>
                <span className="text-sm text-slate-600">{durationLabel(item.estimatedDurationMinutes)}</span>
                <div className="flex items-center gap-2">
                  <button onClick={() => openEditor(item)} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700"><Pencil size={14} /> Edit</button>
                  <button onClick={() => void deleteRoute(item)} disabled={deletingRouteId !== null} aria-label={`Delete ${item.sourceCity || "route"} to ${item.destinationCity || "route"}`} className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-xs font-bold text-red-700 transition hover:bg-red-50 disabled:cursor-wait disabled:opacity-60"><Trash2 size={14} />{deletingRouteId === item._id ? "Deleting…" : "Delete"}</button>
                </div>
              </div>
            ))}
            {pages > 1 && (
              <div className="flex min-w-[720px] items-center justify-between border-t border-slate-100 px-5 py-3">
                <span className="text-sm text-slate-500">Page {page} of {pages}</span>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page === 1 || loading} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-bold disabled:opacity-40">Previous</button>
                  <button type="button" onClick={() => setPage((current) => Math.min(pages, current + 1))} disabled={page === pages || loading} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-bold disabled:opacity-40">Next</button>
                </div>
              </div>
            )}
          </section>
        )}

        {editingRoute && editForm && <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget && !saving) { setEditingRoute(null); setEditForm(null); } }}>
          <form onSubmit={saveRoute} className="my-auto w-full max-w-2xl rounded-2xl bg-white shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-100 px-6 py-5"><div><p className="text-xs font-bold uppercase tracking-wider text-red-600">Route management</p><h2 className="mt-1 text-xl font-black text-slate-900">Edit route</h2></div><button type="button" aria-label="Close" disabled={saving} onClick={() => { setEditingRoute(null); setEditForm(null); }} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"><X size={19} /></button></div>
            <div className="grid gap-4 p-6 sm:grid-cols-2">
              {([ ["sourceCity", "Departure city"], ["destinationCity", "Arrival city"] ] as const).map(([key, label]) => <label key={key} className="text-sm font-semibold text-slate-700">{label}<input required value={editForm[key]} onChange={(event) => setEditForm({ ...editForm, [key]: event.target.value })} className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 font-normal outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100" /></label>)}
              <label className="text-sm font-semibold text-slate-700">Distance (km)<input required type="number" min="0" step="0.1" value={editForm.distanceKm} onChange={(event) => setEditForm({ ...editForm, distanceKm: event.target.value })} className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 font-normal outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100" /></label>
              <label className="text-sm font-semibold text-slate-700">Duration (minutes)<input required type="number" min="0" step="1" value={editForm.estimatedDurationMinutes} onChange={(event) => setEditForm({ ...editForm, estimatedDurationMinutes: event.target.value })} className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 font-normal outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100" /></label>
              <label className="text-sm font-semibold text-slate-700">Boarding points <span className="font-normal text-slate-400">(comma separated)</span><input value={editForm.boardingPoints} onChange={(event) => setEditForm({ ...editForm, boardingPoints: event.target.value })} className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 font-normal outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100" /></label>
              <label className="text-sm font-semibold text-slate-700">Dropping points <span className="font-normal text-slate-400">(comma separated)</span><input value={editForm.droppingPoints} onChange={(event) => setEditForm({ ...editForm, droppingPoints: event.target.value })} className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 font-normal outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100" /></label>
              <label className="text-sm font-semibold text-slate-700">Status<select value={editForm.status} onChange={(event) => setEditForm({ ...editForm, status: event.target.value })} className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 font-normal outline-none focus:border-red-400"><option value="active">Active</option><option value="paused">Paused</option><option value="inactive">Inactive</option></select></label>
            </div>
            {saveError && <p role="alert" className="mx-6 rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-700">{saveError}</p>}
            <div className="flex justify-end gap-3 border-t border-slate-100 px-6 py-4"><button type="button" disabled={saving} onClick={() => { setEditingRoute(null); setEditForm(null); }} className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50">Cancel</button><button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-60"><Check size={16} />{saving ? "Saving…" : "Save changes"}</button></div>
          </form>
        </div>}
      </div>
    </main>
  )}</PageChildren>;
}
