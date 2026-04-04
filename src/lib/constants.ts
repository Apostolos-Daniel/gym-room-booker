import { Room } from "./types";

export const ROOMS: Room[] = [
  {
    id: "main-sports-hall",
    name: "Main Sports Hall",
    description:
      "Our flagship multi-purpose sports hall, perfect for group fitness classes, martial arts, dance, and team sports. Sprung wooden floor for joint protection.",
    capacity: 40,
    pricePerHour: 45,
    features: [
      "Sprung wooden floor",
      "High ceilings (8m)",
      "Mirrored walls",
      "Sound system",
      "Air conditioning",
      "Basketball hoops",
    ],
    imageUrl: "/images/main-hall.jpg",
  },
  {
    id: "training-room-1",
    name: "Training Room 1",
    description:
      "A fully equipped training room ideal for personal training sessions, small group workouts, and strength & conditioning. Features free weights and resistance equipment.",
    capacity: 10,
    pricePerHour: 25,
    features: [
      "Free weights (up to 40kg)",
      "Resistance machines",
      "Cardio equipment",
      "Rubber matting",
      "Mirror wall",
      "Storage lockers",
    ],
    imageUrl: "/images/training-room-1.jpg",
  },
  {
    id: "training-room-2",
    name: "Training Room 2",
    description:
      "A versatile studio room perfect for yoga, pilates, stretching, and mindfulness sessions. Calm atmosphere with natural lighting.",
    capacity: 15,
    pricePerHour: 30,
    features: [
      "Sprung floor",
      "Natural lighting",
      "Yoga mats provided",
      "Balance equipment",
      "Sound system",
      "Calming décor",
    ],
    imageUrl: "/images/training-room-2.jpg",
  },
  {
    id: "boxing-gym",
    name: "Boxing Gym",
    description:
      "Fully equipped boxing and combat sports facility with heavy bags, speed bags, and a full-size ring. Perfect for boxing training and combat sports.",
    capacity: 20,
    pricePerHour: 40,
    features: [
      "Full-size boxing ring",
      "6 heavy bags",
      "Speed bags",
      "Floor-to-ceiling bags",
      "Focus mitts available",
      "Jump ropes",
    ],
    imageUrl: "/images/boxing-gym.jpg",
  },
];

export const ROOM_MAP = Object.fromEntries(ROOMS.map((r) => [r.id, r]));

export const OPENING_HOURS = {
  monday: { open: "06:00", close: "22:00" },
  tuesday: { open: "06:00", close: "22:00" },
  wednesday: { open: "06:00", close: "22:00" },
  thursday: { open: "06:00", close: "22:00" },
  friday: { open: "06:00", close: "21:00" },
  saturday: { open: "08:00", close: "20:00" },
  sunday: { open: "09:00", close: "18:00" },
};

export const SLOT_DURATION_HOURS = 1;

export const BOOKING_DURATIONS = [1, 2, 3, 4];

// Days that are valid for booking (0 = Sunday, 6 = Saturday)
export const OPEN_DAYS = [0, 1, 2, 3, 4, 5, 6];

export const MAX_ADVANCE_BOOKING_DAYS = 60;

export const VENUE_INFO = {
  name: "Wildcats Arena",
  address: "Wildcats Arena, Canal Street, Nottingham, NG1 7EH",
  phone: "0115 123 4567",
  email: "bookings@wildcatsarena.co.uk",
  website: "wildcatsarena.co.uk",
};
