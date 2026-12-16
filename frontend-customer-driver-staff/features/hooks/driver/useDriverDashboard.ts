"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import axiosInstance from "@/services/axios/axiosInstance";
import type { DriverPassenger } from "@/app/(driver)/driver/dashboard/passengerlist";

export type DriverDashboardTrip = {
  _id: string;
  departureAt?: string;
  departureDate?: string;
  departureTime?: string;
  arrivalTime?: string;
  status?: string;
  availableSeats?: number;
  baseFare?: number;
  routeId?: { _id?: string; sourceCity?: string; destinationCity?: string };
  busId?: { _id?: string; busName?: string; busNumber?: string; busType?: string; assignedDriver?: string | { _id?: string } };
};

type ApiError = {
  response?: { status?: number; data?: { message?: string } };
  message?: string;
};

function manifestErrorMessage(error: ApiError): string {
  if (error.response?.status === 403) {
    return "This trip is not assigned directly to your driver account. Ask an admin to assign it before viewing passenger details.";
  }
  return error.response?.data?.message || error.message || "Could not load the passenger manifest.";
}

type ApiPayload<T> = { data?: T | { data?: T } };

function payloadFrom<T>(response: ApiPayload<T>): T | undefined {
  const payload = response?.data;
  if (payload && typeof payload === "object" && "data" in payload) {
    return payload.data as T | undefined;
  }
  return payload as T | undefined;
}

function tripsFrom(response: ApiPayload<DriverDashboardTrip[]>): DriverDashboardTrip[] {
  const payload = payloadFrom<DriverDashboardTrip[] | { trips?: DriverDashboardTrip[] }>(response);
  if (Array.isArray(payload)) return payload;
  if (payload && typeof payload === "object" && Array.isArray(payload.trips)) return payload.trips;
  return [];
}

function passengersFrom(response: ApiPayload<DriverPassenger[]>): DriverPassenger[] {
  const payload = payloadFrom<DriverPassenger[] | { passengers?: DriverPassenger[] }>(response);
  if (Array.isArray(payload)) return payload;
  if (payload && typeof payload === "object" && Array.isArray(payload.passengers)) return payload.passengers;
  return [];
}

export default function useDriverDashboard() {
  const router = useRouter();
  const [trips, setTrips] = useState<DriverDashboardTrip[]>([]);
  const [manifests, setManifests] = useState<Record<string, DriverPassenger[]>>({});
  const [manifestErrors, setManifestErrors] = useState<Record<string, string>>({});
  const [loadingManifest, setLoadingManifest] = useState<string | null>(null);
  const [updatingTripId, setUpdatingTripId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const loadTrips = useCallback(async (showLoading = true) => {
    if (showLoading) setLoading(true);
    setError("");
    try {
      const response = await axiosInstance.get("/api/v1/driver/trips?page=1&limit=100");
      const assignedTrips = tripsFrom(response);
      setTrips(assignedTrips);
      const nextManifestErrors: Record<string, string> = {};
      const manifestResults = await Promise.all(assignedTrips.map(async (trip) => {
        try {
          const manifest = await axiosInstance.get(`/api/v1/trips/${trip._id}/manifest`);
          return [trip._id, passengersFrom(manifest)] as const;
        } catch (cause) {
          const apiError = cause as ApiError;
          nextManifestErrors[trip._id] = manifestErrorMessage(apiError);
          return [trip._id, []] as const;
        }
      }));
      setManifests(Object.fromEntries(manifestResults));
      setManifestErrors(nextManifestErrors);
    } catch (cause) {
      const apiError = cause as ApiError;
      setError(apiError.response?.data?.message || apiError.message || "Could not load your trips.");
    } finally {
      if (showLoading) setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    let refreshTimer: number | undefined;
    const verifyRoleAndLoadTrips = async () => {
      try {
        const response = await axiosInstance.get("/auth/me");
        if (!active) return;
        const role = String(response.data?.data?.role || "").trim().toLowerCase();
        if (role === "staff") {
          router.replace("/staff/dashboard");
          return;
        }
        if (role !== "driver") {
          router.replace(role === "customer" ? "/user/dashboard" : "/login");
          return;
        }
        void loadTrips();
        refreshTimer = window.setInterval(() => { void loadTrips(false); }, 30_000);
      } catch {
        if (active) router.replace("/login");
      }
    };
    void verifyRoleAndLoadTrips();
    return () => {
      active = false;
      if (refreshTimer !== undefined) window.clearInterval(refreshTimer);
    };
  }, [loadTrips, router]);

  const completeTrip = async (tripId: string) => {
    setUpdatingTripId(tripId);
    setError("");
    try {
      const response = await axiosInstance.patch(`/api/v1/driver/trips/${tripId}/status`, { status: "completed" });
      const updatedTrip = response.data?.data as DriverDashboardTrip | undefined;
      setTrips((current) => current.map((trip) =>
        trip._id === tripId ? { ...trip, ...updatedTrip, status: "completed" } : trip,
      ));
      await loadTrips(false);
    } catch (cause) {
      const apiError = cause as ApiError;
      setError(apiError.response?.data?.message || apiError.message || "Could not mark this trip as completed.");
    } finally {
      setUpdatingTripId(null);
    }
  };

  const loadManifest = async (tripId: string) => {
    setLoadingManifest(tripId);
    try {
      const response = await axiosInstance.get(`/api/v1/trips/${tripId}/manifest`);
      setManifests((current) => ({ ...current, [tripId]: passengersFrom(response) }));
      setManifestErrors((current) => {
        const next = { ...current };
        delete next[tripId];
        return next;
      });
    } catch (cause) {
      const apiError = cause as ApiError;
      const message = manifestErrorMessage(apiError);
      setManifestErrors((current) => ({ ...current, [tripId]: message }));
      setError(message);
    } finally {
      setLoadingManifest(null);
    }
  };

  const filteredTrips = useMemo(() => trips.filter((trip) => {
    const searchText = [
      trip.busId?.busName,
      trip.busId?.busNumber,
      trip.routeId?.sourceCity,
      trip.routeId?.destinationCity,
    ].filter(Boolean).join(" ").toLowerCase();
    const matchesSearch = searchText.includes(search.trim().toLowerCase());
    const matchesStatus = statusFilter === "all" || (trip.status || "scheduled").toLowerCase() === statusFilter;
    return matchesSearch && matchesStatus;
  }), [trips, search, statusFilter]);

  const passengerCount = Object.values(manifests).reduce((total, passengers) => total + passengers.length, 0);
  const upcomingCount = trips.filter((trip) => {
    const status = (trip.status || "scheduled").toLowerCase();
    if (["completed", "cancelled"].includes(status)) return false;
    const departure = trip.departureAt || trip.departureDate;
    if (departure) return new Date(departure).getTime() >= Date.now();
    return !["boarding", "departed", "running"].includes(status);
  }).length;
  const completedCount = trips.filter((trip) => (trip.status || "").toLowerCase() === "completed").length;

  return {
    trips, manifests, manifestErrors, loadingManifest, updatingTripId, loading, error, search, statusFilter,
    filteredTrips, passengerCount, upcomingCount, completedCount,
    setSearch, setStatusFilter, loadTrips, completeTrip, loadManifest,
  };
}
