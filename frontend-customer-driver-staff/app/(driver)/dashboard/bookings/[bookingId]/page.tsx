import UserTicketClient from "./UserTicketClient";

export default async function UserTicketPage({
  params,
}: {
  params: Promise<{ bookingId: string }>;
}) {
  const { bookingId } = await params;
  return <UserTicketClient bookingId={bookingId} />;
}
