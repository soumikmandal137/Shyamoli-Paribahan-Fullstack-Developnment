"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { deleteCookie } from "cookies-next";
import { ArrowLeft, BusFront, ChevronDown, ClipboardList, LayoutDashboard, LogOut, RefreshCw } from "lucide-react";
import PageChildren from "@/components/PageChildren";
import PassengerList from "../dashboard/passengerlist";
import useDriverDashboard from "@/features/hooks/driver/useDriverDashboard";

export default function DriverPassengerListPage() {
  const router = useRouter();
  const { trips, manifests, manifestErrors, passengerCount, loading, error, loadTrips } = useDriverDashboard();

  const logout = () => {
    deleteCookie("token", { path: "/" });
    deleteCookie("refresh-token", { path: "/" });
    sessionStorage.removeItem("bus-login-success");
    router.replace("/login");
  };

  return (
    <PageChildren>
      <main className="min-h-screen bg-[#f8fafc] text-slate-800">
        <div className="flex min-h-screen">
          <aside className="hidden w-[255px] shrink-0 flex-col border-r border-slate-200 bg-white md:flex">
            <div className="flex h-[76px] items-center gap-3 border-b border-slate-100 px-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-600 text-white shadow-lg shadow-red-200">
                <BusFront size={25} />
              </div>
              <div>
                <h2 className="text-xl font-black tracking-tight text-slate-900">Express<span className="text-red-600">Line</span></h2>
                <p className="text-[10px] font-bold uppercase tracking-[2px] text-slate-400">Driver Portal</p>
              </div>
            </div>

            <div className="px-5 pt-8">
              <p className="text-[10px] font-bold uppercase tracking-[2px] text-slate-400">Main Menu</p>
            </div>
            <nav className="mt-4 space-y-2 px-3">
              <a href="/driver/dashboard" className="flex items-center gap-3 rounded-xl px-4 py-3.5 text-sm font-semibold text-slate-600 transition hover:bg-red-50 hover:text-red-600">
                <LayoutDashboard size={19} /> Dashboard
              </a>
              <a href="#passenger-list" aria-current="page" className="flex items-center gap-3 rounded-xl bg-red-600 px-4 py-3.5 text-sm font-bold text-white shadow-md shadow-red-200">
                <ClipboardList size={19} /> Passenger List
              </a>
            </nav>

            <div className="mt-auto p-4">
              <div className="rounded-2xl bg-red-50 p-4">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-red-100 text-red-600"><BusFront size={21} /></div>
                <p className="text-sm font-bold text-slate-800">Drive Safely!</p>
                <p className="mt-1 text-xs leading-5 text-slate-500">Check your assigned trips and passenger details before departure.</p>
              </div>
              <p className="mt-5 text-center text-[11px] text-slate-400">Copyright 2026 ExpressLine</p>
            </div>
          </aside>

          <section className="min-w-0 flex-1">
            <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-7">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-600 text-white md:hidden"><BusFront size={21} /></div>
                <div>
                  <p className="text-sm font-bold text-slate-800">ExpressLine</p>
                  <p className="text-xs text-slate-400">Driver Workspace / Passenger List</p>
                </div>
              </div>
              <div className="flex items-center gap-3 sm:gap-5">
                <div className="flex items-center gap-2 border-l border-slate-200 pl-3 sm:pl-5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-600 text-sm font-bold text-white">D</div>
                  <div className="hidden sm:block">
                    <p className="text-sm font-bold text-slate-800">Driver Account</p>
                    <p className="text-xs text-slate-400">ExpressLine Partner</p>
                  </div>
                  <ChevronDown size={16} className="text-slate-400" />
                </div>
                <button type="button" onClick={logout} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600" aria-label="Sign out">
                  <LogOut size={17} /><span className="hidden sm:inline">Sign out</span>
                </button>
              </div>
            </header>

            <div id="passenger-list" className="mx-auto max-w-[1500px] px-4 py-7 sm:px-7 lg:px-9">
              <header className="mb-7 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <Link href="/driver/dashboard" className="mb-4 inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600">
                    <ArrowLeft size={16} /> Back to Dashboard
                  </Link>
                  <p className="text-xs font-bold uppercase tracking-wider text-red-600">DRIVER WORKSPACE</p>
                  <h1 className="mt-2 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">Passenger List</h1>
                  <p className="mt-2 text-sm text-slate-500">Confirmed passenger details for trips assigned directly to your driver account.</p>
                </div>
                <button type="button" onClick={() => void loadTrips()} disabled={loading} className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-60">
                  <RefreshCw size={16} className={loading ? "animate-spin" : ""} /> Refresh
                </button>
              </header>

              {error && <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}

              <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-100 px-5 py-5 sm:px-6">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600"><ClipboardList size={20} /></span>
                    <div>
                      <h2 className="font-extrabold text-slate-900">Passenger List</h2>
                      <p className="mt-1 text-xs text-slate-500">{passengerCount} passengers across {trips.length} trips</p>
                    </div>
                  </div>
                </div>

                {trips.length === 0 && !loading ? (
                  <p className="p-10 text-center text-sm text-slate-500">No trips are assigned directly to this driver account yet.</p>
                ) : (
                  <div className="space-y-5 p-5 sm:p-6">
                    {trips.map((trip) => {
                      const passengers = manifests[trip._id] || [];
                      return (
                        <article key={trip._id} className="rounded-xl border border-slate-200 p-4 sm:p-5">
                          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600"><BusFront size={20} /></span>
                              <div>
                                <h3 className="font-bold text-slate-800">{trip.busId?.busName || "Bus"} · {trip.busId?.busNumber || "No bus number"}</h3>
                                <p className="mt-1 text-xs text-slate-500">{trip.routeId?.sourceCity || "Origin"} → {trip.routeId?.destinationCity || "Destination"}</p>
                              </div>
                            </div>
                            <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">{passengers.length} passengers</span>
                          </div>
                          {manifests[trip._id] ? (
                            <PassengerList passengers={passengers} error={manifestErrors[trip._id]} />
                          ) : (
                            <p className="py-4 text-center text-sm text-slate-500">Loading passenger list...</p>
                          )}
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            </div>
          </section>
        </div>
      </main>
    </PageChildren>
  );
}
