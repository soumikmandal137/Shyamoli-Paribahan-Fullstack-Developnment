export type Trip = {
  _id: string;
  departureAt?: string;
  departureDate?: string;
  departureTime?: string;
  status?: string;
  baseFare?: number;
  availableSeats?: number;
  route?: { sourceCity?: string; destinationCity?: string };
  bus?: { busName?: string; busNumber?: string; busType?: string };
};

export type Seat = {
  seatNumber: string;
  seatType?: string;
  price?: number;
  isAvailable?: boolean;
};

export type Booking = {
  _id: string;
  bookingReference?: string;
  bookingStatus?: string;
  paymentStatus?: string;
  paymentMethod?: string;
  totalAmount?: number;
  seatNumbers?: string[];
  userId?: { name?: string; email?: string };
  tripId?: {
    routeId?: { sourceCity?: string; destinationCity?: string };
    departureAt?: string;
  };
};

export type Payment = {
  _id: string;
  amount?: number;
  status?: string;
  provider?: string;
  createdAt?: string;
  bookingId?: { bookingReference?: string };
  userId?: { name?: string };
};

export type Passenger = {
  bookingReference?: string;
  name?: string;
  age?: number;
  gender?: string;
  seatNumber?: string;
};

export type StaffTab = "overview" | "bookings" | "sale" | "passengers" | "payments";

export const STAFF_PAGE_SIZE = 10;

export type StaffApiError = {
  response?: { data?: { message?: string } };
  message?: string;
};

export type StaffDataResponse<T> = { data?: { data?: T[] } };
import type { LucideIcon } from "lucide-react";


export type StaffNavigationItem = { id: StaffTab; label: string; icon: LucideIcon };

export type BookingTableProps = {
  bookings: Booking[];
  onComplete: (booking: Booking) => void;
  onBoarding?: (booking: Booking) => void;
  onDropping?: (booking: Booking) => void;
};
