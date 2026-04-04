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
          <div key={i} className="h-14 rounded-lg bg-[#3a3a38] animate-pulse" />
        ))}
      </div>
    );
  }

  if (slots.length === 0) {
    return (
      <div className="text-center py-8 text-[#A6A8AB]">
        <Clock size={32} className="mx-auto mb-2 text-[#555]" />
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
                  ? "bg-[#FEF300] border-[#FEF300] text-[#1E1E1C] shadow-lg scale-105"
                  : slot.available
                  ? "bg-green-950/60 border-green-600 text-green-400 hover:bg-green-900/60 hover:scale-105 cursor-pointer"
                  : "bg-red-950/40 border-red-800 text-red-500 cursor-not-allowed opacity-60"
              }
            `}
          >
            <div className="text-xs font-bold">{startLabel}</div>
            <div className={`text-[10px] mt-0.5 ${isSelected ? "text-[#1E1E1C] font-semibold" : slot.available ? "text-green-500" : "text-red-500"}`}>
              {slot.available ? (isSelected ? "Selected" : "Available") : "Booked"}
            </div>
          </button>
        );
      })}
    </div>
  );
}
