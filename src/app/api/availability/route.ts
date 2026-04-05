import { NextRequest, NextResponse } from "next/server";
import { getAvailableSlots } from "@/lib/google-calendar";
import { getRooms, getOpeningHours } from "@/lib/notion";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const date = searchParams.get("date");
  const roomId = searchParams.get("roomId");

  if (!date) {
    return NextResponse.json({ error: "date is required" }, { status: 400 });
  }

  // Validate date format
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json(
      { error: "Invalid date format. Use YYYY-MM-DD" },
      { status: 400 }
    );
  }

  // Validate date is not in the past
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const requested = new Date(date + "T00:00:00");
  if (requested < today) {
    return NextResponse.json(
      { error: "Cannot check availability for past dates" },
      { status: 400 }
    );
  }

  const [rooms, openingHours] = await Promise.all([getRooms(), getOpeningHours()]);

  // Validate room if provided
  if (roomId && !rooms.find((r) => r.id === roomId)) {
    return NextResponse.json({ error: "Unknown room" }, { status: 400 });
  }

  try {
    if (roomId) {
      const slots = await getAvailableSlots(date, roomId, openingHours);
      return NextResponse.json({ date, roomId, slots });
    }

    // Return availability for all rooms
    const allRoomsAvailability = await Promise.all(
      rooms.map(async (room) => ({
        roomId: room.id,
        roomName: room.name,
        slots: await getAvailableSlots(date, room.id, openingHours),
      }))
    );

    return NextResponse.json({ date, rooms: allRoomsAvailability });
  } catch (error) {
    console.error("Availability error:", error);
    return NextResponse.json(
      { error: "Failed to fetch availability" },
      { status: 500 }
    );
  }
}
