"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import * as Yup from "yup";
import axiosInstance from "@/services/axios/axiosInstance";
import EndPoints from "@/services/endPoints/endPoints";
import useSeatBooking from "@/features/hooks/booking/useSeatBooking";

export type Passenger = {
  title: string;
  name: string;
  age: string;
  gender: string;
};
export type Seat = {
  seatNumber: string;
  seatType?: string;
  price?: number;
  ticketPrice?: number | null;
  isAvailable?: boolean;
  row?: number;
  column?: number;
  deck?: string;
  isAisle?: boolean;
};
export type Trip = {
  _id: string;
  busId?: string | { _id?: string };
  departureAt?: string;
  departureDate?: string;
  arrivalAt?: string;
  departureTime?: string;
  arrivalTime?: string;
  availableSeats?: number;
  baseFare?: number;
  bus?: {
    busName?: string;
    busNumber?: string;
    busType?: string;
    amenities?: string[];
  };
  route?: {
    sourceCity?: string;
    destinationCity?: string;
    boardingPoints?: string[];
    droppingPoints?: string[];
  };
  seats?: Seat[];
};
export type BookingRoute = {
  _id: string;
  sourceCity: string;
  destinationCity: string;
};

type ApiError = {
  response?: { data?: { message?: string } };
  message?: string;
};
export type BookingSearch = {
  busId?: string;
  from?: string;
  to?: string;
  date?: string;
};

const isUpcomingTrip = (trip: Trip) => {
  const departure = trip.departureAt || trip.departureDate;
  if (!departure) return false;

  // Older trip records may only have departureDate and departureTime. Treating
  // the date alone as midnight incorrectly hides every later trip on that day.
  const departureDateTime =
    !trip.departureAt && trip.departureTime
      ? `${departure.slice(0, 10)}T${trip.departureTime}`
      : departure;
  const departureTimestamp = new Date(departureDateTime).getTime();
  return Number.isFinite(departureTimestamp) && departureTimestamp > Date.now();
};

const getErrorMessage = (cause: unknown, fallback: string) => {
  const error = cause as ApiError;
  return error.response?.data?.message || error.message || fallback;
};

const searchSchema = Yup.object({
  from: Yup.string().trim().required("Choose a departure city."),
  to: Yup.string()
    .trim()
    .required("Choose a destination city.")
    .notOneOf([Yup.ref("from")], "Choose a destination different from your departure city."),
  date: Yup.string()
    .required("Choose a travel date.")
    .test("valid-date", "Choose a valid travel date.", (value) => {
      if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
      const [year, month, day] = value.split("-").map(Number);
      const parsedDate = new Date(year, month - 1, day);
      return parsedDate.getFullYear() === year &&
        parsedDate.getMonth() === month - 1 &&
        parsedDate.getDate() === day;
    })
    .test("future-date", "Travel date cannot be in the past.", (value) => {
      if (!value) return true;
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return new Date(`${value}T00:00:00`) >= today;
    }),
});

const bookingSchema = Yup.object({
  selectedSeats: Yup.array()
    .of(Yup.string().trim().required("Choose a valid seat."))
    .min(1, "Choose at least one seat.")
    .required("Choose at least one seat."),
  passengers: Yup.array()
    .of(
      Yup.object({
        name: Yup.string().trim().required("Enter a name for every passenger."),
        age: Yup.number()
          .transform((value, originalValue) =>
            typeof originalValue === "string" && originalValue.trim() === ""
              ? undefined
              : value,
          )
          .typeError("Enter a valid age for every passenger.")
          .integer("Age must be a whole number.")
          .min(1, "Age must be at least 1.")
          .max(120, "Age cannot be greater than 120.")
          .required("Enter an age for every passenger."),
        title: Yup.string().oneOf(["", "Mr", "Ms", "Mrs", "Dr", "Prof"]),
        gender: Yup.string().oneOf(["", "male", "female", "other"]),
      }),
    )
    .min(1, "Add passenger details for the selected seats.")
    .required("Add passenger details for the selected seats.")
    .test(
      "passenger-seat-count",
      "Add details for each selected seat.",
      (passengers, context) =>
        !passengers || passengers.length === context.parent.selectedSeats?.length,
    ),
});

