const EndPoints = {
  auth: {
    register: "/auth/register",
    login: "/auth/login",
    profile: "/customer/profile",
    bookings: "/customer/bookings?page=1&limit=100",
    upcomingTrips: "/customer/upcoming-trips?page=1&limit=100",
    cancelledTrips: "/customer/cancelled-trips?page=1&limit=100",
    // Forgetpassword: "/auth/resetlink",
    // DoctorList: "/admin/doctor/list",
    // AppointmentCreate: "/doctor/appointment",
    // SlotList: "/user/slot/list",
    // History: "/user/history",
    // NearbyDiagnostic: "/diagnostic/nearby",
    //  Forgetpassword: "/auth/resetlink",
    //   ResetPassword: "/reset-password/:id/:token",
  },
  admin: {
    // doctorDetails: "/admin/doctor/details",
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
