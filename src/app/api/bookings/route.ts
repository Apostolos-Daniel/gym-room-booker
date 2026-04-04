import { NextRequest, NextResponse } from "next/server";
import { buildBookingDetails } from "@/lib/bookings";
import { getAvailableSlots, createCalendarEvent } from "@/lib/google-calendar";
import { createPaymentIntent, getBankTransferDetails } from "@/lib/payments";
import { sendBookingConfirmationEmail, sendStaffNotificationEmail } from "@/lib/email";
import { CreateBookingRequest } from "@/lib/types";

export async function POST(request: NextRequest) {
  let body: CreateBookingRequest;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  // Validate required fields
  const required: (keyof CreateBookingRequest)[] = [
    "roomId",
    "startTime",
    "endTime",
    "customerName",
    "customerEmail",
    "customerPhone",
    "paymentMethod",
  ];
  for (const field of required) {
    if (!body[field]) {
      return NextResponse.json(
        { error: `Missing required field: ${field}` },
        { status: 400 }
      );
    }
  }

  if (!["stripe", "bank_transfer"].includes(body.paymentMethod)) {
    return NextResponse.json(
      { error: "paymentMethod must be 'stripe' or 'bank_transfer'" },
      { status: 400 }
    );
  }

  // Validate email format
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.customerEmail)) {
    return NextResponse.json({ error: "Invalid email address" }, { status: 400 });
  }

  try {
    // Check slot is still available
    const date = body.startTime.substring(0, 10);
    const slots = await getAvailableSlots(date, body.roomId);
    const requestedStart = new Date(body.startTime).getTime();
    const requestedEnd = new Date(body.endTime).getTime();

    const slotAvailable = slots.some(
      (slot) =>
        slot.available &&
        new Date(slot.startTime).getTime() === requestedStart
    );

    if (!slotAvailable) {
      return NextResponse.json(
        { error: "This time slot is no longer available" },
        { status: 409 }
      );
    }

    // Build booking details
    const booking = buildBookingDetails(body);

    if (body.paymentMethod === "stripe") {
      // Create payment intent first — don't create calendar event yet
      const { clientSecret } = await createPaymentIntent(booking);

      // Store pending booking in calendar with yellow color (awaiting payment)
      booking.paymentStatus = "pending";
      const calendarEventId = await createCalendarEvent(booking);

      return NextResponse.json({
        success: true,
        bookingId: booking.id,
        bookingReference: booking.bookingReference,
        calendarEventId,
        paymentIntent: {
          clientSecret,
          amount: booking.totalPrice,
        },
      });
    } else {
      // Bank transfer — create calendar event immediately (pending transfer)
      booking.paymentStatus = "awaiting_transfer";
      const calendarEventId = await createCalendarEvent(booking);

      const bankDetails = getBankTransferDetails(
        booking.bookingReference!,
        booking.totalPrice
      );

      // Send confirmation emails
      await Promise.allSettled([
        sendBookingConfirmationEmail(booking, bankDetails),
        sendStaffNotificationEmail(booking),
      ]);

      return NextResponse.json({
        success: true,
        bookingId: booking.id,
        bookingReference: booking.bookingReference,
        calendarEventId,
        bankDetails,
      });
    }
  } catch (error) {
    console.error("Booking error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Booking failed" },
      { status: 500 }
    );
  }
}
