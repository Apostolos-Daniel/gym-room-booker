import nodemailer from "nodemailer";
import { BookingDetails } from "./types";
import { ROOM_MAP, VENUE_INFO } from "./constants";
import { format } from "date-fns";

function getTransporter() {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST ?? "smtp.gmail.com",
    port: Number(process.env.EMAIL_PORT ?? 587),
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
}

function formatBookingDate(isoString: string): string {
  return format(new Date(isoString), "EEEE d MMMM yyyy");
}

function formatTime(isoString: string): string {
  return format(new Date(isoString), "h:mm a");
}

/**
 * Sends booking confirmation email to the customer.
 */
export async function sendBookingConfirmationEmail(
  booking: BookingDetails,
  bankDetails?: {
    accountName: string;
    sortCode: string;
    accountNumber: string;
    reference: string;
    amount: number;
  }
): Promise<void> {
  const transporter = getTransporter();
  const room = ROOM_MAP[booking.roomId];

  const isBankTransfer = booking.paymentMethod === "bank_transfer";

  const paymentSection = isBankTransfer && bankDetails
    ? `
      <div style="background:#fff8e8;border:1px solid #F5A623;border-radius:8px;padding:20px;margin:20px 0;">
        <h3 style="color:#4B2D83;margin-top:0;">Bank Transfer Details</h3>
        <p style="margin:4px 0;"><strong>Account Name:</strong> ${bankDetails.accountName}</p>
        <p style="margin:4px 0;"><strong>Sort Code:</strong> ${bankDetails.sortCode}</p>
        <p style="margin:4px 0;"><strong>Account Number:</strong> ${bankDetails.accountNumber}</p>
        <p style="margin:4px 0;"><strong>Reference:</strong> <span style="color:#4B2D83;font-weight:bold;">${bankDetails.reference}</span></p>
        <p style="margin:4px 0;"><strong>Amount:</strong> £${bankDetails.amount.toFixed(2)}</p>
        <p style="margin-top:12px;color:#666;font-size:14px;">
          Please use your booking reference as the payment reference.<br/>
          Your booking will be confirmed once payment is received.
        </p>
      </div>
    `
    : `<p style="color:#15803d;font-weight:bold;">✓ Payment received. Your booking is confirmed.</p>`;

  const html = `
    <!DOCTYPE html>
    <html>
    <head><meta charset="utf-8"/></head>
    <body style="font-family:Arial,sans-serif;background:#f8f7ff;margin:0;padding:0;">
      <div style="max-width:600px;margin:40px auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.1);">

        <!-- Header -->
        <div style="background:linear-gradient(135deg,#4B2D83,#1a1a2e);padding:32px 24px;text-align:center;">
          <h1 style="color:#F5A623;margin:0;font-size:28px;letter-spacing:2px;">WILDCATS ARENA</h1>
          <p style="color:#fff;margin:8px 0 0;font-size:14px;">Nottingham</p>
        </div>

        <!-- Body -->
        <div style="padding:32px 24px;">
          <h2 style="color:#4B2D83;margin-top:0;">
            ${isBankTransfer ? "Booking Received" : "Booking Confirmed"} 🎉
          </h2>
          <p style="color:#444;">Hi ${booking.customerName},</p>
          <p style="color:#444;">
            ${isBankTransfer
              ? "Thank you for your booking request. To complete your booking, please make a bank transfer using the details below."
              : "Your room booking at Wildcats Arena has been confirmed. We look forward to seeing you!"}
          </p>

          <!-- Booking Summary -->
          <div style="background:#f8f7ff;border-radius:8px;padding:20px;margin:20px 0;">
            <h3 style="color:#4B2D83;margin-top:0;border-bottom:2px solid #F5A623;padding-bottom:8px;">Booking Summary</h3>
            <table style="width:100%;border-collapse:collapse;">
              <tr><td style="padding:6px 0;color:#666;width:40%;">Reference</td><td style="padding:6px 0;font-weight:bold;color:#4B2D83;">${booking.bookingReference}</td></tr>
              <tr><td style="padding:6px 0;color:#666;">Room</td><td style="padding:6px 0;font-weight:bold;">${room?.name ?? booking.roomName}</td></tr>
              <tr><td style="padding:6px 0;color:#666;">Date</td><td style="padding:6px 0;font-weight:bold;">${formatBookingDate(booking.startTime)}</td></tr>
              <tr><td style="padding:6px 0;color:#666;">Time</td><td style="padding:6px 0;font-weight:bold;">${formatTime(booking.startTime)} – ${formatTime(booking.endTime)}</td></tr>
              <tr><td style="padding:6px 0;color:#666;">Duration</td><td style="padding:6px 0;font-weight:bold;">${booking.durationHours} hour${booking.durationHours !== 1 ? "s" : ""}</td></tr>
              <tr><td style="padding:6px 0;color:#666;">Total</td><td style="padding:6px 0;font-weight:bold;font-size:18px;color:#4B2D83;">£${booking.totalPrice.toFixed(2)}</td></tr>
            </table>
          </div>

          ${paymentSection}

          <!-- Venue Info -->
          <div style="border-top:1px solid #eee;margin-top:24px;padding-top:20px;">
            <h3 style="color:#4B2D83;margin-top:0;">Venue</h3>
            <p style="color:#444;margin:4px 0;">${VENUE_INFO.address}</p>
            <p style="color:#444;margin:4px 0;">Tel: ${VENUE_INFO.phone}</p>
            <p style="color:#444;margin:4px 0;">Email: ${VENUE_INFO.email}</p>
          </div>

          <p style="color:#888;font-size:13px;margin-top:24px;">
            If you need to cancel or amend your booking, please contact us at least 24 hours in advance.
          </p>
        </div>

        <!-- Footer -->
        <div style="background:#1a1a2e;padding:16px 24px;text-align:center;">
          <p style="color:#888;margin:0;font-size:12px;">
            © ${new Date().getFullYear()} Wildcats Arena Nottingham. All rights reserved.
          </p>
        </div>
      </div>
    </body>
    </html>
  `;

  await transporter.sendMail({
    from: `Wildcats Arena <${process.env.EMAIL_FROM ?? "bookings@wildcatsarena.co.uk"}>`,
    to: booking.customerEmail,
    subject: `${isBankTransfer ? "Booking Received" : "Booking Confirmed"} – ${booking.bookingReference} – Wildcats Arena`,
    html,
  });
}

