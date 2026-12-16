import UserTicketClient from "./UserTicketClient";
import PageChildren from "@/components/PageChildren";

export default async function UserTicketPage({
  params,
}: {
  params: Promise<{ bookingId: string }>;
}) {
  const { bookingId } = await params;
  return <PageChildren><UserTicketClient bookingId={bookingId} /></PageChildren>;
}
