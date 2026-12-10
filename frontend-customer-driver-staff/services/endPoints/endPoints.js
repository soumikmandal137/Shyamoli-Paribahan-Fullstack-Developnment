const EndPoints = {
  auth: {
    register: "/auth/register",
    login: "/auth/login",
    verifyOtp: "/auth/verify-otp",
    resendOtp: "/auth/resend-otp",
    profile: "/api/v1/customer/profile",
    bookings: "/customer/bookings?page=1&limit=100",
    upcomingTrips: "/customer/upcoming-trips?page=1&limit=100",
    cancelledTrips: "/customer/cancelled-trips?page=1&limit=100",
 
  },
  admin: {

  },
  trips: {
    search: "/api/v1/trips/search",
    seats: (tripId) => `/api/v1/trips/${tripId}/seats`,
  },
  bookings: {
    create: "/api/v1/bookings",
  },
};

export default EndPoints;
