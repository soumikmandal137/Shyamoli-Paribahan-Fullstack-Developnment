
"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "@/features/notifications/toastOnce";

import {
  getAvailableSeats,
  createBooking,
} from "../seatbooking/bookingService";

import type {
  Seat,
  BookingPayload,
  AvailableSeatsResponse,
} from "@/types/booking";

export default function useSeatSelection() {
  const router = useRouter();
  const params = useParams();

  const tripId = params.tripId as string;

  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [data, setData] = useState<AvailableSeatsResponse | Seat[] | null>(null);
  const [isLoading, setIsLoading] = useState(Boolean(tripId));
  const [isError, setIsError] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [isBooking, setIsBooking] = useState(false);

  const refetch = useCallback(async () => {
    if (!tripId) {
      setData(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setIsError(false);
    setError(null);
    try {
      setData(await getAvailableSeats(tripId));
    } catch (cause) {
      setIsError(true);
      setError(cause);
    } finally {
      setIsLoading(false);
    }
  }, [tripId]);

  useEffect(() => {
    void refetch();
  }, [refetch]);

  const submitBooking = async (payload: BookingPayload) => {
    setIsBooking(true);
    try {
      const booking = await createBooking(payload);
      toast.success("Seats booked successfully!");
      sessionStorage.setItem("currentBooking", JSON.stringify(booking));
      router.push("/customer/payment");
    } catch (cause) {
      const message = (cause as { response?: { data?: { message?: string } } })
        ?.response?.data?.message;
      toast.error(message || "Booking failed");
    } finally {
      setIsBooking(false);
    }
  };

  // Support both array and object API responses
  const seats: Seat[] = Array.isArray(data)
    ? data
    : data?.seats || [];

  const busType = Array.isArray(data)
    ? null
    : data?.busType || null;

  // Select / unselect seats
  const handleSeatClick = (seat: Seat) => {
    if (seat.isBooked) return;

    setSelectedSeats((previous) =>
      previous.includes(seat.seatNumber)
        ? previous.filter(
            (number) => number !== seat.seatNumber
          )
        : [...previous, seat.seatNumber]
    );
  };

  // Continue to payment
  const handleContinue = () => {
    if (!selectedSeats.length) {
      toast.error("Please select at least one seat");
      return;
    }

    void submitBooking({
      tripId,
      seatNumbers: selectedSeats,
    });
  };

  const totalPrice = selectedSeats.reduce((total, seatNumber) => {
    const seat = seats.find(
      (item) => item.seatNumber === seatNumber
    );

    return total + (seat?.price || 0);
  }, 0);

  return {
    tripId,
    seats,
    busType,
    selectedSeats,
    isLoading,
    isError,
    error,
    totalPrice,
    isBooking,
    handleSeatClick,
    handleContinue,
    refetch,
  };
}
