"use client";

import PageChildren from "@/components/PageChildren";
import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, BusFront, CheckCircle2, CreditCard, LoaderCircle, ShieldCheck } from "lucide-react";
import axios from "axios";
import axiosInstance from "@/services/axios/axiosInstance";
import PageSkeleton from "@/components/PageSkeleton";

type PaymentBooking = {
  _id: string;
  bookingReference?: string;
  totalAmount?: number;
  seatNumbers?: string[];
  bookingStatus?: string;
  paymentStatus?: string;
  expiresAt?: string;
  tripId?: {
    departureAt?: string;
    departureDate?: string;
    routeId?: { sourceCity?: string; destinationCity?: string };
    busId?: { busName?: string; busNumber?: string };
  };
};

type RazorpayResult = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};
type RazorpayOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  handler: (result: RazorpayResult) => void;
  modal: { ondismiss: () => void };
  theme: { color: string };
};

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => { open: () => void };
  }
}

const getMessage = (error: unknown) => {
  if (axios.isAxiosError(error)) return error.response?.data?.message || error.message;
  return error instanceof Error ? error.message : "Payment could not be started.";
};

const loadRazorpay = () => new Promise<boolean>((resolve) => {
  if (window.Razorpay) return resolve(true);
  const existing = document.querySelector<HTMLScriptElement>('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
  if (existing) {
    existing.addEventListener("load", () => resolve(Boolean(window.Razorpay)), { once: true });
    existing.addEventListener("error", () => resolve(false), { once: true });
    return;
  }
  const script = document.createElement("script");
  script.src = "https://checkout.razorpay.com/v1/checkout.js";
  script.onload = () => resolve(Boolean(window.Razorpay));
  script.onerror = () => resolve(false);
  document.body.appendChild(script);
});

export default function PaymentPage() {
  const router = useRouter();
  const params = useParams<{ bookingId: string }>();
  const bookingId = params.bookingId;
  const [booking, setBooking] = useState<PaymentBooking | null>(null);
  const [loadingBooking, setLoadingBooking] = useState(true);
  const [processing, setProcessing] = useState<"razorpay" | "stripe" | null>(null);
  const [error, setError] = useState("");

  const loadBooking = useCallback(async () => {
    setLoadingBooking(true);
    setError("");
    try {
      const response = await axiosInstance.get(`/api/v1/bookings/${bookingId}`);
      const details = response.data?.data as PaymentBooking;
      setBooking(details);
      if (String(details.paymentStatus || "").toLowerCase() === "paid") {
        router.replace("/user/dashboard");
      }
    } catch (cause) {
      setError(getMessage(cause) || "Could not load this booking.");
    } finally {
      setLoadingBooking(false);
    }
  }, [bookingId, router]);

  useEffect(() => {
    void loadBooking();
  }, [loadBooking]);

  const payWithRazorpay = async () => {
    setProcessing("razorpay");
    setError("");
    try {
      const scriptLoaded = await loadRazorpay();
      if (!scriptLoaded || !window.Razorpay) throw new Error("Razorpay checkout could not be loaded. Check your internet connection and try again.");
      const response = await axiosInstance.post("/api/v1/payments/orders", { bookingId });
      const data = response.data?.data;
      if (!data?.keyId || !data?.order?.id) throw new Error("Razorpay is not configured for this service.");

      const checkout = new window.Razorpay({
        key: data.keyId,
        amount: Number(data.order.amount),
        currency: data.order.currency || "INR",
        name: "BusGo",
        description: `Bus ticket ${booking?.bookingReference || ""}`,
        order_id: data.order.id,
        theme: { color: "#e00016" },
        modal: { ondismiss: () => setProcessing(null) },
        handler: async (result) => {
          try {
            await axiosInstance.post("/api/v1/payments/verify", result);
            router.replace("/user/dashboard?payment=success");
          } catch (cause) {
            setError(getMessage(cause) || "Payment verification failed. Please check your bookings before retrying.");
            setProcessing(null);
          }
        },
      });
      checkout.open();
    } catch (cause) {
      setError(getMessage(cause));
      setProcessing(null);
    }
  };

  const payWithStripe = async () => {
    setProcessing("stripe");
    setError("");
    try {
      const response = await axiosInstance.post("/api/v1/payments/stripe/checkout", { bookingId });
      const checkoutUrl = response.data?.data?.checkoutUrl;
      if (!checkoutUrl) throw new Error("Stripe checkout is not available right now.");
      window.location.assign(checkoutUrl);
    } catch (cause) {
      setError(getMessage(cause));
      setProcessing(null);
    }
  };

  const currency = (amount: number) => new Intl.NumberFormat("en-IN", {
    style: "currency", currency: "INR", maximumFractionDigits: 0,
  }).format(amount);

  return <PageChildren>{(
    <main className="min-h-screen bg-slate-50 px-4 py-10 text-slate-900 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <button onClick={() => router.push("/user/dashboard")} className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-900">
          <ArrowLeft size={16} /> Back to dashboard
        </button>
        <div className="mb-6 flex items-center gap-3">
          <span className="rounded-2xl bg-red-50 p-3 text-red-600"><CreditCard size={24} /></span>
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[.2em] text-red-600">Secure checkout</p>
            <h1 className="text-3xl font-black">Complete your payment</h1>
          </div>
        </div>

        {loadingBooking ? (
          <PageSkeleton className="min-h-0 px-0 py-6" rows={2} />
        ) : error && !booking ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-800">{error}</div>
        ) : booking ? (
          <div className="grid gap-5 md:grid-cols-[1.1fr_.9fr]">
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="font-extrabold">Booking summary</h2>
              <p className="mt-1 text-sm text-slate-500">Reference: {booking.bookingReference || booking._id}</p>
              <div className="mt-5 rounded-xl bg-slate-50 p-4">
                <div className="flex items-start gap-3">
                  <BusFront className="mt-1 text-red-600" size={19} />
                  <div>
                    <p className="font-bold">{booking.tripId?.busId?.busName || "Bus trip"}</p>
                    <p className="mt-1 text-sm text-slate-600">
                      {booking.tripId?.routeId?.sourceCity || "Origin"} → {booking.tripId?.routeId?.destinationCity || "Destination"}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {booking.tripId?.departureAt || booking.tripId?.departureDate
                        ? new Date(booking.tripId.departureAt || booking.tripId.departureDate || "").toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })
                        : "Departure time unavailable"}
                    </p>
                  </div>
                </div>
                <p className="mt-4 border-t border-slate-200 pt-4 text-sm text-slate-600">
                  Seats: <span className="font-bold text-slate-900">{booking.seatNumbers?.join(", ") || "—"}</span>
                </p>
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-5">
                <span className="font-semibold text-slate-600">Amount due</span>
                <span className="text-2xl font-black">{currency(Number(booking.totalAmount || 0))}</span>
              </div>
              {booking.expiresAt && (
                <p className="mt-3 text-xs text-amber-700">Complete payment before {new Date(booking.expiresAt).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}; seat reservations expire after the hold period.</p>
              )}
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="font-extrabold">Choose a payment method</h2>
              <p className="mt-1 text-sm text-slate-500">Your booking will be confirmed after payment verification.</p>
              <div className="mt-5 space-y-3">
                <button onClick={() => void payWithRazorpay()} disabled={Boolean(processing)} className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3.5 font-bold text-white transition hover:bg-red-700 disabled:opacity-60">
                  {processing === "razorpay" ? <LoaderCircle className="animate-spin" size={18} /> : <CreditCard size={18} />}
                  Pay with Razorpay
                </button>
                <button onClick={() => void payWithStripe()} disabled={Boolean(processing)} className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3.5 font-bold text-slate-800 transition hover:bg-slate-50 disabled:opacity-60">
                  {processing === "stripe" ? <LoaderCircle className="animate-spin" size={18} /> : <CreditCard size={18} />}
                  Pay with Stripe
                </button>
              </div>
              {error && <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
              <p className="mt-5 flex items-start gap-2 text-xs leading-5 text-slate-500">
                <ShieldCheck className="mt-0.5 shrink-0 text-emerald-600" size={16} />
                Payment details are handled by the selected payment provider. BusGo does not store your card details.
              </p>
            </section>
          </div>
        ) : null}

        <p className="mt-6 flex items-center gap-2 text-xs text-slate-400"><CheckCircle2 size={15} /> Payment confirmation is verified securely by the server.</p>
      </div>
    </main>
  )}</PageChildren>;
}
