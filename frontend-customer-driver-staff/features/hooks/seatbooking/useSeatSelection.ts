
"use client";

import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import { toast } from "@/features/notifications/toastOnce";

import {
  getAvailableSeats,
  createBooking,
} from "../seatbooking/bookingService";

import type {
  Seat,
  BookingPayload,
} from "@/types/booking";

export default function useSeatSelection() {
  const router = useRouter();
  const params = useParams();

  const tripId = params.tripId as string;

  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);

  // Fetch available seats
  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["available-seats", tripId],
    queryFn: () => getAvailableSeats(tripId),
    enabled: Boolean(tripId),
  });

  // Handle booking
  const bookingMutation = useMutation({
    mutationFn: (payload: BookingPayload) => createBooking(payload),

    onSuccess: (booking) => {
      toast.success("Seats booked successfully!");

      router.push("/customer/payment");
      
      // If your payment page needs booking data,
      // use sessionStorage or a shared booking store.
      sessionStorage.setItem(
        "currentBooking",
        JSON.stringify(booking)
      );
    },

    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message || "Booking failed"
      );
    },
  });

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

    bookingMutation.mutate({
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
    isBooking: bookingMutation.isPending,
    handleSeatClick,
    handleContinue,
    refetch,
  };
}
