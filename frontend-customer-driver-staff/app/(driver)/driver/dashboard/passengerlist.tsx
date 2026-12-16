"use client";

import { Users } from "lucide-react";

export type DriverPassenger = {
  _id?: string;
  name?: string;
  age?: number | string;
  gender?: string;
  seatNumber?: string;
  bookingReference?: string;
};

export default function PassengerList({ passengers, error }: { passengers: DriverPassenger[]; error?: string }) {
  if (error) {
    return (
      <div role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-center">
        <p className="text-sm font-semibold text-amber-900">Passenger list unavailable</p>
        <p className="mt-1 text-xs leading-5 text-amber-800">{error}</p>
      </div>
    );
  }

  if (passengers.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-red-200 bg-white p-6 text-center">
        <Users size={27} className="mx-auto text-slate-300" />
        <p className="mt-2 text-sm font-semibold text-slate-600">No confirmed passengers</p>
        <p className="mt-1 text-xs text-slate-400">Passenger bookings will appear here.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="w-full min-w-[760px] text-left text-xs">
        <thead className="bg-slate-50 font-bold uppercase tracking-wider text-slate-500">
          <tr>
            <th className="px-5 py-4">Seat Number</th>
            <th className="px-5 py-4">Passenger Name</th>
            <th className="px-5 py-4">Age</th>
            <th className="px-5 py-4">Gender</th>
            <th className="px-5 py-4">Booking Reference</th>
          </tr>
        </thead>
        <tbody>
          {passengers.map((passenger, index) => (
            <tr
              key={passenger._id || `${passenger.seatNumber}-${index}`}
              className="border-t border-slate-100 transition hover:bg-red-50/40"
            >
              <td className="px-5 py-4">
                <span className="inline-flex rounded-lg bg-red-50 px-3 py-2 font-bold text-red-600">
                  {passenger.seatNumber || "—"}
                </span>
              </td>
              <td className="px-5 py-4 font-semibold text-slate-700">{passenger.name || "Passenger"}</td>
              <td className="px-5 py-4 font-medium text-slate-600">{passenger.age ?? "—"}</td>
              <td className="px-5 py-4 font-medium capitalize text-slate-600">{passenger.gender || "—"}</td>
              <td className="px-5 py-4 font-medium text-slate-500">{passenger.bookingReference || "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
