import Link from "next/link";
import { ArrowLeft, BusFront, CircleAlert } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-[80vh] items-center justify-center px-6 py-16">
      <section className="w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-12">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <CircleAlert size={32} />
        </div>
        <p className="mt-6 text-sm font-extrabold uppercase tracking-[.2em] text-red-600">Error 404</p>
        <h1 className="mt-3 text-3xl font-black tracking-tight text-slate-900">This page isn’t available</h1>
        <p className="mx-auto mt-3 max-w-md leading-7 text-slate-500">
          The page may have moved, or the link may be incorrect. Return to the admin dashboard to continue.
        </p>
        <Link href="/admin/dashboard" className="mt-8 inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 font-bold text-white transition hover:bg-red-700">
          <BusFront size={18} /> Go to admin dashboard
        </Link>
        <div>
          <Link href="/" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-900">
            <ArrowLeft size={16} /> Back to home
          </Link>
        </div>
      </section>
    </main>
  );
}
