"use client";

import { useMemo, useState } from "react";

export type FindBus = {
  id: number;
  name: string;
  busType: string;
  from: string;
  to: string;
  departure: string;
  arrival: string;
  duration: string;
  price: number;
  rating: number;
  seats: number;
};

const busList: FindBus[] = [
  {
    id: 1,
    name: "GreenLine Travels",
    busType: "AC Sleeper",
    from: "Kolkata",
    to: "Puri",
    departure: "08:30 PM",
    arrival: "06:45 AM",
    duration: "10h 15m",
    price: 1299,
    rating: 4.8,
    seats: 12,
  },
  {
    id: 2,
    name: "Royal Express",
    busType: "AC Seater",
    from: "Kolkata",
    to: "Puri",
    departure: "09:00 PM",
    arrival: "07:30 AM",
    duration: "10h 30m",
    price: 999,
    rating: 4.5,
    seats: 18,
  },
  {
    id: 3,
    name: "Shyamoli Paribahan",
    busType: "Non AC Sleeper",
    from: "Kolkata",
    to: "Puri",
    departure: "07:45 PM",
    arrival: "06:15 AM",
    duration: "10h 30m",
    price: 799,
    rating: 4.3,
    seats: 9,
  },
  {
    id: 4,
    name: "Eagle Travels",
    busType: "AC Seater",
    from: "Kolkata",
    to: "Puri",
    departure: "10:00 PM",
    arrival: "08:00 AM",
    duration: "10h",
    price: 899,
    rating: 4.6,
    seats: 21,
  },
];

export default function useFindBus() {
  const [from, setFrom] = useState("Kolkata");
  const [to, setTo] = useState("Puri");
  const [date, setDate] = useState("");
  const [passengers, setPassengers] = useState("1");
  const [activeFilter, setActiveFilter] = useState("All");
  const [maxPrice, setMaxPrice] = useState(2000);
  const [sortBy, setSortBy] = useState("recommended");

  const filteredBuses = useMemo(() => {
    const normalizedFrom = from.trim().toLowerCase();
    const normalizedTo = to.trim().toLowerCase();

    return busList
      .filter((bus) => {
        const matchesRoute =
          bus.from.toLowerCase().includes(normalizedFrom) &&
          bus.to.toLowerCase().includes(normalizedTo);
        const isAc = !bus.busType.toLowerCase().startsWith("non ac");
        const matchesFilter =
          activeFilter === "All" ||
          (activeFilter === "AC" && isAc) ||
          (activeFilter === "Non AC" && !isAc) ||
          (activeFilter === "Sleeper" && bus.busType.toLowerCase().includes("sleeper")) ||
          (activeFilter === "Seater" && bus.busType.toLowerCase().includes("seater"));

        return matchesRoute && matchesFilter && bus.price <= maxPrice;
      })
      .sort((a, b) => {
        if (sortBy === "lowest") return a.price - b.price;
        if (sortBy === "highest") return b.rating - a.rating;
        return 0;
      });
  }, [activeFilter, from, maxPrice, sortBy, to]);

  const handleSwap = () => {
    setFrom(to);
    setTo(from);
  };

  const handleSearch = () => {
    if (!from.trim() || !to.trim() || from.trim().toLowerCase() === to.trim().toLowerCase()) {
      return false;
    }
    return true;
  };

  return {
    from,
    setFrom,
    to,
    setTo,
    date,
    setDate,
    passengers,
    setPassengers,
    activeFilter,
    setActiveFilter,
    maxPrice,
    setMaxPrice,
    sortBy,
    setSortBy,
    filteredBuses,
    handleSwap,
    handleSearch,
  };
}
