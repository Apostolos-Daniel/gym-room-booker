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
      <main className="flex-1 bg-[#1E1E1C] py-10">
        <div className="max-w-2xl mx-auto px-4">
          <BookingSteps currentStep={4} />

          {/* Status banner */}
          {isBankTransfer ? (
            <div className="bg-amber-950/40 border-2 border-amber-700 rounded-2xl p-6 mb-8 text-center">
              <Building2 size={40} className="mx-auto mb-3 text-amber-400" />
              <h1 className="text-2xl font-black text-white mb-2">
                Booking Received!
              </h1>
              <p className="text-[#A6A8AB]">
                Your slot is reserved. Complete your bank transfer to confirm the booking.
              </p>
            </div>
          ) : verifying ? (
            <div className="bg-[#252524] border-2 border-[#3a3a38] rounded-2xl p-6 mb-8 text-center">
              <RefreshCw size={40} className="mx-auto mb-3 text-[#FEF300] animate-spin" />
              <h1 className="text-2xl font-black text-white mb-2">
                Confirming Payment…
              </h1>
              <p className="text-[#A6A8AB]">Please wait while we verify your payment.</p>
            </div>
          ) : stripeVerified === false ? (
            <div className="bg-red-950/40 border-2 border-red-700 rounded-2xl p-6 mb-8 text-center">
              <AlertCircle size={40} className="mx-auto mb-3 text-red-400" />
              <h1 className="text-2xl font-black text-red-400 mb-2">Payment Issue</h1>
              <p className="text-[#A6A8AB]">
                We couldn&apos;t verify your payment. Please contact us with your reference{" "}
                <strong className="text-white">{bookingRef}</strong>.
              </p>
            </div>
          ) : (
            <div className="bg-green-950/40 border-2 border-green-700 rounded-2xl p-6 mb-8 text-center">
              <CheckCircle2 size={48} className="mx-auto mb-3 text-green-400" />
              <h1 className="text-2xl font-black text-white mb-2">
                Booking Confirmed!
              </h1>
              <p className="text-[#A6A8AB]">
                Your booking is confirmed and payment received. We&apos;ll see you there!
              </p>
            </div>
          )}

          {/* Booking reference */}
          <div className="bg-[#252524] rounded-2xl p-6 border border-[#3a3a38] mb-5">
            <h2 className="font-black text-[#FEF300] mb-4">Booking Reference</h2>
            <div className="flex items-center justify-between bg-[#1E1E1C] rounded-xl px-4 py-3 border border-[#3a3a38]">
              <div>
                <div className="text-xs text-[#A6A8AB] mb-0.5">Reference Number</div>
                <div className="font-black text-xl text-[#FEF300] font-mono tracking-wider">
                  {bookingRef || "—"}
                </div>
              </div>
              {bookingRef && (
                <button
                  onClick={() => copyToClipboard(bookingRef, "ref")}
                  className="p-2 rounded-lg hover:bg-[#3a3a38] transition-colors text-[#666] hover:text-[#A6A8AB]"
                >
                  {copied === "ref" ? (
                    <CheckCircle2 size={18} className="text-green-400" />
                  ) : (
                    <Copy size={18} />
                  )}
                </button>
              )}
            </div>
            <p className="text-xs text-[#666] mt-2 flex items-center gap-1">
              <Mail size={12} />
              A confirmation email has been sent to you.
            </p>
          </div>

          {/* Bank transfer details */}
          {isBankTransfer && (
            <div className="bg-[#252524] rounded-2xl p-6 border border-[#3a3a38] mb-5">
              <h2 className="font-black text-[#FEF300] mb-2 flex items-center gap-2">
                <Building2 size={18} />
                Bank Transfer Details
              </h2>
              <p className="text-sm text-[#A6A8AB] mb-4">
                Please transfer payment using the details below. Use your booking reference as the payment reference.
              </p>
              <div className="space-y-2.5">
                {[
                  { label: "Account Name", value: process.env.NEXT_PUBLIC_BANK_ACCOUNT_NAME ?? "Wildcats Arena Nottingham", field: "name" },
                  { label: "Sort Code", value: "12-34-56", field: "sort" },
                  { label: "Account Number", value: "12345678", field: "acc" },
                  { label: "Reference", value: bookingRef, field: "ref2" },
                ].map(({ label, value, field }) => (
                  <div key={field} className="flex items-center justify-between bg-[#1E1E1C] rounded-xl px-4 py-3 border border-[#3a3a38]">
                    <div>
                      <div className="text-xs text-[#A6A8AB]">{label}</div>
                      <div className="font-bold text-white font-mono">{value}</div>
                    </div>
                    <button
                      onClick={() => copyToClipboard(value, field)}
                      className="p-2 rounded-lg hover:bg-[#3a3a38] transition-colors text-[#666] hover:text-[#A6A8AB]"
                    >
                      {copied === field ? (
                        <CheckCircle2 size={16} className="text-green-400" />
                      ) : (
                        <Copy size={16} />
                      )}
                    </button>
                  </div>
                ))}
              </div>
              <div className="mt-4 bg-amber-950/40 border border-amber-700 rounded-xl p-3 text-xs text-amber-400">
                ⚠️ Your slot is reserved for 48 hours pending payment. Please transfer promptly to secure your booking.
              </div>
            </div>
          )}

          {/* What to bring / next steps */}
          <div className="bg-[#252524] rounded-2xl p-6 border border-[#3a3a38] mb-5">
            <h2 className="font-black text-[#FEF300] mb-4">What&apos;s Next?</h2>
            <div className="space-y-3">
              {[
                {
                  icon: <Mail size={18} className="text-[#FEF300]" />,
                  text: "Check your email for booking confirmation.",
                },
                {
                  icon: <MapPin size={18} className="text-[#FEF300]" />,
                  text: `Arrive at ${VENUE_INFO.address}.`,
                },
                {
                  icon: <Clock size={18} className="text-[#FEF300]" />,
                  text: "Please arrive 5 minutes before your session start time.",
                },
                {
                  icon: isBankTransfer ? (
                    <Building2 size={18} className="text-amber-400" />
                  ) : (
                    <CreditCard size={18} className="text-green-400" />
                  ),
                  text: isBankTransfer
                    ? "Complete your bank transfer to confirm the booking."
                    : "Payment received. Your slot is confirmed.",
                },
              ].map(({ icon, text }, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#1E1E1C] border border-[#3a3a38] flex items-center justify-center flex-shrink-0">
                    {icon}
                  </div>
                  <p className="text-sm text-[#A6A8AB] mt-1.5">{text}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Contact */}
          <div className="bg-[#252524] border border-[#FEF300]/20 rounded-2xl p-6 text-white mb-5">
            <h2 className="font-black mb-3 text-[#FEF300]">Need Help?</h2>
            <div className="space-y-1.5 text-sm text-[#A6A8AB]">
              <p>
                📞{" "}
                <a href={`tel:${VENUE_INFO.phone}`} className="hover:text-[#FEF300] transition-colors">
                  {VENUE_INFO.phone}
                </a>
              </p>
              <p>
                ✉️{" "}
                <a href={`mailto:${VENUE_INFO.email}`} className="hover:text-[#FEF300] transition-colors">
                  {VENUE_INFO.email}
                </a>
              </p>
              <p className="text-[#555] text-xs mt-2">
                For cancellations, please notify us at least 24 hours in advance.
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              href="/"
              className="flex-1 flex items-center justify-center gap-2 bg-[#252524] border-2 border-[#3a3a38] text-[#A6A8AB] font-bold py-3.5 rounded-xl hover:border-[#FEF300] hover:text-[#FEF300] transition-colors"
            >
              <Home size={16} />
              Back to Home
            </Link>
            <Link
              href="/book"
              className="flex-1 flex items-center justify-center gap-2 bg-[#FEF300] text-[#1E1E1C] font-bold py-3.5 rounded-xl hover:bg-[#ccc200] transition-all"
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
