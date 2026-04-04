import Stripe from "stripe";
import { BookingDetails } from "./types";

let stripeInstance: Stripe | null = null;

function getStripe(): Stripe {
  if (!stripeInstance) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) throw new Error("STRIPE_SECRET_KEY not set");
    stripeInstance = new Stripe(key, { apiVersion: "2025-03-31.basil" });
  }
  return stripeInstance;
}

/**
 * Creates a Stripe PaymentIntent for a booking.
 */
export async function createPaymentIntent(
  booking: BookingDetails
): Promise<{ clientSecret: string; paymentIntentId: string }> {
  const stripe = getStripe();

  const paymentIntent = await stripe.paymentIntents.create({
    amount: Math.round(booking.totalPrice * 100), // pence
    currency: "gbp",
    metadata: {
      bookingReference: booking.bookingReference ?? "",
      roomId: booking.roomId,
      customerEmail: booking.customerEmail,
      customerName: booking.customerName,
      startTime: booking.startTime,
      endTime: booking.endTime,
    },
    description: `Wildcats Arena – ${booking.roomName} booking (${booking.bookingReference})`,
    receipt_email: booking.customerEmail,
  });

  return {
    clientSecret: paymentIntent.client_secret!,
    paymentIntentId: paymentIntent.id,
  };
}

/**
 * Retrieves a PaymentIntent to verify payment status.
 */
export async function getPaymentIntent(
  paymentIntentId: string
): Promise<Stripe.PaymentIntent> {
  const stripe = getStripe();
  return stripe.paymentIntents.retrieve(paymentIntentId);
}

/**
 * Constructs and verifies a Stripe webhook event.
 */
export async function constructWebhookEvent(
  payload: string,
  signature: string
): Promise<Stripe.Event> {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) throw new Error("STRIPE_WEBHOOK_SECRET not set");
  return stripe.webhooks.constructEvent(payload, signature, secret);
}

/**
 * Returns bank transfer details for manual payment.
 */
export function getBankTransferDetails(bookingReference: string, amount: number) {
  return {
    accountName: process.env.BANK_ACCOUNT_NAME ?? "Wildcats Arena Nottingham",
    sortCode: process.env.BANK_SORT_CODE ?? "12-34-56",
    accountNumber: process.env.BANK_ACCOUNT_NUMBER ?? "12345678",
    reference: bookingReference,
    amount,
    instructions: [
      `Please use your booking reference (${bookingReference}) as the payment reference.`,
      "Your booking will be confirmed once payment is received (usually within 1-2 business days).",
      "You will receive a confirmation email once payment has cleared.",
    ],
  };
}
