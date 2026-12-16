"use client";

import PageChildren from "@/components/PageChildren";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Armchair, ArrowLeft, BusFront, Check, LayoutDashboard, Users } from "lucide-react";

type BusPreview = {
  busName?: string;
  busNumber?: string;
  busType?: string;
  from?: string;
  to?: string;
  departureDate?: string;
  totalSeats?: string;
};

export default function ViewSeatPage({ busId = "preview" }: { busId?: string }) {
  const [bus, setBus] = useState<BusPreview>({ totalSeats: "40", busType: "AC Seater" });
  const [selectedSeats, setSelectedSeats] = useState<number[]>([]);

  useEffect(() => {
    const busKey = busId === "preview" ? "bus-seat-preview" : `bus-seat:${busId}`;
    const savedBus = localStorage.getItem(busKey);
    const savedSeats = localStorage.getItem(`bus-seats:${busId}`);
    if (savedBus) {
      try {
        setBus(JSON.parse(savedBus) as BusPreview);
      } catch {
        localStorage.removeItem(busKey);
      }
    }
    if (savedSeats) {
      try {
        setSelectedSeats(JSON.parse(savedSeats) as number[]);
      } catch {
        localStorage.removeItem(`bus-seats:${busId}`);
      }
    }
  }, [busId]);

  const seatCount = Math.max(1, Math.min(100, Number(bus.totalSeats) || 40));
  const seats = useMemo(() => Array.from({ length: seatCount }, (_, index) => index + 1), [seatCount]);

  const toggleSeat = (seat: number) => {
    setSelectedSeats((current) => {
      const next = current.includes(seat) ? current.filter((item) => item !== seat) : [...current, seat];
      localStorage.setItem(`bus-seats:${busId}`, JSON.stringify(next));
      return next;
    });
  };

  return <PageChildren>{(
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
          <Link href="/admin/dashboard" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-600 text-white">
              <BusFront size={21} />
            </span>
            <span>
              <span className="block text-lg font-extrabold">Express<span className="text-red-600">line</span></span>
              <span className="block text-[10px] font-semibold tracking-[2px] text-slate-400">ADMIN PANEL</span>
            </span>
          </Link>
          <Link href="/admin/dashboard" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100">
            <LayoutDashboard size={17} /> <span className="hidden sm:inline">Dashboard</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link href="/addbus" className="mb-3 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-red-600">
              <ArrowLeft size={16} /> Back to Add Bus
            </Link>
            <h1 className="text-2xl font-extrabold sm:text-3xl">View Seat Layout</h1>
            <p className="mt-1 text-sm text-slate-500">Preview the seating arrangement for this bus.</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm">
            <div className="font-bold">{bus.busName || "New Bus"}</div>
            <div className="mt-1 text-slate-500">ID: {busId} · {bus.busNumber || "Bus details not saved"} · {bus.busType || "Bus"}</div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-5">
              <div>
                <h2 className="font-bold">Seat map</h2>
                <p className="mt-1 text-sm text-slate-500">
                  {bus.from && bus.to ? `${bus.from} → ${bus.to}` : "Bus seating preview"}
                  {bus.departureDate ? ` · ${bus.departureDate}` : ""}
                </p>
              </div>
              <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-600">{seatCount} seats</span>
            </div>

            <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-6">
              <div className="mb-5 flex items-center justify-between border-b border-dashed border-slate-300 pb-4 text-xs font-bold uppercase tracking-wider text-slate-400">
                <span>Front</span><span className="flex items-center gap-2"><BusFront size={16} /> Driver</span>
              </div>
              <div className="grid grid-cols-[repeat(2,minmax(0,1fr))_28px_repeat(2,minmax(0,1fr))] gap-x-2 gap-y-3 sm:gap-x-3">
                {seats.map((seat) => {
                  const selected = selectedSeats.includes(seat);
                  const column = (seat - 1) % 4;
                  return (
                    <button
                      key={seat}
                      type="button"
                      onClick={() => toggleSeat(seat)}
                      aria-pressed={selected}
                      aria-label={`Seat ${seat}${selected ? ", selected" : ", available"}`}
                      style={{ gridColumn: column < 2 ? column + 1 : column + 2 }}
                      className={`flex min-h-14 flex-col items-center justify-center rounded-xl border text-xs font-bold transition focus:outline-none focus:ring-2 focus:ring-red-300 ${selected ? "border-red-600 bg-red-600 text-white" : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:border-emerald-400 hover:bg-emerald-100"}`}
                    >
                      {selected ? <Check size={17} /> : <Armchair size={18} />}
                      <span className="mt-1">{seat}</span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-5 border-t border-dashed border-slate-300 pt-4 text-center text-xs font-bold uppercase tracking-wider text-slate-400">Rear</p>
            </div>
          </section>

          <aside className="space-y-5">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="font-bold">Seat status</h2>
              <div className="mt-4 space-y-3 text-sm">
                <div className="flex items-center justify-between"><span className="flex items-center gap-2 text-slate-600"><span className="h-3 w-3 rounded bg-emerald-100 ring-1 ring-emerald-300" /> Available</span><b>{seatCount - selectedSeats.length}</b></div>
                <div className="flex items-center justify-between"><span className="flex items-center gap-2 text-slate-600"><span className="h-3 w-3 rounded bg-red-600" /> Selected</span><b>{selectedSeats.length}</b></div>
              </div>
              <p className="mt-4 rounded-lg bg-amber-50 p-3 text-xs leading-5 text-amber-800">This is a preview. Seat selections are temporary and are not saved to a booking.</p>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="font-bold">Selected seats</h2>
              {selectedSeats.length ? (
                <p className="mt-3 text-sm text-slate-600">{selectedSeats.slice().sort((a, b) => a - b).map((seat) => `Seat ${seat}`).join(", ")}</p>
              ) : (
                <p className="mt-3 text-sm text-slate-500">Choose seats in the map to preview a selection.</p>
              )}
              {selectedSeats.length > 0 && (
                <button type="button" onClick={() => { setSelectedSeats([]); localStorage.setItem(`bus-seats:${busId}`, "[]"); }} className="mt-4 text-sm font-bold text-red-600 hover:text-red-700">Clear selection</button>
              )}
              <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4 text-xs text-slate-500"><Users size={15} /> {seatCount} total seats configured</div>
            </section>
          </aside>
        </div>
      </main>
    </div>
  )}</PageChildren>;
}
