import PageChildren from "@/components/PageChildren";
import Link from "next/link";
import { ArrowLeft, CreditCard } from "lucide-react";

type Props = { searchParams: Promise<{ booking_id?: string | string[] }> };

export default async function PaymentCancelPage({ searchParams }: Props) {
  const params = await searchParams;
  const bookingId = Array.isArray(params.booking_id) ? params.booking_id[0] : params.booking_id;

  return <PageChildren>{(
    <main className="grid min-h-screen place-items-center bg-slate-50 px-4 py-10 text-slate-900">
      <section className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <CreditCard className="mx-auto text-amber-600" size={48} />
        <h1 className="mt-5 text-3xl font-black">Payment not completed</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          Your booking is still pending. You can return to checkout and try another payment method while the seat reservation is active.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          {bookingId && <Link href={`/payment/${encodeURIComponent(bookingId)}`} className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 font-bold text-white hover:bg-red-700"><CreditCard size={17} /> Try payment again</Link>}
          <Link href="/user/dashboard" className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3 font-bold text-slate-700 hover:bg-slate-50"><ArrowLeft size={17} /> Dashboard</Link>
        </div>
      </section>
    </main>
  )}</PageChildren>;
}
