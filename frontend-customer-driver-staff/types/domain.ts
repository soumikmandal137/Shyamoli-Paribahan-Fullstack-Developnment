/** API and domain shapes used by the customer, driver, and staff portals. */
export type ApiError = { response?: { data?: { message?: string } }; message?: string };
export type ApiList<T> = { data?: T[]; pagination?: { page: number; limit: number; total: number; pages: number } };
export type Populated<T> = string | (T & { _id?: string });

export type CustomerProfile = { _id?: string; name?: string; email?: string; phone?: string; profileImage?: string | null };
export type ProfileForm = { name: string; email: string; phone: string; profileImage?: string | null };
export type BookingPassenger = { title?: string; name?: string; age?: number | string; gender?: string; seatNumber?: string };
export type BookingSeat = { seatNumber: string; seatType?: string; price?: number; ticketPrice?: number | null; isAvailable?: boolean; row?: number; column?: number; deck?: string; isAisle?: boolean };
/** Passenger fields collected by the booking form before submission. */
export type PassengerForm = { title: string; name: string; age: string; gender: string };
export type RouteSummary = { _id?: string; sourceCity?: string; destinationCity?: string; origin?: string; destination?: string; from?: string; to?: string };
export type BusSummary = { _id?: string; busName?: string; name?: string; busNumber?: string; registrationNumber?: string; busType?: string; amenities?: string[] };
export type TripSummary = {
  _id: string; departureAt?: string; departureDate?: string; departureTime?: string; arrivalAt?: string; arrivalTime?: string;
  status?: string; availableSeats?: number; baseFare?: number; route?: RouteSummary; routeId?: Populated<RouteSummary>;
  bus?: BusSummary; busId?: Populated<BusSummary>; seats?: BookingSeat[];
};
export type CustomerBooking = {
  _id?: string; bookingReference?: string; bookingCode?: string; bookingStatus?: string; paymentStatus?: string;
  paymentMethod?: string; totalAmount?: number; totalSeats?: number; seatNumbers?: string[]; seats?: BookingSeat[];
  boardingPoint?: string; droppingPoint?: string; passengers?: BookingPassenger[]; createdAt?: string; cancelledAt?: string; expiresAt?: string;
  userId?: Populated<{ name?: string; email?: string; phone?: string }>;
  tripId?: Populated<TripSummary> | { _id?: string; departureAt?: string; arrivalAt?: string; routeId?: RouteSummary; busId?: BusSummary };
};
export type BookingSearch = { busId?: string; from?: string; to?: string; date?: string };
export type BookingRoute = { _id: string; sourceCity: string; destinationCity: string };
export type JourneyDetails = { booking: CustomerBooking; trip: TripSummary; route?: RouteSummary; bus?: BusSummary };
export type DriverTrip = TripSummary;
export type ManifestPassenger = { _id?: string; name?: string; seatNumber?: string; bookingReference?: string };
export type PaymentBooking = { _id?: string; bookingReference?: string; totalAmount?: number; paymentStatus?: string };
export type RazorpayResult = { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string };
export type RazorpayOptions = { key: string; amount: number; currency: string; name: string; description?: string; order_id: string; handler: (result: RazorpayResult) => void; prefill?: { name?: string; email?: string; contact?: string }; theme?: { color?: string } };
