"use client";

import { useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { format, parseISO } from "date-fns";
import { ArrowLeft, ArrowRight, User, Mail, Phone, MessageSquare } from "lucide-react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BookingSteps from "@/components/BookingSteps";
import { ROOM_MAP } from "@/lib/constants";

type FormData = {
  name: string;
  email: string;
  phone: string;
  purpose: string;
};

function DetailsPageInner() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const roomId = searchParams.get("room") ?? "";
  const startTime = searchParams.get("start") ?? "";
  const endTime = searchParams.get("end") ?? "";

  const room = ROOM_MAP[roomId];

  const [form, setForm] = useState<FormData>({
    name: "",
    email: "",
    phone: "",
    purpose: "",
  });
  const [errors, setErrors] = useState<Partial<FormData>>({});

  if (!room || !startTime || !endTime) {
    return (
      <>
        <Navbar />
        <main className="flex-1 flex items-center justify-center py-20">
          <div className="text-center">
            <p className="text-red-500 mb-4">Invalid booking parameters.</p>
            <Link href="/book" className="text-[#4B2D83] underline">
              Start again
            </Link>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  const startDate = parseISO(startTime);
  const endDate = parseISO(endTime);
  const durationHours =
    (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60);
  const totalPrice = room.pricePerHour * durationHours;

  function validate(): boolean {
    const newErrors: Partial<FormData> = {};
    if (!form.name.trim()) newErrors.name = "Full name is required";
    if (!form.email.trim()) newErrors.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      newErrors.email = "Please enter a valid email";
    if (!form.phone.trim()) newErrors.phone = "Phone number is required";
    else if (!/^[\d\s+\-()]{8,}$/.test(form.phone))
      newErrors.phone = "Please enter a valid phone number";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    const params = new URLSearchParams({
      room: roomId,
      start: startTime,
      end: endTime,
      name: form.name,
      email: form.email,
      phone: form.phone,
      purpose: form.purpose,
    });
    router.push(`/book/payment?${params.toString()}`);
  }

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-[#f8f7ff] py-10">
        <div className="max-w-3xl mx-auto px-4">
          <BookingSteps currentStep={2} />

          <h1 className="text-2xl md:text-3xl font-black text-[#1a1a2e] mb-2">
            Your Details
          </h1>
          <p className="text-gray-500 mb-8">
            We&apos;ll send your confirmation to the email address below.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Form */}
            <form onSubmit={handleSubmit} className="md:col-span-2 space-y-5">
              <div className="bg-white rounded-2xl p-6 shadow-sm space-y-5">
                {/* Name */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                    <User size={14} className="inline mr-1.5 text-[#4B2D83]" />
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Jane Smith"
                    className={`w-full border-2 rounded-xl px-4 py-3 text-sm outline-none transition-colors
                      ${errors.name ? "border-red-400 bg-red-50" : "border-gray-200 focus:border-[#4B2D83]"}
                    `}
                  />
                  {errors.name && (
                    <p className="text-red-500 text-xs mt-1">{errors.name}</p>
                  )}
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                    <Mail size={14} className="inline mr-1.5 text-[#4B2D83]" />
                    Email Address *
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="e.g. jane@example.com"
                    className={`w-full border-2 rounded-xl px-4 py-3 text-sm outline-none transition-colors
                      ${errors.email ? "border-red-400 bg-red-50" : "border-gray-200 focus:border-[#4B2D83]"}
                    `}
                  />
                  {errors.email && (
                    <p className="text-red-500 text-xs mt-1">{errors.email}</p>
                  )}
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                    <Phone size={14} className="inline mr-1.5 text-[#4B2D83]" />
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="e.g. 07700 900123"
                    className={`w-full border-2 rounded-xl px-4 py-3 text-sm outline-none transition-colors
                      ${errors.phone ? "border-red-400 bg-red-50" : "border-gray-200 focus:border-[#4B2D83]"}
                    `}
                  />
                  {errors.phone && (
                    <p className="text-red-500 text-xs mt-1">{errors.phone}</p>
                  )}
                </div>

                {/* Purpose (optional) */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                    <MessageSquare size={14} className="inline mr-1.5 text-[#4B2D83]" />
                    Purpose of Booking{" "}
                    <span className="text-gray-400 font-normal">(optional)</span>
                  </label>
                  <input
                    type="text"
                    value={form.purpose}
                    onChange={(e) => setForm({ ...form, purpose: e.target.value })}
                    placeholder="e.g. Personal training, Boxing class, Yoga..."
                    className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#4B2D83] transition-colors"
                  />
                </div>
              </div>

              {/* Navigation */}
              <div className="flex justify-between items-center">
                <Link
                  href={`/book?room=${roomId}`}
                  className="flex items-center gap-2 text-gray-500 hover:text-[#4B2D83] font-medium transition-colors"
                >
                  <ArrowLeft size={16} />
                  Back
                </Link>
                <button
                  type="submit"
                  className="bg-[#F5A623] text-[#1a1a2e] font-black px-8 py-3.5 rounded-xl hover:bg-[#d4891a] transition-all flex items-center gap-2 hover:-translate-y-0.5 hover:shadow-lg"
                >
                  Continue to Payment
                  <ArrowRight size={18} />
                </button>
              </div>
            </form>

            {/* Summary sidebar */}
            <div>
              <div className="bg-white rounded-2xl p-5 shadow-sm sticky top-6">
                <h3 className="font-black text-[#4B2D83] mb-4 text-sm">Booking Summary</h3>
                <div className="space-y-2.5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Room</span>
                    <span className="font-semibold text-right ml-2">{room.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Date</span>
                    <span className="font-semibold">
                      {format(startDate, "d MMM yyyy")}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Time</span>
                    <span className="font-semibold">
                      {format(startDate, "h:mm a")} – {format(endDate, "h:mm a")}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Duration</span>
                    <span className="font-semibold">
                      {durationHours}h
                    </span>
                  </div>
                  <div className="border-t pt-2.5 flex justify-between font-black text-base">
                    <span>Total</span>
                    <span className="text-[#4B2D83]">
                      £{totalPrice.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

export default function DetailsPage() {
  return (
    <Suspense>
      <DetailsPageInner />
    </Suspense>
  );
}
