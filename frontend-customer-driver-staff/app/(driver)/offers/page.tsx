
"use client";

import PageChildren from "@/components/PageChildren";
import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BusFront,
  CalendarDays,
  Check,
  Copy,
  Gift,
  Percent,
  ShieldCheck,
  Sparkles,
  Tag,
  TicketPercent,
  Zap,
} from "lucide-react";

const offers = [
  {
    id: 1,
    category: "New User",
    title: "Welcome Offer",
    description:
      "Start your journey with an exclusive discount on your first bus booking.",
    discount: "20%",
    discountText: "OFF",
    code: "WELCOME20",
    minimum: "₹499",
    expiry: "30 Nov 2026",
    tag: "FIRST BOOKING",
  },
  {
    id: 2,
    category: "Weekend",
    title: "Weekend Getaway",
    description:
      "Make your weekends more exciting with special savings on bus tickets.",
    discount: "15%",
    discountText: "OFF",
    code: "WEEKEND15",
    minimum: "₹399",
    expiry: "15 Dec 2026",
    tag: "WEEKEND SPECIAL",
  },
  {
    id: 3,
    category: "Popular",
    title: "Travel & Save",
    description:
      "Enjoy a flat discount on your next comfortable bus journey.",
    discount: "₹200",
    discountText: "OFF",
    code: "SAVE200",
    minimum: "₹999",
    expiry: "10 Dec 2026",
    tag: "BEST VALUE",
  },
  {
    id: 4,
    category: "Festival",
    title: "Festival Celebration",
    description:
      "Celebrate special moments with exciting discounts on selected routes.",
    discount: "25%",
    discountText: "OFF",
    code: "FESTIVE25",
    minimum: "₹799",
    expiry: "31 Dec 2026",
    tag: "LIMITED OFFER",
  },
  {
    id: 5,
    category: "Family",
    title: "Family Travel",
    description:
      "Travel together and enjoy additional savings when booking three or more seats.",
    discount: "10%",
    discountText: "OFF",
    code: "FAMILY10",
    minimum: "₹699",
    expiry: "20 Dec 2026",
    tag: "FAMILY SPECIAL",
  },
  {
    id: 6,
    category: "Travel",
    title: "Night Journey",
    description:
      "Enjoy more affordable overnight journeys with this special deal.",
    discount: "12%",
    discountText: "OFF",
    code: "NIGHT12",
    minimum: "₹599",
    expiry: "25 Dec 2026",
    tag: "TRAVEL DEAL",
  },
];

const categories = [
  "All Offers",
  "New User",
  "Weekend",
  "Popular",
  "Festival",
  "Family",
  "Travel",
];

