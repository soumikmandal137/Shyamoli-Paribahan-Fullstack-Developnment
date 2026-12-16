
"use client";

import PageChildren from "@/components/PageChildren";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  BusFront,
  Route,
  X,
  ArrowLeft,
  Save,
  MapPin,
  Clock,
  IndianRupee,
  Armchair,
  Wifi,
  Snowflake,
  Plug,
  Tv,
  CheckCircle2,
  Plus,
  Pencil,
} from "lucide-react";
import axiosInstance from "@/services/axios/axiosInstance";
import { toast } from "sonner";

const createEmptyForm = () => ({
  busName: "",
  busNumber: "",
  registrationNumber: "",
  driverId: "",
  busType: "AC Sleeper",
  from: "",
  to: "",
  distanceKm: "",
  departureTime: "",
  arrivalTime: "",
  departureDates: [] as string[],
  totalSeats: "",
  price: "",
  status: "Active",
  amenities: [] as string[],
});

const getLocalDate = () => {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 10);
};

export default function AddBusPage() {
  const router = useRouter();
  const [success, setSuccess] = useState(false);
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [dateToAdd, setDateToAdd] = useState("");

  const [form, setForm] = useState(createEmptyForm);
  const [drivers, setDrivers] = useState<{ _id: string; name?: string; email?: string; status?: string }[]>([]);

  useEffect(() => {
    let active = true;
    axiosInstance.get("/api/v1/admin/drivers", { params: { page: 1, limit: 100 } })
      .then((response) => {
        const items = response.data?.data;
        if (active && Array.isArray(items)) {
          setDrivers(items.filter((driver: { status?: string }) => driver.status?.toLowerCase() === "active"));
        }
      })
      .catch(() => {
        if (active) toast.error("Could not load active drivers. Refresh and try again.");
      });
    return () => { active = false; };
  }, []);

  const amenities = [
    "WiFi",
    "AC",
    "Charging Point",
    "TV",
    "Water Bottle",
    "Blanket",
  ];

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const toggleAmenity = (amenity: string) => {
    setForm((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((item) => item !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  const addDepartureDate = () => {
    if (!dateToAdd) return;
    setForm((prev) => ({
      ...prev,
      departureDates: [...new Set([...prev.departureDates, dateToAdd])].sort(),
    }));
    setDateToAdd("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSubmitError("");
    setSuccess(false);
    let requestStep = "validating the schedule";

    try {
      if (form.departureDates.length === 0) {
        throw new Error("Add at least one departure date.");
      }
      if (form.status !== "Active") {
        throw new Error("Set the bus status to Active before scheduling it for customer bookings.");
      }
      if (!form.driverId) {
        throw new Error("Assign an active driver before scheduling trips so they appear in the driver workspace.");
      }

      const departureMinutes = form.departureTime.split(":").map(Number);
      const arrivalMinutes = form.arrivalTime.split(":").map(Number);
      let estimatedDurationMinutes =
        arrivalMinutes[0] * 60 + arrivalMinutes[1] -
        (departureMinutes[0] * 60 + departureMinutes[1]);
      if (estimatedDurationMinutes <= 0) estimatedDurationMinutes += 24 * 60;

      requestStep = "checking the bus number and registration number";
      const existingBusesResponse = await axiosInstance.get("/api/v1/buses", {
        params: { page: 1, limit: 100 },
      });
      const existingBuses = Array.isArray(existingBusesResponse.data?.data)
        ? existingBusesResponse.data.data
        : [];
      const duplicateBusNumber = existingBuses.some((bus: { busNumber?: string }) =>
        bus.busNumber?.trim().toLowerCase() === form.busNumber.trim().toLowerCase(),
      );
      const duplicateRegistrationNumber = existingBuses.some((bus: { registrationNumber?: string }) =>
        bus.registrationNumber?.trim().toLowerCase() === form.registrationNumber.trim().toLowerCase(),
      );
      if (duplicateBusNumber || duplicateRegistrationNumber) {
        throw new Error([
          duplicateBusNumber ? `Bus number ${form.busNumber.trim()} is already in use.` : "",
          duplicateRegistrationNumber ? `Registration number ${form.registrationNumber.trim()} is already in use.` : "",
        ].filter(Boolean).join(" "));
      }

      requestStep = "loading active routes (/api/v1/routes)";
      const routeResponse = await axiosInstance.get("/api/v1/routes", {
        params: { page: 1, limit: 100 },
      });
      const routes = Array.isArray(routeResponse.data?.data) ? routeResponse.data.data : [];
      let route = routes.find((item: { sourceCity?: string; destinationCity?: string }) =>
        item.sourceCity?.trim().toLowerCase() === form.from.trim().toLowerCase() &&
        item.destinationCity?.trim().toLowerCase() === form.to.trim().toLowerCase(),
      );

      if (!route) {
        requestStep = "creating the route (POST /api/v1/admin/routes)";
        const createdRoute = await axiosInstance.post("/api/v1/admin/routes", {
          sourceCity: form.from.trim(),
          destinationCity: form.to.trim(),
          distanceKm: Number(form.distanceKm),
          estimatedDurationMinutes,
          boardingPoints: [form.from.trim()],
          droppingPoints: [form.to.trim()],
        });
        route = createdRoute.data?.data;
      }
      if (!route?._id) throw new Error("Could not create or find the requested route.");

      const totalSeats = Number(form.totalSeats);
      const seats = Array.from({ length: totalSeats }, (_, index) => ({
        seatNumber: String(index + 1),
        seatType: form.busType.toLowerCase().includes("sleeper") ? "sleeper" : "seater",
        deck: "lower",
        row: Math.floor(index / 4),
        column: index % 4,
      }));
      requestStep = "creating the seat layout (POST /api/v1/admin/seat-layouts)";
      const layoutResponse = await axiosInstance.post("/api/v1/admin/seat-layouts", {
        name: `${form.busName.trim()} Seat Layout`,
        layoutType: form.busType.toLowerCase().includes("sleeper") ? "sleeper" : "2x2",
        totalRows: Math.ceil(totalSeats / 4),
        totalColumns: 4,
        decks: 1,
        seats,
      });
      const seatLayoutId = layoutResponse.data?.data?._id;
      if (!seatLayoutId) throw new Error("Could not create the bus seat layout.");

      const busType = form.busType.toLowerCase().includes("sleeper")
        ? form.busType.toLowerCase().startsWith("ac") ? "ac-sleeper" : "sleeper"
        : form.busType.toLowerCase().startsWith("ac") || form.busType.toLowerCase().includes("volvo") ? "ac" : "non-ac";
      requestStep = "creating the bus (POST /api/v1/buses)";
      const busResponse = await axiosInstance.post("/api/v1/buses", {
        busName: form.busName.trim(),
        busNumber: form.busNumber.trim(),
        registrationNumber: form.registrationNumber.trim(),
        busType,
        totalSeats,
        seatLayoutId,
        assignedDriver: form.driverId,
        amenities: form.amenities,
      });
      const busId = busResponse.data?.data?._id;
      if (!busId) throw new Error("Could not create the bus.");

      for (const departureDate of form.departureDates) {
        requestStep = `scheduling the trip for ${departureDate} (POST /api/v1/admin/trips)`;
        await axiosInstance.post("/api/v1/admin/trips", {
          routeId: route._id,
          busId,
          driverId: form.driverId,
          departureDate,
          departureTime: form.departureTime,
          arrivalTime: form.arrivalTime,
          baseFare: Number(form.price),
        });
      }

      setSuccess(true);
      setForm(createEmptyForm());
      setDateToAdd("");
      toast.success("Bus and trip schedule added successfully.");
      router.push("/admin/dashboard");
    } catch (error) {
      const apiError = error as {
        response?: { data?: { message?: string } };
        message?: string;
      };
      const message = apiError.response?.data?.message || apiError.message || "Request failed.";
      setSubmitError(`Failed while ${requestStep}: ${message}`);
    } finally {
      setSaving(false);
    }
  };

  const inputStyle =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100";

  const labelStyle =
    "mb-2 block text-sm font-semibold text-gray-700";

  return <PageChildren>{(
    <div className="min-h-screen bg-[#f8fafc]">
      <main className="min-h-screen">

        {/* Header */}
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-gray-100 bg-white px-5 sm:px-8">
          <div className="flex items-center gap-4">

            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Add New Bus
              </h2>
              <p className="text-xs text-gray-500">
                Manage your bus fleet
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden items-center gap-2 rounded-xl bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 sm:flex">
              <BusFront size={18} />
              Expressline Admin
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-6xl p-5 sm:p-8">

          {/* Breadcrumb */}
          <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-gray-900">
                Add New Bus
              </h1>
              <p className="mt-1 text-sm text-gray-500">
                Enter the details to add a new bus to your fleet.
              </p>
            </div>

            <Link
              href="/admin/dashboard"
              className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:border-red-500 hover:text-red-600"
            >
              <ArrowLeft size={17} />
              Back to Dashboard
            </Link>
          </div>

          {success && (
            <div className="mb-6 flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-semibold text-green-700">
              <CheckCircle2 size={20} />
              Bus saved with {form.departureDates.length} scheduled departure date{form.departureDates.length === 1 ? "" : "s"}. Customers can now book these trips.
              <button
                onClick={() => setSuccess(false)}
                className="ml-auto text-green-700"
              >
                <X size={18} />
              </button>
            </div>
          )}

          {submitError && (
            <p role="alert" className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">
              {submitError}
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">

            {/* Basic Details */}
            <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <div className="mb-6 flex items-center gap-3 border-b border-gray-100 pb-5">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
                  <BusFront size={22} />
                </div>

                <div>
                  <h3 className="font-bold text-gray-900">
                    Basic Bus Information
                  </h3>
                  <p className="text-xs text-gray-500">
                    Enter bus identification details
                  </p>
                </div>
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <label className={labelStyle}>Bus Name *</label>
                  <input
                    required
                    name="busName"
                    value={form.busName}
                    onChange={handleChange}
                    placeholder="e.g. Expressline Volvo"
                    className={inputStyle}
                  />
                </div>

                <div>
                  <label className={labelStyle}>Bus Number *</label>
                  <input
                    required
                    name="busNumber"
                    value={form.busNumber}
                    onChange={handleChange}
                    placeholder="e.g. WB 25 AB 1234"
                    className={inputStyle}
                  />
                </div>

                <div>
                  <label className={labelStyle}>Registration Number *</label>
                  <input
                    required
                    name="registrationNumber"
                    value={form.registrationNumber}
                    onChange={handleChange}
                    placeholder="e.g. WB 25 AB 1234"
                    className={inputStyle}
                  />
                </div>

                <div>
                  <label className={labelStyle}>Bus Type *</label>
                  <select
                    name="busType"
                    value={form.busType}
                    onChange={handleChange}
                    className={inputStyle}
                  >
                    <option>AC Sleeper</option>
                    <option>Non-AC Sleeper</option>
                    <option>AC Seater</option>
                    <option>Non-AC Seater</option>
                    <option>Volvo Multi-Axle</option>
                  </select>
                </div>

                <div>
                  <label className={labelStyle}>Bus Status</label>
                  <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                    className={inputStyle}
                  >
                    <option>Active</option>
                    <option>Inactive</option>
                  </select>
                </div>
                <div>
                  <label className={labelStyle}>Assigned Driver *</label>
                  <select
                    required
                    name="driverId"
                    value={form.driverId}
                    onChange={handleChange}
                    className={inputStyle}
                  >
                    <option value="">Select an active driver</option>
                    {drivers.map((driver) => (
                      <option key={driver._id} value={driver._id}>
                        {driver.name || driver.email || driver._id}{driver.email && driver.name ? ` (${driver.email})` : ""}
                      </option>
                    ))}
                  </select>
                  {drivers.length === 0 && <p className="mt-2 text-xs text-red-600">No active drivers found. Add or activate a driver first.</p>}
                </div>
              </div>
            </section>

            {/* Route Details */}
            <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
                    <Route size={22} />
                  </div>

                  <div>
                    <h3 className="font-bold text-gray-900">
                      Route & Schedule
                    </h3>
                    <p className="text-xs text-gray-500">
                      Set departure and arrival information
                    </p>
                  </div>
                </div>
                <Link href="/admin/routes" className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-xs font-bold text-red-600 transition hover:bg-red-50">
                  <Pencil size={14} /> Edit Routes
                </Link>
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <label className={labelStyle}>Departure City *</label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-3.5 text-red-500" size={18} />
                    <input
                      required
                      name="from"
                      value={form.from}
                      onChange={handleChange}
                      placeholder="From city"
                      className={`${inputStyle} pl-11`}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelStyle}>Arrival City *</label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-3.5 text-red-500" size={18} />
                    <input
                      required
                      name="to"
                      value={form.to}
                      onChange={handleChange}
                      placeholder="To city"
                      className={`${inputStyle} pl-11`}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelStyle}>Route Distance (km) *</label>
                  <input
                    required
                    type="number"
                    min="1"
                    name="distanceKm"
                    value={form.distanceKm}
                    onChange={handleChange}
                    placeholder="e.g. 120"
                    className={inputStyle}
                  />
                </div>

                <div>
                  <label className={labelStyle}>Departure Dates *</label>
                  <div className="flex gap-2">
                    <input
                      type="date"
                      min={getLocalDate()}
                      value={dateToAdd}
                      onChange={(event) => setDateToAdd(event.target.value)}
                      className={inputStyle}
                    />
                    <button
                      type="button"
                      onClick={addDepartureDate}
                      disabled={!dateToAdd}
                      className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-red-50 px-4 text-sm font-bold text-red-600 hover:bg-red-100 disabled:opacity-50"
                    >
                      <Plus size={16} /> Add date
                    </button>
                  </div>
                  {form.departureDates.length > 0 ? (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {form.departureDates.map((date) => (
                        <span key={date} className="inline-flex items-center gap-2 rounded-full border border-red-100 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700">
                          {new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", { dateStyle: "medium" })}
                          <button
                            type="button"
                            aria-label={`Remove ${date}`}
                            onClick={() => setForm((prev) => ({ ...prev, departureDates: prev.departureDates.filter((item) => item !== date) }))}
                            className="rounded-full hover:text-red-950"
                          >
                            <X size={14} />
                          </button>
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-2 text-xs text-gray-500">Add one or more dates for this bus schedule.</p>
                  )}
                </div>

                <div>
                  <label className={labelStyle}>Departure Time *</label>
                  <div className="relative">
                    <Clock className="absolute left-4 top-3.5 text-red-500" size={18} />
                    <input
                      required
                      type="time"
                      name="departureTime"
                      value={form.departureTime}
                      onChange={handleChange}
                      className={`${inputStyle} pl-11`}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelStyle}>Arrival Time *</label>
                  <div className="relative">
                    <Clock className="absolute left-4 top-3.5 text-red-500" size={18} />
                    <input
                      required
                      type="time"
                      name="arrivalTime"
                      value={form.arrivalTime}
                      onChange={handleChange}
                      className={`${inputStyle} pl-11`}
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* Seat and Price */}
            <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <div className="mb-6 flex items-center gap-3 border-b border-gray-100 pb-5">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
                  <Armchair size={22} />
                </div>

                <div>
                  <h3 className="font-bold text-gray-900">
                    Seats & Pricing
                  </h3>
                  <p className="text-xs text-gray-500">
                    Configure seating and ticket prices
                  </p>
                </div>
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <label className={labelStyle}>Total Seats *</label>
                  <input
                    required
                    type="number"
                    min="1"
                    name="totalSeats"
                    value={form.totalSeats}
                    onChange={handleChange}
                    placeholder="e.g. 40"
                    className={inputStyle}
                  />
                </div>

                <div>
                  <label className={labelStyle}>Ticket Price (₹) *</label>
                  <div className="relative">
                    <IndianRupee className="absolute left-4 top-3.5 text-red-500" size={18} />
                    <input
                      required
                      type="number"
                      min="1"
                      name="price"
                      value={form.price}
                      onChange={handleChange}
                      placeholder="e.g. 850"
                      className={`${inputStyle} pl-11`}
                    />
                  </div>
                </div>
              </div>
              <div className="mt-5 flex justify-end">
                <button
                  type="button"
                  disabled={!form.totalSeats || Number(form.totalSeats) < 1}
                  onClick={() => {
                    localStorage.setItem("bus-seat-preview", JSON.stringify(form));
                    router.push("/admin/viewseat/preview");
                  }}
                  className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-bold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Armchair size={17} />
                  Preview Seat Layout
                </button>
              </div>
            </section>

            {/* Amenities */}
            <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <div className="mb-6">
                <h3 className="font-bold text-gray-900">
                  Bus Amenities
                </h3>
                <p className="mt-1 text-xs text-gray-500">
                  Select the facilities available on this bus
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {amenities.map((amenity) => (
                  <button
                    type="button"
                    key={amenity}
                    onClick={() => toggleAmenity(amenity)}
                    className={`flex items-center gap-3 rounded-xl border p-4 text-sm font-semibold transition ${
                      form.amenities.includes(amenity)
                        ? "border-red-500 bg-red-50 text-red-600"
                        : "border-gray-200 text-gray-600 hover:border-red-300"
                    }`}
                  >
                    {amenity === "WiFi" ? (
                      <Wifi size={19} />
                    ) : amenity === "AC" ? (
                      <Snowflake size={19} />
                    ) : amenity === "Charging Point" ? (
                      <Plug size={19} />
                    ) : amenity === "TV" ? (
                      <Tv size={19} />
                    ) : (
                      <CheckCircle2 size={19} />
                    )}

                    {amenity}
                  </button>
                ))}
              </div>
            </section>

            {/* Buttons */}
            <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
              <button
                type="reset"
                onClick={() => {
                  setDateToAdd("");
                  setForm(createEmptyForm());
                }}
                className="rounded-xl border border-gray-200 bg-white px-7 py-3 text-sm font-bold text-gray-600 transition hover:bg-gray-50"
              >
                Reset Form
              </button>

              <button
                type="submit"
                disabled={saving}
                className="flex items-center justify-center gap-2 rounded-xl bg-red-600 px-8 py-3 text-sm font-bold text-white shadow-lg shadow-red-200 transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Save size={18} />
                {saving ? "Saving bus and trip…" : "Add Bus & Schedule Trip"}
              </button>
            </div>

          </form>
        </div>
      </main>
    </div>
  )}</PageChildren>;
}