export default function useBookingForm(initialSearch?: BookingSearch) {
  const router = useRouter();
  const [from, setFrom] = useState(
    initialSearch?.from?.trim().toLowerCase() || "",
  );
  const [to, setTo] = useState(initialSearch?.to?.trim().toLowerCase() || "");
  const [date, setDate] = useState(initialSearch?.date || "");
  const [routes, setRoutes] = useState<BookingRoute[]>([]);
  const [loadingRoutes, setLoadingRoutes] = useState(true);
  const [routeError, setRouteError] = useState("");
  const [trips, setTrips] = useState<Trip[]>([]);
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null);
  const [boardingPoint, setBoardingPoint] = useState("");
  const [droppingPoint, setDroppingPoint] = useState("");
  const [loading, setLoading] = useState(false);
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState("");
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [searched, setSearched] = useState(false);
  const clearTripPoints = useCallback(() => {
    setBoardingPoint("");
    setDroppingPoint("");
    setValidationErrors({});
  }, []);
  const seatBooking = useSeatBooking({
    selectedTrip,
    setSelectedTrip,
    onError: setError,
    onSelectTrip: clearTripPoints,
  });

  const clearValidationError = (field: string) => {
    setError("");
    setValidationErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  const validateSearchField = async (field: "from" | "to" | "date") => {
    const path = field;
    try {
      await searchSchema.validateAt(path, { from, to, date });
      clearValidationError(path);
    } catch (cause) {
      if (cause instanceof Yup.ValidationError) {
        setValidationErrors((current) => ({ ...current, [path]: cause.message }));
      }
    }
  };

  const validatePassengerField = async (
    index: number,
    field: keyof Passenger,
  ) => {
    const path = `passengers[${index}].${field}`;
    try {
      await bookingSchema.validateAt(path, {
        selectedSeats: seatBooking.selectedSeats,
        passengers: seatBooking.passengers,
      });
      clearValidationError(path);
    } catch (cause) {
      if (cause instanceof Yup.ValidationError) {
        setValidationErrors((current) => ({ ...current, [path]: cause.message }));
      }
    }
  };

  useEffect(() => {
    let active = true;
    let loadingTimer: number | undefined;
    const loadingStartedAt = Date.now();
    axiosInstance
      .get("/api/v1/routes", { params: { page: 1, limit: 100 } })
      .then((response) => {
        if (!active) return;
        const items = Array.isArray(response.data?.data)
          ? response.data.data
          : [];
        setRoutes(
          items.filter(
            (route: BookingRoute) => route.sourceCity && route.destinationCity,
          ),
        );
      })
      .catch((cause: ApiError) => {
        if (active) {
          setRouteError(
            cause.response?.data?.message || "Could not load active routes.",
          );
        }
      })
      .finally(() => {
        const remainingVisibleTime = Math.max(
          0,
          500 - (Date.now() - loadingStartedAt),
        );
        loadingTimer = window.setTimeout(() => {
          if (active) setLoadingRoutes(false);
        }, remainingVisibleTime);
      });
    return () => {
      active = false;
      if (loadingTimer !== undefined) window.clearTimeout(loadingTimer);
    };
  }, []);

  useEffect(() => {
    if (!initialSearch?.from || !initialSearch.to || !initialSearch.date)
      return;
    let active = true;
    const loadRequestedTrip = async () => {
      setSearched(true);
      setLoading(true);
      setError("");
      try {
        const response = await axiosInstance.get(EndPoints.trips.search, {
          params: {
            from: initialSearch.from,
            to: initialSearch.to,
            date: initialSearch.date,
            page: 1,
            limit: 50,
          },
        });
        if (!active) return;
        const results: Trip[] = Array.isArray(response.data?.data)
          ? response.data.data
          : [];
        const busMatches = initialSearch.busId
          ? results.filter(
              (trip) =>
                String(
                  typeof trip.busId === "object" ? trip.busId?._id : trip.busId,
                ) === initialSearch.busId,
            )
          : results;
        const matches = busMatches.filter(isUpcomingTrip);
        setTrips(matches);
        if (initialSearch.busId && matches.length === 0) {
          setError(
            busMatches.length
              ? "This trip has already departed. Choose a future departure."
              : "This bus is not available for the selected route and date.",
          );
          return;
        }
        if (initialSearch.busId) {
          await seatBooking.chooseTrip(matches[0]);
        }
      } catch (cause) {
        if (active) {
          setError(
            getErrorMessage(cause, "Could not load this trip. Please try again."),
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };
    void loadRequestedTrip();
    return () => {
      active = false;
    };
  }, [
    initialSearch?.busId,
    initialSearch?.date,
    initialSearch?.from,
    initialSearch?.to,
    seatBooking.chooseTrip,
  ]);

  const searchTrips = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setValidationErrors({});
    setSearched(true);
    try {
      await searchSchema.validate({ from, to, date }, { abortEarly: false });
    } catch (cause) {
      setTrips([]);
      if (cause instanceof Yup.ValidationError) {
        const nextErrors: Record<string, string> = {};
        for (const item of cause.inner.length ? cause.inner : [cause]) {
          if (item.path && !nextErrors[item.path]) nextErrors[item.path] = item.message;
        }
        setValidationErrors(nextErrors);
        if (Object.keys(nextErrors).length === 0) setError(cause.message);
      } else {
        setError(getErrorMessage(cause, "Check the route and travel date."));
      }
      return;
    }
    setLoading(true);
    setSelectedTrip(null);
    seatBooking.resetSeatSelection();
    try {
      const response = await axiosInstance.get(EndPoints.trips.search, {
        params: { from: from.trim(), to: to.trim(), date, page: 1, limit: 50 },
      });
      const results: Trip[] = Array.isArray(response.data?.data)
        ? response.data.data
        : [];
      const upcomingTrips = results.filter(isUpcomingTrip);
      setTrips(upcomingTrips);
      if (results.length > 0 && upcomingTrips.length === 0) {
        setError(
          "All buses for this date have already departed. Search for a future date.",
        );
      }
    } catch (cause) {
      setTrips([]);
      setError(getErrorMessage(cause, "Could not find trips. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  const submitBooking = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setValidationErrors({});
    if (!selectedTrip) {
      setError("Choose a trip before booking.");
      return;
    }
    if (!isUpcomingTrip(selectedTrip)) {
      setError(
        "This trip has already departed. Search for a future trip before booking.",
      );
      setSelectedTrip(null);
      seatBooking.resetSeatSelection();
      return;
    }
    let validatedBooking: Yup.InferType<typeof bookingSchema>;
    try {
      validatedBooking = await bookingSchema.validate(
        {
          selectedSeats: seatBooking.selectedSeats,
          passengers: seatBooking.passengers,
        },
        { abortEarly: false },
      );
    } catch (cause) {
      if (cause instanceof Yup.ValidationError) {
        const nextErrors: Record<string, string> = {};
        for (const item of cause.inner.length ? cause.inner : [cause]) {
          if (item.path && !nextErrors[item.path]) nextErrors[item.path] = item.message;
        }
        const hasPassengerListError = Boolean(nextErrors.passengers);
        if (hasPassengerListError) {
          setError(nextErrors.passengers ?? cause.message);
          delete nextErrors.passengers;
        }
        setValidationErrors(nextErrors);
        if (Object.keys(nextErrors).length === 0 && !hasPassengerListError) setError(cause.message);
      } else {
        setError("Check the seat and passenger details.");
      }
      return;
    }
    setBooking(true);
    setError("");
    try {
      const response = await axiosInstance.post(EndPoints.bookings.create, {
        tripId: selectedTrip._id,
        seats: validatedBooking.selectedSeats.map((seatNumber) => ({ seatNumber })),
        passengers: validatedBooking.passengers.map((passenger) => ({
          ...passenger,
          age: Number(passenger.age),
        })),
        boardingPoint,
        droppingPoint,
      });
      const bookingId = response.data?.data?._id;
      if (!bookingId)
        throw new Error(
          "Booking was created, but its payment page could not be opened.",
        );
      router.push(`/payment/${bookingId}`);
    } catch (cause) {
      const message = axios.isAxiosError(cause)
        ? cause.response?.data?.message
        : (cause as ApiError).message;
      const requestDetails = axios.isAxiosError(cause)
        ? `${cause.config?.method?.toUpperCase() || "POST"} ${cause.config?.url || EndPoints.bookings.create}${cause.response?.status ? ` (${cause.response.status})` : ""}`
        : "";
      setError(
        `${message || "Booking could not be completed. Please try again."}${requestDetails ? ` — ${requestDetails}` : ""}`,
      );
    } finally {
      setBooking(false);
    }
  };

  return {
    from,
    setFrom,
    to,
    setTo,
    date,
    setDate,
    trips,
    selectedTrip,
    routes,
    loadingRoutes,
    routeError,
    ...seatBooking,
    boardingPoint,
    setBoardingPoint,
    droppingPoint,
    setDroppingPoint,
    loading,
    booking,
    error,
    validationErrors,
    clearValidationError,
    validateSearchField,
    validatePassengerField,
    searched,
    searchTrips,
    submitBooking,
  };
}