/**
 * Sends an internal notification email to the venue staff.
 */
export async function sendStaffNotificationEmail(
  booking: BookingDetails
): Promise<void> {
  const transporter = getTransporter();
  const room = ROOM_MAP[booking.roomId];

  const html = `
    <h2>New Booking – ${booking.bookingReference}</h2>
    <p><strong>Room:</strong> ${room?.name ?? booking.roomName}</p>
    <p><strong>Date:</strong> ${formatBookingDate(booking.startTime)}</p>
    <p><strong>Time:</strong> ${formatTime(booking.startTime)} – ${formatTime(booking.endTime)}</p>
    <p><strong>Customer:</strong> ${booking.customerName}</p>
    <p><strong>Email:</strong> ${booking.customerEmail}</p>
    <p><strong>Phone:</strong> ${booking.customerPhone}</p>
    <p><strong>Purpose:</strong> ${booking.purpose ?? "Not specified"}</p>
    <p><strong>Payment:</strong> ${booking.paymentMethod === "stripe" ? "Card (Stripe)" : "Bank Transfer"}</p>
    <p><strong>Status:</strong> ${booking.paymentStatus}</p>
    <p><strong>Total:</strong> £${booking.totalPrice.toFixed(2)}</p>
  `;

  await transporter.sendMail({
    from: `Wildcats Arena <${process.env.EMAIL_FROM ?? "bookings@wildcatsarena.co.uk"}>`,
    to: process.env.EMAIL_USER ?? "",
    subject: `New Booking: ${booking.bookingReference} – ${room?.name ?? booking.roomName}`,
    html,
  });
}
