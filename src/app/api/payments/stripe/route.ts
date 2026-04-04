import { NextRequest, NextResponse } from "next/server";
import { getPaymentIntent } from "@/lib/payments";
import { updateEventPaymentStatus } from "@/lib/google-calendar";

export async function POST(request: NextRequest) {
  let body: { paymentIntentId: string; calendarEventId?: string };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!body.paymentIntentId) {
    return NextResponse.json(
      { error: "paymentIntentId is required" },
      { status: 400 }
    );
  }

  try {
    const paymentIntent = await getPaymentIntent(body.paymentIntentId);

    if (paymentIntent.status === "succeeded") {
      // Update calendar event to green (paid)
      if (body.calendarEventId) {
        await updateEventPaymentStatus(body.calendarEventId, "paid");
      }

      return NextResponse.json({
        success: true,
        status: "paid",
        bookingReference: paymentIntent.metadata?.bookingReference,
      });
    }

    return NextResponse.json({
      success: false,
      status: paymentIntent.status,
    });
  } catch (error) {
    console.error("Payment verification error:", error);
    return NextResponse.json(
      { error: "Failed to verify payment" },
      { status: 500 }
    );
  }
}
