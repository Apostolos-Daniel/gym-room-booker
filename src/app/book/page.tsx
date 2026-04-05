"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { format } from "date-fns";
import { ArrowRight, Info } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BookingSteps from "@/components/BookingSteps";
import DatePicker from "@/components/DatePicker";
import TimeSlotGrid from "@/components/TimeSlotGrid";
import RoomCard from "@/components/RoomCard";
import { BOOKING_DURATIONS } from "@/lib/constants";
import { getRooms } from "@/lib/notion";
import { Room, TimeSlot } from "@/lib/types";

function BookingPageInner({ rooms }: { rooms: Room[] }) {
  const roomMap = Object.fromEntries(rooms.map((r) => [r.id, r]));

  const searchParams = useSearchParams();
  const router = useRouter();

  const preselectedRoomId = searchParams.get("room") ?? "";
  const [selectedRoomId, setSelectedRoomId] = useState(
    roomMap[preselectedRoomId] ? preselectedRoomId : ""
  );
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [durationHours, setDurationHours] = useState(1);
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [slotsError, setSlotsError] = useState("");

  // Fetch slots when date or room changes
  useEffect(() => {
    if (!selectedDate || !selectedRoomId) {
      setSlots([]);
      return;
    }

    const dateStr = format(selectedDate, "yyyy-MM-dd");
    setLoadingSlots(true);
    setSlotsError("");
    setSelectedSlot(null);

    fetch(`/api/availability?date=${dateStr}&roomId=${selectedRoomId}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.error) throw new Error(data.error);
        setSlots(data.slots ?? []);
      })
      .catch((err) => setSlotsError(err.message ?? "Failed to load availability"))
      .finally(() => setLoadingSlots(false));
  }, [selectedDate, selectedRoomId]);

  // Compute end slot based on duration (multi-hour: check slots are all available)
  const endSlot =
    selectedSlot && slots.length > 0
      ? (() => {
          const startIndex = slots.findIndex(
            (s) => s.startTime === selectedSlot.startTime
          );
          const endIndex = startIndex + durationHours - 1;
          if (endIndex >= slots.length) return null;
          // Check all slots in range are available
          for (let i = startIndex; i <= endIndex; i++) {
            if (!slots[i].available) return null;
          }
          return slots[endIndex];
        })()
      : null;

  const canProceed =
    selectedRoomId && selectedDate && selectedSlot && endSlot !== null;

  function handleProceed() {
    if (!canProceed || !selectedSlot || !endSlot) return;
    const params = new URLSearchParams({
      room: selectedRoomId,
      start: selectedSlot.startTime,
      end: endSlot.endTime,
    });
    router.push(`/book/details?${params.toString()}`);
  }

  const selectedRoom = roomMap[selectedRoomId];

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-[#1E1E1C] py-10">
        <div className="max-w-5xl mx-auto px-4">
          <BookingSteps currentStep={1} />

          <h1 className="text-2xl md:text-3xl font-black text-white mb-2">
            Select a Room & Time
          </h1>
          <p className="text-[#A6A8AB] mb-8">
            Choose your room, date, and start time.
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left column */}
            <div className="lg:col-span-2 space-y-6">
              {/* Step 1: Room selection */}
              <div className="bg-[#252524] rounded-2xl p-6 border border-[#3a3a38]">
                <h2 className="font-bold text-[#FEF300] mb-4 flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-[#FEF300] text-[#1E1E1C] text-xs flex items-center justify-center font-bold">
                    1
                  </span>
                  Choose a Room
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {rooms.map((room) => (
                    <button
                      key={room.id}
                      onClick={() => {
                        setSelectedRoomId(room.id);
                        setSelectedSlot(null);
                      }}
                      className={`text-left p-4 rounded-xl border-2 transition-all ${
                        selectedRoomId === room.id
                          ? "border-[#FEF300] bg-[#2a2a1a]"
                          : "border-[#3a3a38] hover:border-[#FEF300]/40 hover:bg-[#2a2a28]"
                      }`}
                    >
                      <div className="font-bold text-sm text-white">{room.name}</div>
                      <div className="text-xs text-[#A6A8AB] mt-0.5">
                        Up to {room.capacity} people · £{room.pricePerHour}/hr
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Step 2: Date selection */}
              <div className="bg-[#252524] rounded-2xl p-6 border border-[#3a3a38]">
                <h2 className="font-bold text-[#FEF300] mb-4 flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-[#FEF300] text-[#1E1E1C] text-xs flex items-center justify-center font-bold">
                    2
                  </span>
                  Choose a Date
                </h2>
                <DatePicker
                  selectedDate={selectedDate}
                  onSelect={(date) => {
                    setSelectedDate(date);
                    setSelectedSlot(null);
                  }}
                />
              </div>

              {/* Step 3: Time slot */}
              <div className="bg-[#252524] rounded-2xl p-6 border border-[#3a3a38]">
                <h2 className="font-bold text-[#FEF300] mb-4 flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-[#FEF300] text-[#1E1E1C] text-xs flex items-center justify-center font-bold">
                    3
                  </span>
                  Choose a Start Time
                </h2>

                {!selectedRoomId || !selectedDate ? (
                  <div className="flex items-center gap-2 text-sm text-[#A6A8AB] py-4">
                    <Info size={16} />
                    Select a room and date to see available times.
                  </div>
                ) : slotsError ? (
                  <div className="text-red-400 text-sm">{slotsError}</div>
                ) : (
                  <TimeSlotGrid
                    slots={slots}
                    selectedSlot={selectedSlot}
                    onSelect={setSelectedSlot}
                    loading={loadingSlots}
                  />
                )}
              </div>

              {/* Step 4: Duration */}
              {selectedSlot && (
                <div className="bg-[#252524] rounded-2xl p-6 border border-[#3a3a38]">
                  <h2 className="font-bold text-[#FEF300] mb-4 flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-[#FEF300] text-[#1E1E1C] text-xs flex items-center justify-center font-bold">
                      4
                    </span>
                    Duration
                  </h2>
                  <div className="flex gap-3 flex-wrap">
                    {BOOKING_DURATIONS.map((hours) => {
                      // Check if all required slots are available
                      const startIndex = slots.findIndex(
                        (s) => s.startTime === selectedSlot.startTime
                      );
                      const available =
                        startIndex !== -1 &&
                        startIndex + hours <= slots.length &&
                        Array.from({ length: hours }, (_, i) => slots[startIndex + i]).every(
                          (s) => s?.available
                        );

                      return (
                        <button
                          key={hours}
                          disabled={!available}
                          onClick={() => setDurationHours(hours)}
                          className={`px-5 py-3 rounded-xl border-2 font-bold text-sm transition-all
                            ${
                              durationHours === hours && available
                                ? "border-[#FEF300] bg-[#FEF300] text-[#1E1E1C]"
                                : available
                                ? "border-[#3a3a38] text-white hover:border-[#FEF300] hover:bg-[#2a2a1a]"
                                : "border-[#2a2a28] text-[#444] cursor-not-allowed"
                            }
                          `}
                        >
                          {hours}h
                          {available && (
                            <span className="block text-xs font-normal opacity-75 mt-0.5">
                              £{selectedRoom ? selectedRoom.pricePerHour * hours : 0}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                  {endSlot === null && selectedSlot && (
                    <p className="text-amber-400 text-xs mt-2 flex items-center gap-1">
                      <Info size={12} />
                      Not enough consecutive slots available. Try a shorter duration.
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Right: Booking summary */}
            <div>
              <div className="bg-[#252524] rounded-2xl p-6 border border-[#3a3a38] sticky top-6">
                <h3 className="font-black text-[#FEF300] mb-4">Booking Summary</h3>

                {!canProceed ? (
                  <p className="text-[#A6A8AB] text-sm">
                    Complete the selections above to see your summary.
                  </p>
                ) : (
                  <>
                    <div className="space-y-3 text-sm mb-6">
                      <div className="flex justify-between">
                        <span className="text-[#A6A8AB]">Room</span>
                        <span className="font-semibold text-white">{selectedRoom?.name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#A6A8AB]">Date</span>
                        <span className="font-semibold text-white">
                          {selectedDate && format(selectedDate, "d MMM yyyy")}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#A6A8AB]">Time</span>
                        <span className="font-semibold text-white">
                          {selectedSlot && format(new Date(selectedSlot.startTime), "h:mm a")}
                          {" – "}
                          {endSlot && format(new Date(endSlot.endTime), "h:mm a")}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#A6A8AB]">Duration</span>
                        <span className="font-semibold text-white">
                          {durationHours} hour{durationHours !== 1 ? "s" : ""}
                        </span>
                      </div>
                      <div className="border-t border-[#3a3a38] pt-3 flex justify-between text-base font-black">
                        <span className="text-white">Total</span>
                        <span className="text-[#FEF300]">
                          £{selectedRoom ? (selectedRoom.pricePerHour * durationHours).toFixed(2) : "0.00"}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={handleProceed}
                      className="w-full bg-[#FEF300] text-[#1E1E1C] font-black py-3.5 rounded-xl hover:bg-[#ccc200] transition-all flex items-center justify-center gap-2 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#FEF300]/20"
                    >
                      Continue
                      <ArrowRight size={18} />
                    </button>
                  </>
                )}

                {/* Mini room info */}
                {selectedRoom && (
                  <div className="mt-4 pt-4 border-t border-[#3a3a38] text-xs text-[#666] space-y-1">
                    <div className="font-semibold text-[#A6A8AB]">{selectedRoom.name}</div>
                    <div>Capacity: up to {selectedRoom.capacity} people</div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

export default async function BookPage() {
  const rooms = await getRooms();
  return (
    <Suspense>
      <BookingPageInner rooms={rooms} />
    </Suspense>
  );
}
