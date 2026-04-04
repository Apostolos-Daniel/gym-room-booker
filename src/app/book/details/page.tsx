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
            <p className="text-red-400 mb-4">Invalid booking parameters.</p>
            <Link href="/book" className="text-[#FEF300] underline">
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
      <main className="flex-1 bg-[#1E1E1C] py-10">
        <div className="max-w-3xl mx-auto px-4">
          <BookingSteps currentStep={2} />

          <h1 className="text-2xl md:text-3xl font-black text-white mb-2">
            Your Details
          </h1>
          <p className="text-[#A6A8AB] mb-8">
            We&apos;ll send your confirmation to the email address below.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Form */}
            <form onSubmit={handleSubmit} className="md:col-span-2 space-y-5">
              <div className="bg-[#252524] rounded-2xl p-6 border border-[#3a3a38] space-y-5">
                {/* Name */}
                <div>
                  <label className="block text-sm font-semibold text-[#A6A8AB] mb-1.5">
                    <User size={14} className="inline mr-1.5 text-[#FEF300]" />
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Jane Smith"
                    className={`w-full border-2 rounded-xl px-4 py-3 text-sm outline-none transition-colors bg-[#1E1E1C] text-white placeholder-[#555]
                      ${errors.name ? "border-red-500 bg-red-950/20" : "border-[#3a3a38] focus:border-[#FEF300]"}
                    `}
                  />
                  {errors.name && (
                    <p className="text-red-400 text-xs mt-1">{errors.name}</p>
                  )}
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-semibold text-[#A6A8AB] mb-1.5">
                    <Mail size={14} className="inline mr-1.5 text-[#FEF300]" />
                    Email Address *
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="e.g. jane@example.com"
                    className={`w-full border-2 rounded-xl px-4 py-3 text-sm outline-none transition-colors bg-[#1E1E1C] text-white placeholder-[#555]
                      ${errors.email ? "border-red-500 bg-red-950/20" : "border-[#3a3a38] focus:border-[#FEF300]"}
                    `}
                  />
                  {errors.email && (
                    <p className="text-red-400 text-xs mt-1">{errors.email}</p>
                  )}
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-sm font-semibold text-[#A6A8AB] mb-1.5">
                    <Phone size={14} className="inline mr-1.5 text-[#FEF300]" />
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="e.g. 07700 900123"
                    className={`w-full border-2 rounded-xl px-4 py-3 text-sm outline-none transition-colors bg-[#1E1E1C] text-white placeholder-[#555]
                      ${errors.phone ? "border-red-500 bg-red-950/20" : "border-[#3a3a38] focus:border-[#FEF300]"}
                    `}
                  />
                  {errors.phone && (
                    <p className="text-red-400 text-xs mt-1">{errors.phone}</p>
                  )}
                </div>

                {/* Purpose (optional) */}
                <div>
                  <label className="block text-sm font-semibold text-[#A6A8AB] mb-1.5">
                    <MessageSquare size={14} className="inline mr-1.5 text-[#FEF300]" />
                    Purpose of Booking{" "}
                    <span className="text-[#666] font-normal">(optional)</span>
                  </label>
                  <input
                    type="text"
                    value={form.purpose}
                    onChange={(e) => setForm({ ...form, purpose: e.target.value })}
                    placeholder="e.g. Personal training, Boxing class, Yoga..."
                    className="w-full border-2 border-[#3a3a38] rounded-xl px-4 py-3 text-sm outline-none focus:border-[#FEF300] transition-colors bg-[#1E1E1C] text-white placeholder-[#555]"
                  />
                </div>
              </div>

              {/* Navigation */}
              <div className="flex justify-between items-center">
                <Link
                  href={`/book?room=${roomId}`}
                  className="flex items-center gap-2 text-[#A6A8AB] hover:text-[#FEF300] font-medium transition-colors"
                >
                  <ArrowLeft size={16} />
                  Back
                </Link>
                <button
                  type="submit"
                  className="bg-[#FEF300] text-[#1E1E1C] font-black px-8 py-3.5 rounded-xl hover:bg-[#ccc200] transition-all flex items-center gap-2 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#FEF300]/20"
                >
                  Continue to Payment
                  <ArrowRight size={18} />
                </button>
              </div>
            </form>

            {/* Summary sidebar */}
            <div>
              <div className="bg-[#252524] rounded-2xl p-5 border border-[#3a3a38] sticky top-6">
                <h3 className="font-black text-[#FEF300] mb-4 text-sm">Booking Summary</h3>
                <div className="space-y-2.5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-[#A6A8AB]">Room</span>
                    <span className="font-semibold text-white text-right ml-2">{room.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#A6A8AB]">Date</span>
                    <span className="font-semibold text-white">
                      {format(startDate, "d MMM yyyy")}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#A6A8AB]">Time</span>
                    <span className="font-semibold text-white">
                      {format(startDate, "h:mm a")} – {format(endDate, "h:mm a")}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#A6A8AB]">Duration</span>
                    <span className="font-semibold text-white">
                      {durationHours}h
                    </span>
                  </div>
                  <div className="border-t border-[#3a3a38] pt-2.5 flex justify-between font-black text-base">
                    <span className="text-white">Total</span>
                    <span className="text-[#FEF300]">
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
