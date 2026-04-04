import { NextRequest, NextResponse } from "next/server";
import { constructWebhookEvent } from "@/lib/payments";
import { updateEventPaymentStatus } from "@/lib/google-calendar";

export async function POST(request: NextRequest) {
  const body = await request.text();
  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  let event;
  try {
    event = await constructWebhookEvent(body, signature);
  } catch (error) {
    console.error("Webhook signature verification failed:", error);
    return NextResponse.json(
      { error: "Invalid webhook signature" },
      { status: 400 }
    );
  }

  if (event.type === "payment_intent.succeeded") {
    const paymentIntent = event.data.object;
    const calendarEventId = paymentIntent.metadata?.calendarEventId;

    if (calendarEventId) {
      try {
        await updateEventPaymentStatus(calendarEventId, "paid");
      } catch (error) {
        console.error("Failed to update calendar event:", error);
      }
    }
  }

  return NextResponse.json({ received: true });
}
