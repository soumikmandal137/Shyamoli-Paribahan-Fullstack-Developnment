"use client";

import { useParams } from "next/navigation";
import ViewSeatPage from "../page";
import PageChildren from "@/components/PageChildren";

export default function ViewSeatsByIdPage() {
  const { id } = useParams<{ id: string }>();
  return <PageChildren><ViewSeatPage busId={id} /></PageChildren>;
}
