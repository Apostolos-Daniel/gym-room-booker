export type Room = {
  id: string;
  name: string;
  description: string;
  capacity: number;
  pricePerHour: number;
  features: string[];
  imageUrl: string;
};

export type TimeSlot = {
  startTime: string; // ISO datetime string
  endTime: string;   // ISO datetime string
  available: boolean;
  roomId: string;
};

export type BookingDetails = {
  id?: string;
  roomId: string;
  roomName: string;
  date: string;       // YYYY-MM-DD
  startTime: string;  // ISO datetime string
  endTime: string;    // ISO datetime string
  durationHours: number;
  totalPrice: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  purpose?: string;
  paymentMethod: "stripe" | "bank_transfer";
  paymentStatus: "pending" | "paid" | "awaiting_transfer";
  bookingReference?: string;
  createdAt?: string;
};

export type AvailabilityQuery = {
  date: string;  // YYYY-MM-DD
  roomId?: string;
};

export type AvailabilityResponse = {
  date: string;
  slots: TimeSlot[];
};

export type CreateBookingRequest = {
  roomId: string;
  startTime: string;
  endTime: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  purpose?: string;
  paymentMethod: "stripe" | "bank_transfer";
};

export type CreateBookingResponse = {
  success: boolean;
  bookingId?: string;
  bookingReference?: string;
  error?: string;
  paymentIntent?: {
    clientSecret: string;
    amount: number;
  };
  bankDetails?: {
    accountName: string;
    sortCode: string;
    accountNumber: string;
    reference: string;
    amount: number;
  };
};

export type PaymentConfirmRequest = {
  bookingId: string;
  paymentIntentId?: string;
};
