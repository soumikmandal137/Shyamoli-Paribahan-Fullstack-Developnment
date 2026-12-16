"use client";

import PageChildren from "@/components/PageChildren";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import BookingPage from "@/app/(driver)/booking/page";
import { BookingPageSkeleton } from "@/components/PageSkeleton";

function BookSeatContent() {
  const searchParams = useSearchParams();
  const from = searchParams.get("from") || "";
  const to = searchParams.get("to") || "";
  const date = searchParams.get("date") || "";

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

export default function BookSeatRoute() {
  return <PageChildren>{(
    <Suspense fallback={<BookingPageSkeleton />}>
      <BookSeatContent />
    </Suspense>
  )}</PageChildren>;
}
