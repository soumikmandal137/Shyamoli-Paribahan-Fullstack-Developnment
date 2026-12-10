import { redirect } from "next/navigation";

export default async function ReminderTicketRedirect({
  params,
}: {
  params: Promise<{ bookingId: string }>;
}) {
  const { bookingId } = await params;
  const customerAppUrl = (
    process.env.NEXT_PUBLIC_CUSTOMER_APP_URL || "http://localhost:3001"
  ).replace(/\/$/, "");

  redirect(`${customerAppUrl}/dashboard/bookings/${encodeURIComponent(bookingId)}`);
}
