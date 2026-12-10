export interface Seat {
  seatNumber: string;
  isBooked: boolean;
  seatType?: string;
  deck?: string;
  price?: number;
}

export interface AvailableSeatsResponse {
  seats: Seat[];
  busType?: "SEATER" | "SLEEPER" | "AC" | "NON_AC";
}

export interface BookingPayload {
  tripId: string;
  seatNumbers: string[];
}

export interface Booking {
  _id?: string;
  bookingId?: string;
  [key: string]: unknown;
}