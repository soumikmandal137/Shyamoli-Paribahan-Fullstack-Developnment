"use client";

import { useParams } from "next/navigation";
import ViewSeatPage from "../page";

export default function ViewSeatsByIdPage() {
  const { id } = useParams<{ id: string }>();
  return <ViewSeatPage busId={id} />;
}
