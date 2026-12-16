import PageChildren from "@/components/PageChildren";
import Link from "next/link";
import { CheckCircle2, Ticket } from "lucide-react";

export default function PaymentSuccessPage() {
  return <PageChildren>{(
    <main className="grid min-h-screen place-items-center bg-slate-50 px-4 py-10 text-slate-900">
      <section className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <CheckCircle2 className="mx-auto text-emerald-600" size={52} />
        <h1 className="mt-5 text-3xl font-black">Payment submitted</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          The payment provider has returned your payment. Your booking will appear in your dashboard once the server verifies it.
        </p>
        <Link href="/user/dashboard" className="mt-7 inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 font-bold text-white hover:bg-red-700">
          <Ticket size={18} /> View my bookings
        </Link>
      </section>
    </main>
  )}</PageChildren>;
}
