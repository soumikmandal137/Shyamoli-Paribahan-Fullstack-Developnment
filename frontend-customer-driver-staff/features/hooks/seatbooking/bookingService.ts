import axiosInstance from "@/services/axios/axiosInstance";
import type { BookingPayload } from "@/types/booking";

export const getAvailableSeats = async (tripId: string) => {
  const response = await axiosInstance.get(
    `/booking/available-seats/${tripId}`
  );

  return response.data.data || response.data;
};

export const createBooking = async (payload: BookingPayload) => {
  const response = await axiosInstance.post(
    "/booking/create",
    payload
  );

  return response.data.data || response.data;
};