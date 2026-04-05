import { google } from "googleapis";
import { format, addHours, parseISO, startOfDay, endOfDay } from "date-fns";
import { OPENING_HOURS, ROOM_MAP, SLOT_DURATION_HOURS } from "./constants";
import type { OpeningHoursMap } from "./notion";
import { BookingDetails, TimeSlot } from "./types";

const DAYS = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
] as const;

function getGoogleAuth() {
  const privateKey = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n");
  const clientEmail = process.env.GOOGLE_CLIENT_EMAIL;

  if (!privateKey || !clientEmail) {
    throw new Error("Missing Google Calendar credentials in environment variables");
  }

  const jwt = new google.auth.JWT();
  jwt.email = clientEmail;
  jwt.key = privateKey;
  jwt.scopes = ["https://www.googleapis.com/auth/calendar"];
  return jwt;
}

function getCalendar() {
  const auth = getGoogleAuth();
  return google.calendar({ version: "v3", auth });
}

function getCalendarId(): string {
  const id = process.env.GOOGLE_CALENDAR_ID;
  if (!id) throw new Error("GOOGLE_CALENDAR_ID not set");
  return id;
}

/**
 * Generates all possible time slots for a given date and room,
 * based on opening hours and slot duration.
 */
function generateSlots(date: string, roomId: string, openingHours: OpeningHoursMap = OPENING_HOURS): TimeSlot[] {
  const dayIndex = new Date(date + "T12:00:00").getDay();
  const dayName = DAYS[dayIndex];
  const hours = openingHours[dayName];

  if (!hours) return [];

  const slots: TimeSlot[] = [];
  const [openHour, openMin] = hours.open.split(":").map(Number);
  const [closeHour, closeMin] = hours.close.split(":").map(Number);

  const openMinutes = openHour * 60 + openMin;
  const closeMinutes = closeHour * 60 + closeMin;

  for (
    let start = openMinutes;
    start + SLOT_DURATION_HOURS * 60 <= closeMinutes;
    start += SLOT_DURATION_HOURS * 60
  ) {
    const startHour = Math.floor(start / 60);
    const startMin = start % 60;
    const endHour = Math.floor((start + SLOT_DURATION_HOURS * 60) / 60);
    const endMin = (start + SLOT_DURATION_HOURS * 60) % 60;

    const startTime = `${date}T${String(startHour).padStart(2, "0")}:${String(startMin).padStart(2, "0")}:00`;
    const endTime = `${date}T${String(endHour).padStart(2, "0")}:${String(endMin).padStart(2, "0")}:00`;

    slots.push({ startTime, endTime, available: true, roomId });
  }

  return slots;
}

/**
 * Fetch all booked events from Google Calendar for a given date and optional room.
 */
async function getBookedSlots(
  date: string,
  roomId?: string
): Promise<{ startTime: string; endTime: string; roomId: string }[]> {
  const calendar = getCalendar();
  const calendarId = getCalendarId();

  const dayStart = new Date(date + "T00:00:00").toISOString();
  const dayEnd = new Date(date + "T23:59:59").toISOString();

  const response = await calendar.events.list({
    calendarId,
    timeMin: dayStart,
    timeMax: dayEnd,
    singleEvents: true,
    orderBy: "startTime",
  });

  const events = response.data.items || [];

  return events
    .filter((event) => {
      if (!event.start?.dateTime || !event.end?.dateTime) return false;
      // Each event title includes the room ID: "BOOKING:room-id:..."
      if (roomId) {
        return event.summary?.includes(`ROOM:${roomId}`) ?? false;
      }
      return true;
    })
    .map((event) => {
      const summaryMatch = event.summary?.match(/ROOM:([^\s|]+)/);
      return {
        startTime: event.start!.dateTime!,
        endTime: event.end!.dateTime!,
        roomId: summaryMatch?.[1] ?? roomId ?? "unknown",
      };
    });
}

/**
 * Returns available time slots for a given date and room.
 */
export async function getAvailableSlots(
  date: string,
  roomId: string,
  openingHours: OpeningHoursMap = OPENING_HOURS
): Promise<TimeSlot[]> {
  const allSlots = generateSlots(date, roomId, openingHours);
  if (allSlots.length === 0) return [];

  const bookedSlots = await getBookedSlots(date, roomId);

  return allSlots.map((slot) => {
    const isBooked = bookedSlots.some((booked) => {
      const slotStart = new Date(slot.startTime).getTime();
      const slotEnd = new Date(slot.endTime).getTime();
      const bookedStart = new Date(booked.startTime).getTime();
      const bookedEnd = new Date(booked.endTime).getTime();
      // Overlap check
      return slotStart < bookedEnd && slotEnd > bookedStart;
    });

    return { ...slot, available: !isBooked };
  });
}

/**
 * Creates a Google Calendar event for a confirmed booking.
 */
export async function createCalendarEvent(
  booking: BookingDetails
): Promise<string> {
  const calendar = getCalendar();
  const calendarId = getCalendarId();
  const room = ROOM_MAP[booking.roomId];

  const event = {
    summary: `ROOM:${booking.roomId} | ${booking.customerName} | Ref: ${booking.bookingReference}`,
    description: [
      `Booking Reference: ${booking.bookingReference}`,
      `Room: ${room?.name ?? booking.roomId}`,
      `Customer: ${booking.customerName}`,
      `Email: ${booking.customerEmail}`,
      `Phone: ${booking.customerPhone}`,
      `Purpose: ${booking.purpose ?? "General use"}`,
      `Payment: ${booking.paymentMethod === "stripe" ? "Card (Stripe)" : "Bank Transfer"}`,
      `Total: £${booking.totalPrice.toFixed(2)}`,
    ].join("\n"),
    start: {
      dateTime: booking.startTime,
      timeZone: "Europe/London",
    },
    end: {
      dateTime: booking.endTime,
      timeZone: "Europe/London",
    },
    colorId: booking.paymentStatus === "paid" ? "2" : "5", // green or yellow
    extendedProperties: {
      private: {
        bookingId: booking.id ?? "",
        roomId: booking.roomId,
        customerEmail: booking.customerEmail,
        paymentStatus: booking.paymentStatus,
        bookingReference: booking.bookingReference ?? "",
      },
    },
  };

  const response = await calendar.events.insert({
    calendarId,
    requestBody: event,
  });

  return response.data.id ?? "";
}

/**
 * Updates a calendar event's color/status when payment is confirmed.
 */
export async function updateEventPaymentStatus(
  calendarEventId: string,
  paymentStatus: "paid" | "awaiting_transfer"
): Promise<void> {
  const calendar = getCalendar();
  const calendarId = getCalendarId();

  await calendar.events.patch({
    calendarId,
    eventId: calendarEventId,
    requestBody: {
      colorId: paymentStatus === "paid" ? "2" : "5",
      extendedProperties: {
        private: { paymentStatus },
      },
    },
  });
}
