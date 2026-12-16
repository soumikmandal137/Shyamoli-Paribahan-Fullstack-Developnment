
"use client";

import PageChildren from "@/components/PageChildren";
import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Search,
  MessageCircle,
  Phone,
  Mail,
  ChevronDown,
  ChevronUp,
  BusFront,
  Ticket,
  CreditCard,
  User,
  ShieldCheck,
  Headphones,
  HelpCircle,
  Send,
  Clock,
  MapPin,
  FileText,
  ExternalLink,
} from "lucide-react";

const categories = [
  {
    title: "Booking & Tickets",
    description: "Booking, cancellation and ticket information",
    icon: Ticket,
    value: "Booking",
  },
  {
    title: "Payments & Refunds",
    description: "Payment issues, refunds and transactions",
    icon: CreditCard,
    value: "Payment",
  },
  {
    title: "Bus & Travel",
    description: "Bus details, boarding points and journey",
    icon: BusFront,
    value: "Travel",
  },
  {
    title: "Account & Profile",
    description: "Manage your account and personal details",
    icon: User,
    value: "Account",
  },
];

const faqs = [
  {
    question: "How can I book a bus ticket?",
    answer:
      "Select your source, destination and journey date. Choose your preferred bus, select seats, enter passenger details and complete the payment to confirm your booking.",
    category: "Booking",
  },
  {
    question: "Where can I find my booking details?",
    answer:
      "Go to My Bookings from your account dashboard. You can view your booking history, ticket details and journey information.",
    category: "Booking",
  },
  {
    question: "How can I cancel my bus ticket?",
    answer:
      "Visit My Bookings, select the ticket you want to cancel and click Cancel Booking. Cancellation charges may apply according to the operator's policy.",
    category: "Booking",
  },
  {
    question: "How long does a refund take?",
    answer:
      "Refund processing time depends on your payment method and bank. Once approved, the refund will be processed to the original payment method.",
    category: "Refund",
  },
  {
    question: "What if my payment was deducted but my ticket was not booked?",
    answer:
      "Please check your booking history first. If your booking is not confirmed, contact our support team with your transaction details.",
    category: "Payment",
  },
  {
    question: "Can I change my boarding point?",
    answer:
      "Boarding point changes depend on the bus operator's policy. Contact customer support for assistance before your journey.",
    category: "Travel",
  },
  {
    question: "How can I update my profile?",
    answer:
      "Open My Profile from your dashboard. You can update your name, email address, mobile number and other available details.",
    category: "Account",
  },
  {
    question: "What should I do if I forget my password?",
    answer:
      "Use the Forgot Password option on the login page. Follow the instructions to reset your password securely.",
    category: "Account",
  },
];

