"use client";

import { useState } from "react";
import {
  format,
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  isBefore,
  startOfDay,
  addDays,
} from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { MAX_ADVANCE_BOOKING_DAYS } from "@/lib/constants";

type Props = {
  selectedDate: Date | null;
  onSelect: (date: Date) => void;
};

export default function DatePicker({ selectedDate, onSelect }: Props) {
  const [viewMonth, setViewMonth] = useState(new Date());

  const today = startOfDay(new Date());
  const maxDate = addDays(today, MAX_ADVANCE_BOOKING_DAYS);

  const monthStart = startOfMonth(viewMonth);
  const monthEnd = endOfMonth(viewMonth);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  // Pad start of calendar to Monday
  const startPad = (monthStart.getDay() + 6) % 7; // 0=Mon
  const paddedDays: (Date | null)[] = [
    ...Array(startPad).fill(null),
    ...days,
  ];

  const canGoBack = !isBefore(
    startOfMonth(viewMonth),
    startOfMonth(today)
  ) && !isSameMonth(viewMonth, today);

  const canGoForward = isBefore(startOfMonth(viewMonth), startOfMonth(maxDate));

  return (
    <div className="bg-[#1E1E1C] rounded-2xl border border-[#3a3a38] p-4 select-none">
      {/* Month header */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => setViewMonth(subMonths(viewMonth, 1))}
          disabled={!canGoBack}
          className="p-1.5 rounded-lg hover:bg-[#3a3a38] disabled:opacity-30 disabled:cursor-not-allowed transition-colors text-[#A6A8AB]"
        >
          <ChevronLeft size={18} />
        </button>
        <span className="font-bold text-[#FEF300]">
          {format(viewMonth, "MMMM yyyy")}
        </span>
        <button
          onClick={() => setViewMonth(addMonths(viewMonth, 1))}
          disabled={!canGoForward}
          className="p-1.5 rounded-lg hover:bg-[#3a3a38] disabled:opacity-30 disabled:cursor-not-allowed transition-colors text-[#A6A8AB]"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      {/* Day labels */}
      <div className="grid grid-cols-7 mb-1">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
          <div key={d} className="text-center text-xs font-semibold text-[#666] py-1">
            {d}
          </div>
        ))}
      </div>

      {/* Days grid */}
      <div className="grid grid-cols-7 gap-0.5">
        {paddedDays.map((day, i) => {
          if (!day) {
            return <div key={`pad-${i}`} />;
          }

          const isPast = isBefore(startOfDay(day), today);
          const isTooFar = isBefore(maxDate, startOfDay(day));
          const isDisabled = isPast || isTooFar;
          const isSelected = selectedDate && isSameDay(day, selectedDate);
          const isToday = isSameDay(day, today);

          return (
            <button
              key={day.toISOString()}
              onClick={() => !isDisabled && onSelect(day)}
              disabled={isDisabled}
              className={`
                aspect-square rounded-lg text-sm font-medium transition-all
                ${isSelected ? "bg-[#FEF300] text-[#1E1E1C] shadow-md font-bold" : ""}
                ${isToday && !isSelected ? "border-2 border-[#FEF300] text-[#FEF300] font-bold" : ""}
                ${!isDisabled && !isSelected ? "hover:bg-[#2a2a1a] hover:text-[#FEF300] cursor-pointer text-white" : ""}
                ${isDisabled ? "text-[#444] cursor-not-allowed" : ""}
                ${!isSameMonth(day, viewMonth) ? "opacity-30" : ""}
              `}
            >
              {format(day, "d")}
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex items-center justify-center gap-4 text-xs text-[#666]">
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded border-2 border-[#FEF300] inline-block" />
          Today
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded bg-[#FEF300] inline-block" />
          Selected
        </span>
      </div>
    </div>
  );
}
