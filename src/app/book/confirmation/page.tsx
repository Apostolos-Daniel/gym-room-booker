"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  CheckCircle2,
  Calendar,
  Clock,
  MapPin,
  Mail,
  Copy,
  Building2,
  CreditCard,
  AlertCircle,
  Home,
  RefreshCw,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BookingSteps from "@/components/BookingSteps";
import { VENUE_INFO } from "@/lib/constants";

function ConfirmationPageInner() {
  const searchParams = useSearchParams();

  const bookingRef = searchParams.get("ref") ?? "";
  const calendarEventId = searchParams.get("eventId") ?? "";
  const method = searchParams.get("method") as "stripe" | "bank_transfer" | null;

  // For Stripe: the payment_intent and redirect_status are returned by Stripe
  const paymentIntent = searchParams.get("payment_intent");
  const redirectStatus = searchParams.get("redirect_status");

  const [stripeVerified, setStripeVerified] = useState<boolean | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [bankDetails, setBankDetails] = useState<{
    accountName: string;
    sortCode: string;
    accountNumber: string;
    reference: string;
    amount: number;
  } | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    // Verify Stripe payment on landing
    if (paymentIntent && redirectStatus === "succeeded") {
      setVerifying(true);
      fetch("/api/payments/stripe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentIntentId: paymentIntent, calendarEventId }),
      })
        .then((r) => r.json())
        .then((data) => setStripeVerified(data.success))
        .catch(() => setStripeVerified(false))
        .finally(() => setVerifying(false));
    }
  }, [paymentIntent, redirectStatus, calendarEventId]);

  function copyToClipboard(text: string, field: string) {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(field);
      setTimeout(() => setCopied(null), 2000);
    });
  }

  const isBankTransfer = method === "bank_transfer";
  const isStripeSuccess =
    (paymentIntent && redirectStatus === "succeeded") || method === "stripe";
  const isPaid = isStripeSuccess && (stripeVerified !== false);

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-[#f8f7ff] py-10">
        <div className="max-w-2xl mx-auto px-4">
          <BookingSteps currentStep={4} />

          {/* Status banner */}
          {isBankTransfer ? (
            <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-6 mb-8 text-center">
              <Building2 size={40} className="mx-auto mb-3 text-amber-500" />
              <h1 className="text-2xl font-black text-[#1a1a2e] mb-2">
                Booking Received!
              </h1>
              <p className="text-gray-600">
                Your slot is reserved. Complete your bank transfer to confirm the booking.
              </p>
            </div>
          ) : verifying ? (
            <div className="bg-white border-2 border-gray-200 rounded-2xl p-6 mb-8 text-center">
              <RefreshCw size={40} className="mx-auto mb-3 text-[#4B2D83] animate-spin" />
              <h1 className="text-2xl font-black text-[#1a1a2e] mb-2">
                Confirming Payment…
              </h1>
              <p className="text-gray-500">Please wait while we verify your payment.</p>
            </div>
          ) : stripeVerified === false ? (
            <div className="bg-red-50 border-2 border-red-300 rounded-2xl p-6 mb-8 text-center">
              <AlertCircle size={40} className="mx-auto mb-3 text-red-500" />
              <h1 className="text-2xl font-black text-red-700 mb-2">Payment Issue</h1>
              <p className="text-gray-600">
                We couldn&apos;t verify your payment. Please contact us with your reference{" "}
                <strong>{bookingRef}</strong>.
              </p>
            </div>
          ) : (
            <div className="bg-green-50 border-2 border-green-400 rounded-2xl p-6 mb-8 text-center">
              <CheckCircle2 size={48} className="mx-auto mb-3 text-green-500" />
              <h1 className="text-2xl font-black text-[#1a1a2e] mb-2">
                Booking Confirmed!
              </h1>
              <p className="text-gray-600">
                Your booking is confirmed and payment received. We&apos;ll see you there!
              </p>
            </div>
          )}

          {/* Booking reference */}
          <div className="bg-white rounded-2xl p-6 shadow-sm mb-5">
            <h2 className="font-black text-[#4B2D83] mb-4">Booking Reference</h2>
            <div className="flex items-center justify-between bg-[#f8f7ff] rounded-xl px-4 py-3">
              <div>
                <div className="text-xs text-gray-500 mb-0.5">Reference Number</div>
                <div className="font-black text-xl text-[#4B2D83] font-mono tracking-wider">
                  {bookingRef || "—"}
                </div>
              </div>
              {bookingRef && (
                <button
                  onClick={() => copyToClipboard(bookingRef, "ref")}
                  className="p-2 rounded-lg hover:bg-gray-200 transition-colors text-gray-400"
                >
                  {copied === "ref" ? (
                    <CheckCircle2 size={18} className="text-green-500" />
                  ) : (
                    <Copy size={18} />
                  )}
                </button>
              )}
            </div>
            <p className="text-xs text-gray-400 mt-2 flex items-center gap-1">
              <Mail size={12} />
              A confirmation email has been sent to you.
            </p>
          </div>

          {/* Bank transfer details */}
          {isBankTransfer && (
            <div className="bg-white rounded-2xl p-6 shadow-sm mb-5">
              <h2 className="font-black text-[#4B2D83] mb-2 flex items-center gap-2">
                <Building2 size={18} />
                Bank Transfer Details
              </h2>
              <p className="text-sm text-gray-500 mb-4">
                Please transfer payment using the details below. Use your booking reference as the payment reference.
              </p>
              <div className="space-y-2.5">
                {[
                  { label: "Account Name", value: process.env.NEXT_PUBLIC_BANK_ACCOUNT_NAME ?? "Wildcats Arena Nottingham", field: "name" },
                  { label: "Sort Code", value: "12-34-56", field: "sort" },
                  { label: "Account Number", value: "12345678", field: "acc" },
                  { label: "Reference", value: bookingRef, field: "ref2" },
                ].map(({ label, value, field }) => (
                  <div key={field} className="flex items-center justify-between bg-[#f8f7ff] rounded-xl px-4 py-3">
                    <div>
                      <div className="text-xs text-gray-500">{label}</div>
                      <div className="font-bold text-[#1a1a2e] font-mono">{value}</div>
                    </div>
                    <button
                      onClick={() => copyToClipboard(value, field)}
                      className="p-2 rounded-lg hover:bg-gray-200 transition-colors text-gray-400"
                    >
                      {copied === field ? (
                        <CheckCircle2 size={16} className="text-green-500" />
                      ) : (
                        <Copy size={16} />
                      )}
                    </button>
                  </div>
                ))}
              </div>
              <div className="mt-4 bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-700">
                ⚠️ Your slot is reserved for 48 hours pending payment. Please transfer promptly to secure your booking.
              </div>
            </div>
          )}

          {/* What to bring / next steps */}
          <div className="bg-white rounded-2xl p-6 shadow-sm mb-5">
            <h2 className="font-black text-[#4B2D83] mb-4">What&apos;s Next?</h2>
            <div className="space-y-3">
              {[
                {
                  icon: <Mail size={18} className="text-[#4B2D83]" />,
                  text: "Check your email for booking confirmation.",
                },
                {
                  icon: <MapPin size={18} className="text-[#4B2D83]" />,
                  text: `Arrive at ${VENUE_INFO.address}.`,
                },
                {
                  icon: <Clock size={18} className="text-[#4B2D83]" />,
                  text: "Please arrive 5 minutes before your session start time.",
                },
                {
                  icon: isBankTransfer ? (
                    <Building2 size={18} className="text-amber-500" />
                  ) : (
                    <CreditCard size={18} className="text-green-500" />
                  ),
                  text: isBankTransfer
                    ? "Complete your bank transfer to confirm the booking."
                    : "Payment received. Your slot is confirmed.",
                },
              ].map(({ icon, text }, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#f8f7ff] flex items-center justify-center flex-shrink-0">
                    {icon}
                  </div>
                  <p className="text-sm text-gray-600 mt-1.5">{text}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Contact */}
          <div className="bg-[#4B2D83] rounded-2xl p-6 text-white mb-5">
            <h2 className="font-black mb-3">Need Help?</h2>
            <div className="space-y-1.5 text-sm text-gray-200">
              <p>
                📞{" "}
                <a href={`tel:${VENUE_INFO.phone}`} className="hover:text-[#F5A623] transition-colors">
                  {VENUE_INFO.phone}
                </a>
              </p>
              <p>
                ✉️{" "}
                <a href={`mailto:${VENUE_INFO.email}`} className="hover:text-[#F5A623] transition-colors">
                  {VENUE_INFO.email}
                </a>
              </p>
              <p className="text-gray-400 text-xs mt-2">
                For cancellations, please notify us at least 24 hours in advance.
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              href="/"
              className="flex-1 flex items-center justify-center gap-2 bg-white border-2 border-[#4B2D83] text-[#4B2D83] font-bold py-3.5 rounded-xl hover:bg-[#f0ecff] transition-colors"
            >
              <Home size={16} />
              Back to Home
            </Link>
            <Link
              href="/book"
              className="flex-1 flex items-center justify-center gap-2 bg-[#F5A623] text-[#1a1a2e] font-bold py-3.5 rounded-xl hover:bg-[#d4891a] transition-all"
            >
              <Calendar size={16} />
              Make Another Booking
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

export default function ConfirmationPage() {
  return (
    <Suspense>
      <ConfirmationPageInner />
    </Suspense>
  );
}
