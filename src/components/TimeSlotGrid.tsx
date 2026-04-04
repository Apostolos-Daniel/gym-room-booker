"use client";

import { format, parseISO } from "date-fns";
import { TimeSlot } from "@/lib/types";
import { Clock } from "lucide-react";

type Props = {
  slots: TimeSlot[];
  selectedSlot: TimeSlot | null;
  onSelect: (slot: TimeSlot) => void;
  loading?: boolean;
};

export default function TimeSlotGrid({ slots, selectedSlot, onSelect, loading }: Props) {
  if (loading) {
    return (
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="h-14 rounded-lg bg-gray-200 animate-pulse" />
        ))}
      </div>
    );
  }

  if (slots.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <Clock size={32} className="mx-auto mb-2 text-gray-300" />
        <p className="font-medium">No slots available</p>
        <p className="text-sm">The venue is closed on this day, or no slots are configured.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
      {slots.map((slot) => {
        const isSelected =
          selectedSlot?.startTime === slot.startTime &&
          selectedSlot?.roomId === slot.roomId;
        const startLabel = format(parseISO(slot.startTime), "h:mm a");
        const endLabel = format(parseISO(slot.endTime), "h:mm a");

        return (
          <button
            key={slot.startTime}
            disabled={!slot.available}
            onClick={() => slot.available && onSelect(slot)}
            title={`${startLabel} – ${endLabel}`}
            className={`
              relative rounded-xl p-2.5 text-center border-2 transition-all duration-150 text-sm font-medium
              ${
                isSelected
                  ? "bg-[#4B2D83] border-[#F5A623] text-white shadow-lg scale-105"
                  : slot.available
                  ? "bg-green-50 border-green-400 text-green-800 hover:bg-green-100 hover:scale-105 cursor-pointer"
                  : "bg-red-50 border-red-300 text-red-400 cursor-not-allowed opacity-60"
              }
            `}
          >
            <div className="text-xs font-bold">{startLabel}</div>
            <div className={`text-[10px] mt-0.5 ${isSelected ? "text-yellow-300" : slot.available ? "text-green-600" : "text-red-400"}`}>
              {slot.available ? (isSelected ? "Selected" : "Available") : "Booked"}
            </div>
          </button>
        );
      })}
    </div>
  );
}
