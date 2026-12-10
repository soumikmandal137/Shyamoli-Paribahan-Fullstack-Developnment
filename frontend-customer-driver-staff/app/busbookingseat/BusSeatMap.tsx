"use client";

import { Armchair, BedDouble, LoaderPinwheel } from "lucide-react";
import type { Seat } from "@/types/booking";

interface BusSeatMapProps {
  seats?: Seat[];
  busType?: string | null;
  selectedSeats?: string[];
  onSeatClick?: (seat: Seat) => void;
}

export default function BusSeatMap({
  seats,
  busType,
  selectedSeats = [],
  onSeatClick,
}: BusSeatMapProps) {
  const seatList = Array.isArray(seats) ? seats : [];
  const isSleeper = busType === "SLEEPER";

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
      <div className="mb-8 flex justify-end border-b border-dashed border-slate-300 pb-5">
        <div className="flex items-center gap-2 rounded-xl bg-slate-100 px-4 py-3 text-sm font-semibold text-slate-600">
          <LoaderPinwheel size={22} /> Driver
        </div>
      </div>

      {seatList.length ? (
        <div className="mx-auto grid max-w-xl grid-cols-4 gap-3 sm:gap-5">
          {seatList.map((seat) => {
            const isSelected = selectedSeats.includes(seat.seatNumber);
            const isBooked = seat.isBooked;

            return (
              <button
                key={seat.seatNumber}
                type="button"
                disabled={isBooked || !onSeatClick}
                onClick={() => onSeatClick?.(seat)}
                className={`relative flex min-h-20 flex-col items-center justify-center rounded-xl border-2 p-3 transition-all duration-200 ${
                  isBooked
                    ? "cursor-not-allowed border-slate-300 bg-slate-200 text-slate-400"
                    : isSelected
                      ? "border-blue-600 bg-blue-600 text-white shadow-lg shadow-blue-200"
                      : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:border-emerald-500 hover:bg-emerald-100"
                }`}
              >
                {isSleeper ? <BedDouble size={24} /> : <Armchair size={24} />}
                <span className="mt-1 text-sm font-bold">{seat.seatNumber}</span>
                {isBooked && <span className="text-[10px] font-medium">Booked</span>}
              </button>
            );
          })}
        </div>
      ) : (
        <p className="py-8 text-center text-sm text-slate-500">
          Seat information is unavailable for this trip.
        </p>
      )}

      <div className="mt-8 flex flex-wrap justify-center gap-5 border-t border-slate-100 pt-6">
        <div className="flex items-center gap-2 text-sm text-slate-600"><span className="h-4 w-4 rounded border border-emerald-300 bg-emerald-100" />Available</div>
        <div className="flex items-center gap-2 text-sm text-slate-600"><span className="h-4 w-4 rounded bg-blue-600" />Selected</div>
        <div className="flex items-center gap-2 text-sm text-slate-600"><span className="h-4 w-4 rounded bg-slate-300" />Booked</div>
      </div>
    </div>
  );
}
