"use client";

import { useCallback, useState } from "react";
import axiosInstance from "@/services/axios/axiosInstance";
import EndPoints from "@/services/endPoints/endPoints";
import type {
  BookingSeat as Seat,
  PassengerForm as Passenger,
  TripSummary as Trip,
} from "@/types/domain";

type ApiError = { response?: { data?: { message?: string } }; message?: string };
type UseSeatBookingOptions = {
  selectedTrip: Trip | null;
  setSelectedTrip: (trip: Trip | null | ((current: Trip | null) => Trip | null)) => void;
  onError: (message: string) => void;
  onSelectTrip?: () => void;
};

const emptyPassenger = (): Passenger => ({ title: "", name: "", age: "", gender: "" });

export default function useSeatBooking({ selectedTrip, setSelectedTrip, onError, onSelectTrip }: UseSeatBookingOptions) {
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [passengers, setPassengers] = useState<Passenger[]>([]);
  const [loadingSeats, setLoadingSeats] = useState(false);

  const resetSeatSelection = useCallback(() => {
    setSelectedSeats([]);
    setPassengers([]);
  }, []);

  const chooseTrip = useCallback(async (trip: Trip) => {
    setSelectedTrip({ ...trip, seats: [] });
    resetSeatSelection();
    onError("");
    onSelectTrip?.();
    setLoadingSeats(true);
    try {
      const response = await axiosInstance.get(EndPoints.trips.seats(trip._id));
      const data = response.data?.data;
      const seats: Seat[] | undefined = Array.isArray(data) ? data : data?.seats;
      if (!Array.isArray(seats)) throw new Error("The seat layout is unavailable.");
      setSelectedTrip((current) => current?._id === trip._id ? { ...trip, seats } : current);
    } catch (cause) {
      setSelectedTrip((current) => current?._id === trip._id ? null : current);
      onError((cause as ApiError).response?.data?.message || (cause as ApiError).message || "Seat availability could not be refreshed.");
    } finally {
      setLoadingSeats(false);
    }
  }, [onError, onSelectTrip, resetSeatSelection, setSelectedTrip]);

  const toggleSeat = useCallback((seatNumber: string) => {
    const seat = selectedTrip?.seats?.find((item) => item.seatNumber === seatNumber);
    if (!seat || seat.isAvailable === false || ["blocked", "reserved"].includes(String(seat.seatType).toLowerCase())) return;
    const next = selectedSeats.includes(seatNumber)
      ? selectedSeats.filter((number) => number !== seatNumber)
      : [...selectedSeats, seatNumber];
    setSelectedSeats(next);
    setPassengers((current) => next.map((number) => {
      const previousIndex = selectedSeats.indexOf(number);
      return previousIndex >= 0 ? current[previousIndex] || emptyPassenger() : emptyPassenger();
    }));
  }, [selectedSeats, selectedTrip]);

  const updatePassenger = useCallback((index: number, field: keyof Passenger, value: string) => {
    setPassengers((current) => current.map((passenger, i) => i === index ? { ...passenger, [field]: value } : passenger));
  }, []);

  return { selectedSeats, passengers, loadingSeats, chooseTrip, toggleSeat, updatePassenger, resetSeatSelection };
}
