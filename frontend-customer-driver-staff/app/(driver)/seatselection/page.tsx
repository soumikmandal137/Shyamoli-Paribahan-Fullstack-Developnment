"use client";

import PageChildren from "@/components/PageChildren";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import BookingPage from "@/app/(driver)/booking/page";
import PageSkeleton from "@/components/PageSkeleton";

function SeatSelectionContent() {
  const params = useSearchParams();
  const busId = params.get("busId") || "";
  const from = params.get("from") || "";
  const to = params.get("to") || "";
  const date = params.get("date") || "";

  return (
    <BookingPage
      initialSearch={{
        ...(busId ? { busId } : {}),
        ...(from ? { from } : {}),
        ...(to ? { to } : {}),
        ...(date ? { date } : {}),
      }}
    />
  );
}

export default function SeatSelectionPage() {
  return <PageChildren>{(
    <Suspense
      fallback={<PageSkeleton />}
    >
      <SeatSelectionContent />
    </Suspense>
  )}</PageChildren>;
}
