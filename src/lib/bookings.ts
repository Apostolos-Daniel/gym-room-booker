import { v4 as uuidv4 } from "uuid";
import { BookingDetails, CreateBookingRequest } from "./types";
import { ROOM_MAP } from "./constants";
import { differenceInHours, parseISO } from "date-fns";

/**
 * Generates a human-readable booking reference.
 */
export function generateBookingReference(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 5).toUpperCase();
  return `WCA-${timestamp}-${random}`;
}

/**
 * Validates and builds a BookingDetails object from a CreateBookingRequest.
 */
export function buildBookingDetails(
  request: CreateBookingRequest
): BookingDetails {
  const room = ROOM_MAP[request.roomId];
  if (!room) throw new Error(`Unknown room: ${request.roomId}`);

  const start = parseISO(request.startTime);
  const end = parseISO(request.endTime);
  const durationHours = differenceInHours(end, start);

  if (durationHours < 1 || durationHours > 4) {
    throw new Error("Booking duration must be between 1 and 4 hours");
  }

  const totalPrice = room.pricePerHour * durationHours;
  const date = request.startTime.substring(0, 10);

  return {
    id: uuidv4(),
    roomId: request.roomId,
    roomName: room.name,
    date,
    startTime: request.startTime,
    endTime: request.endTime,
    durationHours,
    totalPrice,
    customerName: request.customerName,
    customerEmail: request.customerEmail,
    customerPhone: request.customerPhone,
    purpose: request.purpose,
    paymentMethod: request.paymentMethod,
    paymentStatus: "pending",
    bookingReference: generateBookingReference(),
    createdAt: new Date().toISOString(),
  };
}