export default function OffersPage() {
  const [activeCategory, setActiveCategory] = useState("All Offers");
  const [copiedCode, setCopiedCode] = useState("");

  const filteredOffers =
    activeCategory === "All Offers"
      ? offers
      : offers.filter((offer) => offer.category === activeCategory);

  const handleCopy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      window.setTimeout(() => setCopiedCode(""), 2000);
    } catch (error) {
      console.error("Failed to copy coupon code:", error);
    }
  };

  return <PageChildren>{(
    <main className="min-h-screen bg-[#f7f8fa] text-slate-900">

      {/* BACK TO DASHBOARD */}
      <div className="mx-auto max-w-7xl px-5 pt-6 sm:px-8 lg:px-10">
        <Link
          href="/user/dashboard"
          className="group inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 shadow-sm transition-all duration-300 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
        >
          <ArrowLeft
            size={18}
            className="transition-transform group-hover:-translate-x-1"
          />
          Back to Dashboard
        </Link>
      </div>

      {/* HERO */}
      <section className="relative mt-5 overflow-hidden bg-white">
        <div className="absolute inset-0 bg-gradient-to-r from-red-50 via-white to-white" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-14 sm:px-8 lg:grid-cols-2 lg:px-10 lg:py-20">

          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-red-100 bg-red-50 px-4 py-2 text-xs font-bold uppercase tracking-wider text-red-600">
              <Sparkles size={15} />
              Exclusive Travel Offers
            </div>

            <h1 className="max-w-xl text-4xl font-black leading-[1.15] tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
              Travel More.
              <span className="block text-red-600">Spend Less.</span>
            </h1>

            <p className="mt-6 max-w-lg text-base leading-8 text-slate-500">
              Discover incredible deals and exclusive discounts on your
              favourite bus journeys. Your next adventure starts with
              ExpressLine.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/findbus"
                className="inline-flex items-center gap-3 rounded-xl bg-red-600 px-7 py-4 text-sm font-bold text-white shadow-lg shadow-red-200 transition hover:bg-red-700"
              >
                Explore Buses
                <ArrowRight size={18} />
              </Link>

              <a
                href="#all-offers"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-7 py-4 text-sm font-bold text-slate-700 transition hover:border-red-200 hover:text-red-600"
              >
                View All Offers
              </a>
            </div>

            <div className="mt-10 flex flex-wrap gap-6 border-t border-slate-100 pt-7">
              <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
                <ShieldCheck className="text-red-600" size={19} />
                Secure Booking
              </div>

              <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
                <Tag className="text-red-600" size={19} />
                Exclusive Deals
              </div>
            </div>
          </div>

          {/* HERO OFFER CARD */}
          <div className="relative mx-auto w-full max-w-lg">
            <div className="absolute -right-5 -top-5 h-32 w-32 rounded-full bg-red-100 blur-2xl" />
            <div className="absolute -bottom-5 -left-5 h-32 w-32 rounded-full bg-orange-100 blur-2xl" />

            <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-red-600 to-red-800 p-7 text-white shadow-2xl shadow-red-200 sm:p-10">
              <div className="absolute -right-16 -top-16 h-52 w-52 rounded-full border-[30px] border-white/10" />
              <div className="absolute -bottom-20 -left-10 h-48 w-48 rounded-full border-[25px] border-white/10" />

              <div className="relative flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-bold tracking-wide">
                  <BusFront size={21} />
                  EXPRESSLINE
                </div>

                <span className="rounded-full bg-white/15 px-3 py-1.5 text-[10px] font-bold tracking-wider">
                  LIMITED OFFER
                </span>
              </div>

              <div className="relative mt-12">
                <p className="text-sm font-semibold text-red-100">
                  SPECIAL WELCOME DISCOUNT
                </p>

                <div className="mt-3 flex items-baseline gap-2">
                  <span className="text-7xl font-black tracking-tighter sm:text-8xl">
                    20%
                  </span>
                  <span className="text-2xl font-extrabold">OFF</span>
                </div>

                <p className="mt-3 max-w-xs text-sm leading-6 text-red-100">
                  Get your first journey at an amazing price. Start travelling
                  and save more.
                </p>
              </div>

              <div className="relative mt-9 flex items-center justify-between gap-3 border-t border-dashed border-white/40 pt-6">
                <div>
                  <p className="text-[10px] font-bold tracking-widest text-red-100">
                    USE PROMO CODE
                  </p>
                  <p className="mt-1 text-xl font-black tracking-widest">
                    WELCOME20
                  </p>
                </div>

                <button
                  onClick={() => handleCopy("WELCOME20")}
                  className="flex items-center gap-2 rounded-lg bg-white px-4 py-3 text-xs font-bold text-red-600 transition hover:bg-red-50"
                >
                  {copiedCode === "WELCOME20" ? (
                    <Check size={15} />
                  ) : (
                    <Copy size={15} />
                  )}
                  {copiedCode === "WELCOME20" ? "COPIED" : "COPY"}
                </button>
              </div>

              <p className="relative mt-5 text-[11px] text-red-100">
                *Sample promotional offer. Terms and conditions apply.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* QUICK BENEFITS */}
      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-10">
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            {
              icon: Percent,
              title: "Amazing Discounts",
              description: "Save more on your bus tickets",
            },
            {
              icon: ShieldCheck,
              title: "Easy & Secure",
              description: "Simple and secure booking",
            },
            {
              icon: Gift,
              title: "Exclusive Rewards",
              description: "Special deals for travellers",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="flex items-center gap-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:shadow-md"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                  <Icon size={23} />
                </div>

                <div>
                  <h3 className="font-bold text-slate-900">{item.title}</h3>
                  <p className="mt-1 text-xs text-slate-500">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* OFFERS SECTION */}
      <section
        id="all-offers"
        className="mx-auto max-w-7xl px-5 pb-16 pt-8 sm:px-8 lg:px-10"
      >
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="mb-3 text-xs font-extrabold uppercase tracking-[0.2em] text-red-600">
              SAVE ON YOUR NEXT RIDE
            </p>

            <h2 className="text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
              Offers & Deals
            </h2>

            <p className="mt-3 text-sm text-slate-500">
              Handpicked deals to make every journey more affordable.
            </p>
          </div>

          <div className="flex items-center gap-2 text-sm font-semibold text-slate-500">
            <TicketPercent size={19} className="text-red-600" />
            {filteredOffers.length} Offers Available
          </div>
        </div>

        {/* CATEGORY FILTER */}
        <div className="mt-9 flex gap-2 overflow-x-auto pb-3">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`shrink-0 rounded-full px-5 py-3 text-xs font-bold transition ${
                activeCategory === category
                  ? "bg-red-600 text-white shadow-md shadow-red-100"
                  : "border border-slate-200 bg-white text-slate-600 hover:border-red-300 hover:text-red-600"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* COUPON GRID */}
        <div className="mt-5 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredOffers.map((offer) => (
            <article
              key={offer.id}
              className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white transition duration-300 hover:-translate-y-1 hover:border-red-200 hover:shadow-xl hover:shadow-slate-200/60"
            >
              {/* CARD TOP */}
              <div className="relative flex items-center justify-between border-b border-dashed border-slate-200 bg-gradient-to-r from-red-50 to-white px-6 py-6">
                <div>
                  <span className="inline-flex rounded-md bg-red-100 px-2.5 py-1 text-[9px] font-extrabold tracking-wider text-red-600">
                    {offer.tag}
                  </span>

                  <h3 className="mt-3 text-lg font-extrabold text-slate-900">
                    {offer.title}
                  </h3>

                  <p className="mt-1 text-xs text-slate-500">
                    {offer.category} offer
                  </p>
                </div>

                <div className="flex h-[76px] w-[76px] shrink-0 flex-col items-center justify-center rounded-full border-2 border-dashed border-red-300 bg-white text-red-600">
                  <span className="text-2xl font-black leading-none">
                    {offer.discount}
                  </span>

                  <span className="mt-1 text-[9px] font-extrabold tracking-wider">
                    {offer.discountText}
                  </span>
                </div>
              </div>

              {/* CARD BODY */}
              <div className="p-6">
                <p className="min-h-[48px] text-sm leading-6 text-slate-500">
                  {offer.description}
                </p>

                <div className="mt-5 flex items-center justify-between border-y border-slate-100 py-4">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Minimum booking
                    </p>

                    <p className="mt-1 text-sm font-extrabold text-slate-800">
                      {offer.minimum}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Valid until
                    </p>

                    <p className="mt-1 flex items-center justify-end gap-1.5 text-sm font-bold text-slate-800">
                      <CalendarDays size={14} className="text-red-500" />
                      {offer.expiry}
                    </p>
                  </div>
                </div>

                {/* COUPON */}
                <div className="mt-5 flex items-center justify-between gap-2 rounded-xl border border-dashed border-red-200 bg-red-50/60 p-3">
                  <div className="min-w-0">
                    <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400">
                      Coupon code
                    </p>

                    <p className="mt-1 truncate text-sm font-black tracking-widest text-red-600">
                      {offer.code}
                    </p>
                  </div>

                  <button
                    onClick={() => handleCopy(offer.code)}
                    className="flex shrink-0 items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-2.5 text-xs font-bold text-red-600 transition hover:bg-red-600 hover:text-white"
                  >
                    {copiedCode === offer.code ? (
                      <>
                        <Check size={14} /> Copied
                      </>
                    ) : (
                      <>
                        <Copy size={14} /> Copy
                      </>
                    )}
                  </button>
                </div>

                <Link
                  href="/findbus"
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 py-3.5 text-sm font-bold text-white transition hover:bg-red-700"
                >
                  Book Now
                  <ArrowUpRight size={17} />
                </Link>
              </div>
            </article>
          ))}
        </div>

        {filteredOffers.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white py-16 text-center">
            <Tag className="mx-auto text-slate-300" size={42} />
            <h3 className="mt-4 font-bold text-slate-800">No offers found</h3>
            <p className="mt-2 text-sm text-slate-500">
              Try selecting another category.
            </p>
          </div>
        )}
      </section>

      {/* BOTTOM CTA */}
      <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-8 lg:px-10">
        <div className="relative overflow-hidden rounded-3xl bg-[#171717] px-7 py-12 text-center sm:px-12 sm:py-16">
          <div className="absolute -right-20 -top-28 h-72 w-72 rounded-full bg-red-600/20 blur-3xl" />

          <div className="relative mx-auto max-w-2xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-600 text-white">
              <Zap size={27} />
            </div>

            <h2 className="mt-6 text-3xl font-black text-white sm:text-4xl">
              Your Next Journey
              <span className="text-red-500"> Awaits!</span>
            </h2>

            <p className="mt-4 text-sm leading-7 text-slate-400">
              Find your favourite destination, grab an exciting deal and enjoy
              a comfortable journey with ExpressLine.
            </p>

            <Link
              href="/findbus"
              className="mt-8 inline-flex items-center gap-3 rounded-xl bg-red-600 px-7 py-4 text-sm font-bold text-white transition hover:bg-red-700"
            >
              Find Your Bus
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>
    </main>
  )}</PageChildren>;
}
