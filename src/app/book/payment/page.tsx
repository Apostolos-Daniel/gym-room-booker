"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { format, parseISO } from "date-fns";
import { loadStripe } from "@stripe/stripe-js";
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";
import {
  ArrowLeft,
  ArrowRight,
  CreditCard,
  Building2,
  Lock,
  AlertCircle,
  Copy,
  CheckCircle2,
} from "lucide-react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BookingSteps from "@/components/BookingSteps";
import { ROOM_MAP } from "@/lib/constants";

const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? ""
);

// ── Stripe checkout inner form ─────────────────────────────────────────────
function StripeForm({
  bookingParams,
  onSuccess,
}: {
  bookingParams: URLSearchParams;
  onSuccess: (ref: string, eventId: string) => void;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!stripe || !elements) return;
    setProcessing(true);
    setError("");

    const { error: submitError } = await elements.submit();
    if (submitError) {
      setError(submitError.message ?? "Payment error");
      setProcessing(false);
      return;
    }

    // Create the booking + payment intent on the server
    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        roomId: bookingParams.get("room"),
        startTime: bookingParams.get("start"),
        endTime: bookingParams.get("end"),
        customerName: bookingParams.get("name"),
        customerEmail: bookingParams.get("email"),
        customerPhone: bookingParams.get("phone"),
        purpose: bookingParams.get("purpose"),
        paymentMethod: "stripe",
      }),
    });

    const data = await res.json();
    if (!res.ok || !data.paymentIntent?.clientSecret) {
      setError(data.error ?? "Failed to create booking");
      setProcessing(false);
      return;
    }

    const { error: confirmError } = await stripe.confirmPayment({
      elements,
      clientSecret: data.paymentIntent.clientSecret,
      confirmParams: {
        return_url: `${window.location.origin}/book/confirmation?ref=${data.bookingReference}&eventId=${data.calendarEventId}&method=stripe`,
      },
    });

    if (confirmError) {
      setError(confirmError.message ?? "Payment failed");
    }
    setProcessing(false);
  }

  return (
    <form onSubmit={handleSubmit}>
      <PaymentElement
        options={{ layout: "tabs" }}
        className="mb-5"
      />
      {error && (
        <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-xl p-3 mb-4 text-sm text-red-600">
          <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
          {error}
        </div>
      )}
      <button
        type="submit"
        disabled={!stripe || processing}
        className="w-full bg-[#4B2D83] text-white font-black py-4 rounded-xl hover:bg-[#3a2166] transition-all disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-base"
      >
        {processing ? (
          <>
            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            Processing…
          </>
        ) : (
          <>
            <Lock size={16} />
            Pay Securely
          </>
        )}
      </button>
      <p className="text-xs text-center text-gray-400 mt-2">
        Secured by Stripe · 256-bit SSL encryption
      </p>
    </form>
  );
}

// ── Bank Transfer form ─────────────────────────────────────────────────────
function BankTransferForm({
  bookingParams,
  onSuccess,
}: {
  bookingParams: URLSearchParams;
  onSuccess: (ref: string, eventId: string) => void;
}) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState<string | null>(null);
  const [bankDetails, setBankDetails] = useState<{
    accountName: string;
    sortCode: string;
    accountNumber: string;
    reference: string;
    amount: number;
  } | null>(null);

  function copyToClipboard(text: string, field: string) {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(field);
      setTimeout(() => setCopied(null), 2000);
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        roomId: bookingParams.get("room"),
        startTime: bookingParams.get("start"),
        endTime: bookingParams.get("end"),
        customerName: bookingParams.get("name"),
        customerEmail: bookingParams.get("email"),
        customerPhone: bookingParams.get("phone"),
        purpose: bookingParams.get("purpose"),
        paymentMethod: "bank_transfer",
      }),
    });

    const data = await res.json();
    if (!res.ok || !data.success) {
      setError(data.error ?? "Failed to create booking");
      setSubmitting(false);
      return;
    }

    setBankDetails(data.bankDetails);
    onSuccess(data.bookingReference, data.calendarEventId ?? "");
    setSubmitting(false);
  }

  if (bankDetails) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-green-600 font-bold">
          <CheckCircle2 size={20} />
          Booking received! Please transfer payment:
        </div>
        {[
          { label: "Account Name", value: bankDetails.accountName, field: "name" },
          { label: "Sort Code", value: bankDetails.sortCode, field: "sort" },
          { label: "Account Number", value: bankDetails.accountNumber, field: "acc" },
          { label: "Reference", value: bankDetails.reference, field: "ref" },
          { label: "Amount", value: `£${bankDetails.amount.toFixed(2)}`, field: "amt" },
        ].map(({ label, value, field }) => (
          <div key={field} className="flex items-center justify-between bg-[#f8f7ff] rounded-xl px-4 py-3">
            <div>
              <div className="text-xs text-gray-500">{label}</div>
              <div className="font-bold text-[#1a1a2e] font-mono">{value}</div>
            </div>
            <button
              onClick={() => copyToClipboard(value, field)}
              className="p-2 rounded-lg hover:bg-gray-200 transition-colors text-gray-400 hover:text-gray-700"
            >
              {copied === field ? (
                <CheckCircle2 size={16} className="text-green-500" />
              ) : (
                <Copy size={16} />
              )}
            </button>
          </div>
        ))}
        <p className="text-xs text-gray-500 bg-amber-50 border border-amber-200 rounded-xl p-3">
          ⚠️ Your slot is reserved for 48 hours. Please complete payment to secure your booking.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="bg-[#f8f7ff] rounded-xl p-4 mb-4 text-sm text-gray-600 space-y-1.5">
        <p className="font-semibold text-[#4B2D83]">How it works:</p>
        <ol className="list-decimal list-inside space-y-1">
          <li>Click &quot;Reserve with Bank Transfer&quot;</li>
          <li>You&apos;ll receive bank account details</li>
          <li>Transfer the payment within 48 hours</li>
          <li>We&apos;ll confirm your booking once received</li>
        </ol>
      </div>
      {error && (
        <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-xl p-3 mb-4 text-sm text-red-600">
          <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
          {error}
        </div>
      )}
      <button
        type="submit"
        disabled={submitting}
        className="w-full bg-[#4B2D83] text-white font-black py-4 rounded-xl hover:bg-[#3a2166] transition-all disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-base"
      >
        {submitting ? (
          <>
            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            Creating booking…
          </>
        ) : (
          <>
            <Building2 size={16} />
            Reserve with Bank Transfer
          </>
        )}
      </button>
    </form>
  );
}

