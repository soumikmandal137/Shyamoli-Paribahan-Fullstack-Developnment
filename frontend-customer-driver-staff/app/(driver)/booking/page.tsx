"use client";

import PageChildren from "@/components/PageChildren";
import {
  Armchair,
  ArrowRight,
  BusFront,
  CalendarDays,
  MapPin,
  Search,
  Ticket,
} from "lucide-react";
import Link from "next/link";
import useBookingForm, { type BookingSearch } from "@/features/hooks/booking/bookingform";
import { BookingPageSkeleton, SkeletonBlock } from "@/components/PageSkeleton";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100";
const invalidInputClass =
  "!border-red-500 focus:!border-red-500 focus:!ring-red-100";

export default function BookingPage({ initialSearch }: { initialSearch?: BookingSearch } = {}) {
  const form = useBookingForm(initialSearch);
  if (form.loadingRoutes) return <BookingPageSkeleton />;
  const sourceCities = [...new Set(form.routes.map((route) => route.sourceCity.trim().toLowerCase()))].sort();
  const destinationCities = [...new Set(
    form.routes
      .filter((route) => !form.from || route.sourceCity.trim().toLowerCase() === form.from)
      .map((route) => route.destinationCity.trim().toLowerCase()),
  )].sort();
  const currency = (amount: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);

  return <PageChildren>{(
    <main className="min-h-screen bg-slate-50 px-4 py-10 text-slate-900 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8">
          <Link
            href="/user/dashboard"
            className="mb-5 inline-flex items-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 shadow-sm transition hover:border-blue-300 hover:text-blue-700"
          >
            Back to dashboard
          </Link>
          <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
            GoBus · Book a trip
          </p>
          <h1 className="mt-2 text-3xl font-black">Where are you headed?</h1>
          <p className="mt-2 text-slate-500">
            Find a bus, choose your seats, and add passenger details.
          </p>
        </header>

        <form
          onSubmit={form.searchTrips}
          noValidate
          className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:grid-cols-[1fr_1fr_1fr_auto] md:items-end"
        >
          <label className="text-sm font-semibold">
            From
            <select
              className={`${inputClass} mt-2 ${form.validationErrors.from ? invalidInputClass : ""}`}
              aria-invalid={Boolean(form.validationErrors.from)}
              aria-describedby={form.validationErrors.from ? "from-error" : undefined}
              value={form.from}
              onChange={(e) => {
                form.clearValidationError("from");
                form.setFrom(e.target.value);
                if (!form.routes.some((route) =>
                  route.sourceCity.toLowerCase() === e.target.value &&
                  route.destinationCity.toLowerCase() === form.to,
                )) {
                  form.setTo("");
                  form.clearValidationError("to");
                }
              }}
              onBlur={() => void form.validateSearchField("from")}
              disabled={form.loadingRoutes || sourceCities.length === 0}
            >
              <option value="">{form.loadingRoutes ? "Loading routes…" : "Choose departure city"}</option>
              {sourceCities.map((city) => <option key={city} value={city}>{city}</option>)}
            </select>
            {form.validationErrors.from && <p id="from-error" className="mt-1 text-xs font-medium text-red-600">{form.validationErrors.from}</p>}
          </label>
          <label className="text-sm font-semibold">
            To
            <select
              className={`${inputClass} mt-2 ${form.validationErrors.to ? invalidInputClass : ""}`}
              aria-invalid={Boolean(form.validationErrors.to)}
              aria-describedby={form.validationErrors.to ? "to-error" : undefined}
              value={form.to}
              onChange={(e) => {
                form.clearValidationError("to");
                form.setTo(e.target.value);
              }}
              onBlur={() => void form.validateSearchField("to")}
              disabled={form.loadingRoutes || !form.from || destinationCities.length === 0}
            >
              <option value="">{form.from ? "Choose destination city" : "Choose departure city first"}</option>
              {destinationCities.map((city) => <option key={city} value={city}>{city}</option>)}
            </select>
            {form.validationErrors.to && <p id="to-error" className="mt-1 text-xs font-medium text-red-600">{form.validationErrors.to}</p>}
          </label>
          <label className="text-sm font-semibold">
            Travel date
            <input
              className={`${inputClass} mt-2 ${form.validationErrors.date ? invalidInputClass : ""}`}
              aria-invalid={Boolean(form.validationErrors.date)}
              aria-describedby={form.validationErrors.date ? "date-error" : undefined}
              type="date"
              value={form.date}
              onChange={(e) => {
                form.clearValidationError("date");
                form.setDate(e.target.value);
              }}
              onBlur={() => void form.validateSearchField("date")}
            />
            {form.validationErrors.date && <p id="date-error" className="mt-1 text-xs font-medium text-red-600">{form.validationErrors.date}</p>}
          </label>
          <button
            className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-bold text-white hover:bg-blue-700 disabled:opacity-60"
            disabled={form.loading || form.loadingRoutes || form.routes.length === 0}
          >
            <Search size={17} />
            {form.loading ? "Searching…" : "Search buses"}
          </button>
        </form>

        {form.routeError ? (
          <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {form.routeError}
          </p>
        ) : !form.loadingRoutes && form.routes.length === 0 ? (
          <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            No active routes are available yet. Ask an admin to add a route and schedule a bus before searching.
          </p>
        ) : null}

        {form.error && (
          <p
            role="alert"
            className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            {form.error}
          </p>
        )}

        {form.searched && (
          <section className="mt-8 space-y-4">
            <h2 className="text-xl font-extrabold">
              Available buses{" "}
              <span className="text-sm font-medium text-slate-400">
                ({form.trips.length})
              </span>
            </h2>
            {form.loading ? (
              <div className="space-y-3" role="status" aria-label="Searching buses">
                {Array.from({ length: 3 }, (_, index) => <SkeletonBlock key={index} className="h-32 bg-white" />)}
              </div>
            ) : form.trips.length === 0 && (
              <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
                No buses found for this route and date.
              </p>
            )}
            {!form.loading && form.trips.map((trip) => {
              const active = form.selectedTrip?._id === trip._id;
              return (
                <article
                  key={trip._id}
                  className={`rounded-2xl border bg-white p-5 shadow-sm ${active ? "border-blue-400 ring-2 ring-blue-100" : "border-slate-200"}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <span className="rounded-xl bg-blue-50 p-3 text-blue-600">
                        <BusFront />
                      </span>
                      <div>
                        <h3 className="font-extrabold">
                          {trip.bus?.busName ||
                            trip.bus?.busType ||
                            "Bus service"}
                        </h3>
                        <p className="text-sm text-slate-500">
                          {trip.bus?.busNumber || trip.bus?.busType || ""}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <span>{trip.route?.sourceCity || form.from}</span>
                      <ArrowRight size={15} className="text-blue-500" />
                      <span>{trip.route?.destinationCity || form.to}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <CalendarDays size={16} />
                      {trip.departureAt
                        ? new Date(trip.departureAt).toLocaleString("en-IN", {
                            dateStyle: "medium",
                            timeStyle: "short",
                          })
                        : trip.departureTime || "Departure time unavailable"}
                    </div>
                    <div className="font-extrabold">
                      {currency(
                        Number(
                          trip.seats?.find((seat) => seat.isAvailable)?.price ??
                            trip.baseFare ??
                            0,
                        ),
                      )}
                      <span className="ml-1 text-xs font-medium text-slate-400">
                        / seat
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => void form.chooseTrip(trip)}
                      className="rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white hover:bg-slate-700"
                    >
                      {active ? "Selected" : "Choose seats"}
                    </button>
                  </div>
                </article>
              );
            })}
          </section>
        )}

        {form.selectedTrip && (
          <form
            onSubmit={form.submitBooking}
            noValidate
            className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_.9fr]"
          >
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="flex items-center gap-2 text-xl font-extrabold">
                <Armchair className="text-blue-600" />
                Choose seats
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Select available seats for your passengers.
              </p>
              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-slate-600">
                <span className="flex items-center gap-2"><i className="h-4 w-4 rounded border border-emerald-200 bg-emerald-50" /> Available</span>
                <span className="flex items-center gap-2"><i className="h-4 w-4 rounded border border-blue-600 bg-blue-600" /> Selected</span>
                <span className="flex items-center gap-2"><i className="h-4 w-4 rounded border border-slate-200 bg-slate-100" /> Unavailable</span>
              </div>
              {form.loadingSeats ? (
                <div className="mt-5 grid grid-cols-4 gap-3 sm:grid-cols-6" role="status" aria-label="Loading seat availability">
                  {Array.from({ length: 12 }, (_, index) => <SkeletonBlock key={index} className="h-12" />)}
                </div>
              ) : <div className="mt-5 grid grid-cols-4 gap-3 sm:grid-cols-6">
                {form.selectedTrip.seats?.map((seat) => {
                  const unavailable =
                    seat.isAvailable === false ||
                    ["blocked", "reserved"].includes(
                      String(seat.seatType).toLowerCase(),
                    );
                  const chosen = form.selectedSeats.includes(seat.seatNumber);
                  return (
                    <button
                      key={seat.seatNumber}
                      type="button"
                      disabled={unavailable}
                      onClick={() => {
                        form.toggleSeat(seat.seatNumber);
                        form.clearValidationError("selectedSeats");
                      }}
                      aria-pressed={chosen}
                      className={`rounded-lg border px-2 py-3 text-sm font-bold ${unavailable ? "cursor-not-allowed border-slate-100 bg-slate-100 text-slate-300" : chosen ? "border-blue-600 bg-blue-600 text-white" : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:border-blue-400"}`}
                    >
                      <span className="block">{seat.seatNumber}</span>
                      {chosen && <span className="mt-1 block text-[10px] font-medium">₹{seat.price ?? form.selectedTrip?.baseFare ?? 0}</span>}
                    </button>
                  );
                })}
              </div>}
              {form.selectedTrip.seats?.length === 0 && (
                <p className="mt-4 text-sm text-amber-700">
                  No seats are available on this trip.
                </p>
              )}
              {form.validationErrors.selectedSeats && (
                <p className="mt-3 text-sm font-medium text-red-600" role="alert">
                  {form.validationErrors.selectedSeats}
                </p>
              )}
              {form.passengers.map((passenger, index) => (
                <fieldset
                  key={form.selectedSeats[index]}
                  className="mt-6 space-y-3 border-t border-slate-100 pt-5"
                >
                  <legend className="mb-3 font-bold">
                    Passenger {index + 1} · Seat {form.selectedSeats[index]}
                  </legend>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <input
                        className={`${inputClass} ${form.validationErrors[`passengers[${index}].name`] ? invalidInputClass : ""}`}
                        aria-label={`Passenger ${index + 1} name`}
                        aria-invalid={Boolean(form.validationErrors[`passengers[${index}].name`])}
                        aria-describedby={form.validationErrors[`passengers[${index}].name`] ? `passenger-${index}-name-error` : undefined}
                        placeholder="Full name"
                        value={passenger.name}
                        onChange={(e) => {
                          form.clearValidationError(`passengers[${index}].name`);
                          form.updatePassenger(index, "name", e.target.value);
                        }}
                        onBlur={() => void form.validatePassengerField(index, "name")}
                      />
                      {form.validationErrors[`passengers[${index}].name`] && <p id={`passenger-${index}-name-error`} className="mt-1 text-xs font-medium text-red-600">{form.validationErrors[`passengers[${index}].name`]}</p>}
                    </div>
                    <div>
                      <input
                        className={`${inputClass} ${form.validationErrors[`passengers[${index}].age`] ? invalidInputClass : ""}`}
                        aria-label={`Passenger ${index + 1} age`}
                        aria-invalid={Boolean(form.validationErrors[`passengers[${index}].age`])}
                        aria-describedby={form.validationErrors[`passengers[${index}].age`] ? `passenger-${index}-age-error` : undefined}
                        placeholder="Age"
                        type="number"
                        value={passenger.age}
                        onChange={(e) => {
                          form.clearValidationError(`passengers[${index}].age`);
                          form.updatePassenger(index, "age", e.target.value);
                        }}
                        onBlur={() => void form.validatePassengerField(index, "age")}
                      />
                      {form.validationErrors[`passengers[${index}].age`] && <p id={`passenger-${index}-age-error`} className="mt-1 text-xs font-medium text-red-600">{form.validationErrors[`passengers[${index}].age`]}</p>}
                    </div>
                    <select
                      className={`${inputClass} ${form.validationErrors[`passengers[${index}].title`] ? invalidInputClass : ""}`}
                      aria-label={`Passenger ${index + 1} title`}
                      value={passenger.title}
                      onChange={(e) => {
                        form.clearValidationError(`passengers[${index}].title`);
                        form.updatePassenger(index, "title", e.target.value);
                      }}
                      onBlur={() => void form.validatePassengerField(index, "title")}
                    >
                      <option value="">Title (optional)</option>
                      <option>Mr</option>
                      <option>Ms</option>
                      <option>Mrs</option>
                      <option>Dr</option>
                      <option>Prof</option>
                    </select>
                    <select
                      className={`${inputClass} ${form.validationErrors[`passengers[${index}].gender`] ? invalidInputClass : ""}`}
                      aria-label={`Passenger ${index + 1} gender`}
                      value={passenger.gender}
                      onChange={(e) => {
                        form.clearValidationError(`passengers[${index}].gender`);
                        form.updatePassenger(index, "gender", e.target.value);
                      }}
                      onBlur={() => void form.validatePassengerField(index, "gender")}
                    >
                      <option value="">Gender (optional)</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </fieldset>
              ))}
            </section>

            <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="flex items-center gap-2 text-xl font-extrabold">
                <Ticket className="text-blue-600" />
                Trip summary
              </h2>
              <p className="mt-4 font-bold">
                {form.selectedTrip.bus?.busName || "Bus service"}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                {form.selectedSeats.length} seat(s) selected
              </p>
              <div className="mt-5 space-y-4">
                <label className="block text-sm font-semibold">
                  <MapPin size={15} className="mr-1 inline" />
                  Boarding point
                  <input
                    className={`${inputClass} mt-2`}
                    value={form.boardingPoint}
                    onChange={(e) => form.setBoardingPoint(e.target.value)}
                    placeholder="Enter boarding point"
                  />
                </label>
                <label className="block text-sm font-semibold">
                  <MapPin size={15} className="mr-1 inline" />
                  Dropping point
                  <input
                    className={`${inputClass} mt-2`}
                    value={form.droppingPoint}
                    onChange={(e) => form.setDroppingPoint(e.target.value)}
                    placeholder="Enter dropping point"
                  />
                </label>
              </div>
              <div className="mt-5 flex justify-between border-t border-slate-100 pt-4 font-extrabold">
                <span>Estimated total</span>
                <span>
                  {currency(
                    (form.selectedTrip.seats || [])
                      .filter((seat) =>
                        form.selectedSeats.includes(seat.seatNumber),
                      )
                      .reduce(
                        (sum, seat) =>
                          sum +
                          Number(
                            seat.price || form.selectedTrip?.baseFare || 0,
                          ),
                        0,
                      ),
                  )}
                </span>
              </div>
              <button
                disabled={form.booking || form.loadingSeats}
                className="mt-5 w-full rounded-xl bg-blue-600 px-5 py-3.5 font-bold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {form.booking ? "Reserving seats…" : "Continue to booking"}
              </button>
              <p className="mt-3 text-xs leading-relaxed text-slate-400">
                Seats are held for a limited time after booking. Payment can be
                completed from your bookings.
              </p>
            </aside>
          </form>
        )}
      </div>
    </main>
  )}</PageChildren>;
}