export default function HelpSupportPage() {
  const [search, setSearch] = useState("");
  const [activeFaq, setActiveFaq] = useState<number | null>(0);
  const [activeCategory, setActiveCategory] = useState("All");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");

  const filteredFaqs = faqs.filter((faq) => {
    const matchesSearch =
      faq.question.toLowerCase().includes(search.toLowerCase()) ||
      faq.answer.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      activeCategory === "All" ||
      faq.category === activeCategory;

    return matchesSearch && matchesCategory;
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const subject = encodeURIComponent("Expressline Customer Support");

    const body = encodeURIComponent(
      `Email: ${email}\n\nMessage:\n${message}`
    );

    window.location.href =
      `mailto:support@expressline.com?subject=${subject}&body=${body}`;
  };

  return <PageChildren>{(
    <div className="min-h-screen bg-slate-50 text-slate-800">

      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">

          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-red-600 p-2 text-white">
              <BusFront size={23} />
            </div>

            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
                Express<span className="text-red-600">line</span>
              </h1>
              <p className="text-xs text-slate-500">
                Help & Support
              </p>
            </div>
          </div>

          {/* Back to Dashboard Button */}
          <Link
            href="/user/dashboard"
            className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-red-700 sm:px-5"
          >
            <ArrowLeft size={18} />
            <span>Back to Dashboard</span>
          </Link>

        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

        {/* Hero Section */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-red-700 via-red-600 to-rose-500 px-6 py-14 text-white sm:px-12">

          <div className="relative z-10 max-w-2xl">

            <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/15 px-4 py-2 text-xs font-bold">
              <Headphones size={15} />
              WE ARE HERE TO HELP
            </span>

            <h2 className="text-3xl font-extrabold leading-tight sm:text-5xl">
              How can we help you today?
            </h2>

            <p className="mt-4 max-w-lg text-sm leading-7 text-red-50 sm:text-base">
              Find answers to your questions, get help with bookings,
              payments and enjoy a smooth travel experience.
            </p>

            {/* Search */}
            <div className="mt-8 flex max-w-xl items-center gap-3 rounded-2xl bg-white p-2 shadow-xl">

              <Search className="ml-3 shrink-0 text-slate-400" size={21} />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search for help, bookings, refunds..."
                className="w-full bg-transparent py-3 text-sm text-slate-800 outline-none placeholder:text-slate-400"
              />

              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold text-slate-600"
                >
                  Clear
                </button>
              )}

            </div>
          </div>

          <div className="absolute -right-16 -top-16 h-72 w-72 rounded-full border-[35px] border-white/10" />

          <div className="absolute -bottom-24 right-40 h-64 w-64 rounded-full bg-white/10" />

          <BusFront
            size={170}
            className="absolute bottom-5 right-10 hidden text-white/15 lg:block"
          />

        </section>

        {/* Support Categories */}
        <section className="mt-12">

          <div className="mb-6">
            <h2 className="text-2xl font-extrabold text-slate-900">
              Browse by Category
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Select a category to find relevant answers.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

            {categories.map((category) => {
              const Icon = category.icon;

              return (
                <button
                  key={category.title}
                  onClick={() => setActiveCategory(category.value)}
                  className={`group rounded-2xl border bg-white p-5 text-left transition hover:-translate-y-1 hover:border-red-300 hover:shadow-lg ${
                    activeCategory === category.value
                      ? "border-red-500 shadow-md"
                      : "border-slate-200"
                  }`}
                >

                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600 transition group-hover:bg-red-600 group-hover:text-white">
                    <Icon size={23} />
                  </div>

                  <h3 className="font-bold text-slate-900">
                    {category.title}
                  </h3>

                  <p className="mt-2 text-xs leading-5 text-slate-500">
                    {category.description}
                  </p>

                </button>
              );
            })}

          </div>
        </section>

        {/* FAQ Section */}
        <section className="mt-14 grid gap-10 lg:grid-cols-[1fr_320px]">

          <div>

            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">

              <div>
                <h2 className="text-2xl font-extrabold text-slate-900">
                  Frequently Asked Questions
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  Find quick answers to common questions.
                </p>
              </div>

              <button
                onClick={() => setActiveCategory("All")}
                className="text-sm font-bold text-red-600 hover:text-red-700"
              >
                View All
              </button>

            </div>

            {/* FAQ Filters */}
            <div className="mb-5 flex flex-wrap gap-2">

              {["All", "Booking", "Payment", "Refund", "Travel", "Account"].map(
                (category) => (
                  <button
                    key={category}
                    onClick={() => setActiveCategory(category)}
                    className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                      activeCategory === category
                        ? "bg-red-600 text-white"
                        : "border border-slate-200 bg-white text-slate-600 hover:border-red-300 hover:text-red-600"
                    }`}
                  >
                    {category}
                  </button>
                )
              )}

            </div>

            {/* FAQ List */}
            <div className="space-y-3">

              {filteredFaqs.length > 0 ? (
                filteredFaqs.map((faq) => {

                  const originalIndex = faqs.indexOf(faq);
                  const isOpen = activeFaq === originalIndex;

                  return (
                    <div
                      key={faq.question}
                      className={`overflow-hidden rounded-2xl border bg-white transition ${
                        isOpen
                          ? "border-red-200 shadow-sm"
                          : "border-slate-200"
                      }`}
                    >

                      <button
                        onClick={() =>
                          setActiveFaq(isOpen ? null : originalIndex)
                        }
                        className="flex w-full items-center justify-between gap-4 p-5 text-left"
                      >

                        <span className="text-sm font-bold text-slate-800">
                          {faq.question}
                        </span>

                        {isOpen ? (
                          <ChevronUp
                            size={20}
                            className="shrink-0 text-red-600"
                          />
                        ) : (
                          <ChevronDown
                            size={20}
                            className="shrink-0 text-slate-400"
                          />
                        )}

                      </button>

                      {isOpen && (
                        <div className="border-t border-slate-100 px-5 pb-5 pt-4">
                          <p className="text-sm leading-7 text-slate-600">
                            {faq.answer}
                          </p>
                        </div>
                      )}

                    </div>
                  );
                })
              ) : (
                <div className="rounded-2xl border border-slate-200 bg-white py-12 text-center">

                  <HelpCircle
                    size={38}
                    className="mx-auto text-slate-300"
                  />

                  <h3 className="mt-3 font-bold text-slate-800">
                    No results found
                  </h3>

                  <p className="mt-2 text-sm text-slate-500">
                    Try searching with different keywords.
                  </p>

                </div>
              )}

            </div>
          </div>

          {/* Contact Sidebar */}
          <aside className="space-y-5">

            <div className="rounded-2xl bg-slate-900 p-6 text-white">

              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-red-600">
                <Headphones size={25} />
              </div>

              <h3 className="text-xl font-extrabold">
                Still need help?
              </h3>

              <p className="mt-3 text-sm leading-6 text-slate-300">
                Our support team is ready to assist you with your travel queries.
              </p>

              <div className="mt-6 space-y-4">

                <a
                  href="tel:+919876543210"
                  className="flex items-center gap-3 text-sm transition hover:text-red-400"
                >
                  <Phone size={18} className="text-red-400" />
                  +91 98765 43210
                </a>

                <a
                  href="mailto:support@expressline.com"
                  className="flex items-center gap-3 text-sm transition hover:text-red-400"
                >
                  <Mail size={18} className="text-red-400" />
                  support@expressline.com
                </a>

              </div>

              <div className="mt-6 flex items-center gap-2 border-t border-white/10 pt-5 text-xs text-slate-400">
                <Clock size={15} />
                Support hours: 9 AM – 9 PM
              </div>

            </div>

            {/* Secure Travel */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6">

              <div className="flex items-center gap-3">

                <div className="rounded-xl bg-red-50 p-3 text-red-600">
                  <ShieldCheck size={22} />
                </div>

                <h3 className="font-bold text-slate-900">
                  Secure Travel
                </h3>

              </div>

              <p className="mt-4 text-sm leading-6 text-slate-500">
                Your bookings and personal information are important to us.
                We work to keep your travel experience secure.
              </p>

            </div>

            {/* Booking Assistance */}
            <div className="rounded-2xl border border-red-100 bg-red-50 p-6">

              <FileText size={25} className="text-red-600" />

              <h3 className="mt-4 font-bold text-slate-900">
                Need booking assistance?
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-600">
                Check your ticket and booking history for journey updates.
              </p>

              <Link
                href="/mybookings"
                className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-red-600 hover:text-red-700"
              >
                My Bookings <ExternalLink size={15} />
              </Link>

            </div>

          </aside>
        </section>

        {/* Contact Form */}
        <section className="mt-16 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">

          <div className="grid gap-10 lg:grid-cols-2">

            <div>

              <span className="text-xs font-extrabold uppercase tracking-widest text-red-600">
                Contact Us
              </span>

              <h2 className="mt-3 text-3xl font-extrabold text-slate-900">
                Send us a message
              </h2>

              <p className="mt-4 text-sm leading-7 text-slate-500">
                Couldn't find the answer you were looking for? Send us your
                query and our support team will help you.
              </p>

              <div className="mt-8 space-y-5">

                <div className="flex items-center gap-4">

                  <div className="rounded-xl bg-red-50 p-3 text-red-600">
                    <Mail size={21} />
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">
                      Email Support
                    </p>

                    <p className="text-sm font-bold text-slate-800">
                      support@expressline.com
                    </p>
                  </div>

                </div>

                <div className="flex items-center gap-4">

                  <div className="rounded-xl bg-red-50 p-3 text-red-600">
                    <Phone size={21} />
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">
                      Call Us
                    </p>

                    <p className="text-sm font-bold text-slate-800">
                      +91 98765 43210
                    </p>
                  </div>

                </div>

                <div className="flex items-center gap-4">

                  <div className="rounded-xl bg-red-50 p-3 text-red-600">
                    <MapPin size={21} />
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">
                      Service
                    </p>

                    <p className="text-sm font-bold text-slate-800">
                      Customer Support – India
                    </p>
                  </div>

                </div>

              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5">

              <div>

                <label className="mb-2 block text-sm font-bold text-slate-700">
                  Your Email Address
                </label>

                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                />

              </div>

              <div>

                <label className="mb-2 block text-sm font-bold text-slate-700">
                  Your Message
                </label>

                <textarea
                  required
                  rows={6}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe your issue here..."
                  className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                />

              </div>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-red-100 transition hover:bg-red-700"
              >
                Send Message
                <Send size={17} />
              </button>

              <p className="text-center text-xs text-slate-400">
                Your email application will open to send the message.
              </p>

            </form>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="mt-12 rounded-2xl bg-red-600 px-6 py-10 text-center text-white">

          <MessageCircle size={35} className="mx-auto" />

          <h2 className="mt-4 text-2xl font-extrabold">
            We're always happy to help!
          </h2>

          <p className="mt-2 text-sm text-red-100">
            Thank you for choosing Expressline for your journey.
          </p>

          <Link
            href="/findbus"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-red-600 transition hover:bg-red-50"
          >
            Book Your Bus
            <BusFront size={17} />
          </Link>

        </section>

      </main>

      {/* Footer */}
      <footer className="mt-12 border-t border-slate-200 bg-white px-4 py-6 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} Expressline. All rights reserved.
      </footer>

    </div>
  )}</PageChildren>;
}
