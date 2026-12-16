"use client";

import PageChildren from "@/components/PageChildren";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import BookingPage from "@/app/(driver)/booking/page";
import { BookingPageSkeleton } from "@/components/PageSkeleton";

function FindBusContent() {
  const params = useSearchParams();
  const from = params.get("from") || "";
  const to = params.get("to") || "";
  const date = params.get("date") || "";

  return (
    <BookingPage
      initialSearch={{
        ...(from ? { from } : {}),
        ...(to ? { to } : {}),
        ...(date ? { date } : {}),
      }}
    />
  );
}

export default function FindBusPage() {
  return <PageChildren>{(
    <Suspense fallback={<BookingPageSkeleton />}>
      <FindBusContent />
    </Suspense>
  )}</PageChildren>;
}
