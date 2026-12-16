/** API and domain shapes used by the admin portal. */
export type ApiError = { response?: { data?: { message?: string } }; message?: string };
export type ApiList<T> = { data?: T[]; pagination?: { page: number; limit: number; total: number; pages: number } };
export type Populated<T> = string | (T & { _id?: string });
export type CustomerSummary = { _id?: string; name?: string; email?: string; phone?: string; status?: string; createdAt?: string };
export type Passenger = { title?: string; name?: string; gender?: string; age?: number; seatNumber?: string };
export type Route = { _id: string; sourceCity?: string; destinationCity?: string; distanceKm?: number; estimatedDurationMinutes?: number; boardingPoints?: string[]; droppingPoints?: string[]; status?: string };
export type RouteForm = { sourceCity: string; destinationCity: string; distanceKm: string; estimatedDurationMinutes: string; boardingPoints: string; droppingPoints: string; status: string };
export type BusSummary = { busName?: string; busNumber?: string; busType?: string };
export type Trip = { departureAt?: string; departureDate?: string; departureTime?: string; status?: string; availableSeats?: number; baseFare?: number; busId?: Populated<BusSummary>; routeId?: Populated<Pick<Route, "sourceCity" | "destinationCity">> };
export type Booking = { _id: string; bookingReference?: string; bookingStatus?: string; paymentStatus?: string; totalAmount?: number; seatNumbers?: string[]; createdAt?: string; userId?: Populated<Pick<CustomerSummary, "name" | "email" | "phone">>; tripId?: Populated<Trip>; passengers?: Passenger[]; };
export type CustomerBooking = Omit<Booking, "passengers" | "tripId"> & { userId?: string | { _id?: string }; tripId?: { departureAt?: string; departureDate?: string; busId?: BusSummary; routeId?: Pick<Route, "sourceCity" | "destinationCity"> }; passengers?: Passenger[]; boardingPoint?: string; droppingPoint?: string };
export type AdminPreferences = { bookingAlerts: boolean; dailySummary: boolean; securityAlerts: boolean };
export type ReportRow = Record<string, string | number | null | undefined> & { _id?: string };
export type ReportsData = { period?: { start?: string; end?: string }; dailyBookings?: ReportRow[]; paymentSummary?: ReportRow[]; paymentStatuses?: ReportRow[]; couponUsage?: ReportRow[]; routeRevenue?: ReportRow[]; busOccupancy?: ReportRow[]; customerReport?: ReportRow[]; driverReport?: ReportRow[]; monthlyBookings?: ReportRow[] };
export type AdminDashboardData = { totalBookings: number; totalBookedSeats: number; totalRevenue: number; dailyBookings: number; monthlyRevenue: number; monthlyPayments: number; totalBuses: number; totalRoutes: number; totalCustomers: number; tripStats: { _id?: string; count: number }[]; recentBookings: Pick<Booking, "_id" | "bookingReference" | "bookingStatus" | "totalAmount" | "createdAt" | "userId">[]; topRoutes: { source?: string; destination?: string; bookings?: number; revenue?: number }[] };
export type BusPreview = BusSummary & { from?: string; to?: string; departureDate?: string; totalSeats?: string };