// ── Main Payment page ─────────────────────────────────────────────────────
function PaymentPageInner() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const roomId = searchParams.get("room") ?? "";
  const startTime = searchParams.get("start") ?? "";
  const endTime = searchParams.get("end") ?? "";
  const customerName = searchParams.get("name") ?? "";
  const customerEmail = searchParams.get("email") ?? "";

  const room = ROOM_MAP[roomId];

  const [paymentMethod, setPaymentMethod] = useState<"stripe" | "bank_transfer">(
    "stripe"
  );
  const [confirmed, setConfirmed] = useState(false);
  const [bookingRef, setBookingRef] = useState("");

  if (!room || !startTime || !endTime) {
    return (
      <>
        <Navbar />
        <main className="flex-1 flex items-center justify-center py-20">
          <div className="text-center">
            <p className="text-red-500 mb-4">Invalid booking parameters.</p>
            <Link href="/book" className="text-[#4B2D83] underline">Start again</Link>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  const startDate = parseISO(startTime);
  const endDate = parseISO(endTime);
  const durationHours = (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60);
  const totalPrice = room.pricePerHour * durationHours;

  function handleSuccess(ref: string, eventId: string) {
    setBookingRef(ref);
    setConfirmed(true);
    // For bank transfer: redirect to confirmation after a moment
    setTimeout(() => {
      router.push(`/book/confirmation?ref=${ref}&eventId=${eventId}&method=bank_transfer`);
    }, 2000);
  }

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-[#f8f7ff] py-10">
        <div className="max-w-3xl mx-auto px-4">
          <BookingSteps currentStep={3} />

          <h1 className="text-2xl md:text-3xl font-black text-[#1a1a2e] mb-2">
            Payment
          </h1>
          <p className="text-gray-500 mb-8">
            Choose how you&apos;d like to pay for your booking.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Payment section */}
            <div className="md:col-span-2 space-y-5">
              {/* Method selector */}
              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <h2 className="font-bold text-[#4B2D83] mb-4">Payment Method</h2>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    {
                      value: "stripe" as const,
                      label: "Pay by Card",
                      icon: <CreditCard size={20} className="text-[#635bff]" />,
                      desc: "Visa, Mastercard, Amex",
                    },
                    {
                      value: "bank_transfer" as const,
                      label: "Bank Transfer",
                      icon: <Building2 size={20} className="text-[#4B2D83]" />,
                      desc: "Pay via BACS",
                    },
                  ].map(({ value, label, icon, desc }) => (
                    <button
                      key={value}
                      onClick={() => setPaymentMethod(value)}
                      className={`p-4 rounded-xl border-2 text-left transition-all ${
                        paymentMethod === value
                          ? "border-[#4B2D83] bg-[#f0ecff]"
                          : "border-gray-200 hover:border-[#4B2D83]/40"
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        {icon}
                        <span className="font-bold text-sm">{label}</span>
                      </div>
                      <div className="text-xs text-gray-500">{desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Payment form */}
              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <h2 className="font-bold text-[#4B2D83] mb-5">
                  {paymentMethod === "stripe" ? "Card Details" : "Bank Transfer"}
                </h2>

                {paymentMethod === "stripe" ? (
                  <Elements
                    stripe={stripePromise}
                    options={{
                      mode: "payment",
                      amount: Math.round(totalPrice * 100),
                      currency: "gbp",
                      appearance: {
                        theme: "stripe",
                        variables: {
                          colorPrimary: "#4B2D83",
                          colorBackground: "#ffffff",
                          borderRadius: "12px",
                        },
                      },
                    }}
                  >
                    <StripeForm
                      bookingParams={searchParams}
                      onSuccess={handleSuccess}
                    />
                  </Elements>
                ) : (
                  <BankTransferForm
                    bookingParams={searchParams}
                    onSuccess={handleSuccess}
                  />
                )}
              </div>

              {/* Back button */}
              <div>
                <Link
                  href={`/book/details?room=${roomId}&start=${encodeURIComponent(startTime)}&end=${encodeURIComponent(endTime)}`}
                  className="flex items-center gap-2 text-gray-500 hover:text-[#4B2D83] font-medium transition-colors"
                >
                  <ArrowLeft size={16} />
                  Back to details
                </Link>
              </div>
            </div>

            {/* Summary */}
            <div>
              <div className="bg-white rounded-2xl p-5 shadow-sm sticky top-6">
                <h3 className="font-black text-[#4B2D83] mb-4 text-sm">Order Summary</h3>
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
                    <span className="text-gray-500">Name</span>
                    <span className="font-semibold text-right ml-2">{customerName}</span>
                  </div>
                  <div className="border-t pt-2.5 flex justify-between font-black text-base">
                    <span>Total</span>
                    <span className="text-[#4B2D83]">£{totalPrice.toFixed(2)}</span>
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

export default function PaymentPage() {
  return (
    <Suspense>
      <PaymentPageInner />
    </Suspense>
  );
}
