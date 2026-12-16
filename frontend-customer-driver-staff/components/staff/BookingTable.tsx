import type { BookingTableProps } from "@/types/staff";

const dateFormatter = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
});

const dateLabel = (date?: string) =>
  date ? dateFormatter.format(new Date(date)) : "—";

export default function BookingTable({
  bookings,
  onComplete,
  onBoarding,
  onDropping,
}: BookingTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead className="text-slate-500">
          <tr>
            <th className="pb-3">Booking</th>
            <th>Customer</th>
            <th>Trip</th>
            <th>Seats</th>
            <th>Amount</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {bookings.map((booking) => (
            <tr key={booking._id} className="border-t border-red-100">
              <td className="py-3 font-semibold">
                {booking.bookingReference || "—"}
              </td>
              <td>{booking.userId?.name || booking.userId?.email || "—"}</td>
              <td>
                {booking.tripId?.routeId?.sourceCity || "—"} →{" "}
                {booking.tripId?.routeId?.destinationCity || "—"}
                <span className="block text-xs text-slate-500">
                  {dateLabel(booking.tripId?.departureAt)}
                </span>
              </td>
              <td>{booking.seatNumbers?.join(", ") || "—"}</td>
              <td>₹{Number(booking.totalAmount || 0).toLocaleString("en-IN")}</td>
              <td className="capitalize">
                {booking.bookingStatus || "—"} / {booking.paymentStatus || "—"}
              </td>
              <td>
                <div className="flex gap-2">
                  {booking.bookingStatus === "confirmed" &&
                    booking.paymentStatus === "paid" && (
                      <button
                        onClick={() => onComplete(booking)}
                        className="rounded-lg border border-red-200 px-2 py-1 text-xs hover:border-red-500"
                      >
                        Complete
                      </button>
                    )}
                  {onBoarding && (
                    <>
                      <button
                        onClick={() => onBoarding(booking)}
                        className="rounded-lg border border-red-200 px-2 py-1 text-xs"
                      >
                        Boarding
                      </button>
                      <button
                        onClick={() => onDropping?.(booking)}
                        className="rounded-lg border border-red-200 px-2 py-1 text-xs"
                      >
                        Dropping
                      </button>
                    </>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {bookings.length === 0 && (
        <p className="py-6 text-center text-slate-500">No bookings found.</p>
      )}
    </div>
  );
}
