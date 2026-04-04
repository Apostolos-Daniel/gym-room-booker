import Link from "next/link";
import { Users, Clock, Check } from "lucide-react";
import { Room } from "@/lib/types";

type Props = {
  room: Room;
  showBookButton?: boolean;
};

export default function RoomCard({ room, showBookButton = true }: Props) {
  return (
    <div className="bg-[#252524] rounded-2xl overflow-hidden shadow-md hover:shadow-xl hover:shadow-[#FEF300]/10 transition-all duration-300 hover:-translate-y-1 flex flex-col border border-[#3a3a38]">
      {/* Image placeholder with gradient */}
      <div className="h-48 bg-gradient-to-br from-[#1E1E1C] to-[#252524] relative overflow-hidden flex items-end p-4">
        <div className="absolute inset-0 opacity-15"
          style={{
            backgroundImage: "repeating-linear-gradient(45deg, #FEF300 0, #FEF300 1px, transparent 0, transparent 50%)",
            backgroundSize: "20px 20px",
          }}
        />
        <div className="relative z-10">
          <h3 className="text-white font-black text-xl leading-tight">{room.name}</h3>
          <div className="flex items-center gap-3 mt-1 text-[#A6A8AB] text-sm">
            <span className="flex items-center gap-1">
              <Users size={13} />
              Up to {room.capacity}
            </span>
            <span className="flex items-center gap-1">
              <Clock size={13} />
              from £{room.pricePerHour}/hr
            </span>
          </div>
        </div>
      </div>

      <div className="p-5 flex flex-col flex-1">
        <p className="text-[#A6A8AB] text-sm leading-relaxed mb-4">{room.description}</p>

        {/* Features */}
        <ul className="grid grid-cols-2 gap-x-3 gap-y-1.5 mb-5 flex-1">
          {room.features.map((feature) => (
            <li key={feature} className="flex items-center gap-1.5 text-xs text-[#888]">
              <Check size={12} className="text-[#FEF300] flex-shrink-0" />
              {feature}
            </li>
          ))}
        </ul>

        {/* Price badge */}
        <div className="flex items-center justify-between mb-4">
          <span className="bg-[#1E1E1C] border border-[#3a3a38] rounded-lg px-3 py-1.5 text-sm">
            <span className="text-[#FEF300] font-black text-lg">£{room.pricePerHour}</span>
            <span className="text-[#A6A8AB]"> / hour</span>
          </span>
          <span className="text-xs text-[#666]">{room.capacity} person max</span>
        </div>

        {showBookButton && (
          <Link
            href={`/book?room=${room.id}`}
            className="block bg-[#FEF300] text-[#1E1E1C] font-bold text-center py-3 rounded-xl hover:bg-[#ccc200] transition-colors"
          >
            Book This Room →
          </Link>
        )}
      </div>
    </div>
  );
}
