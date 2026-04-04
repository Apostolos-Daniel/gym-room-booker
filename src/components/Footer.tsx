import Link from "next/link";
import { Phone, Mail, MapPin, Clock } from "lucide-react";
import { VENUE_INFO, OPENING_HOURS } from "@/lib/constants";

const DAYS_DISPLAY = [
  { key: "monday", label: "Mon" },
  { key: "tuesday", label: "Tue" },
  { key: "wednesday", label: "Wed" },
  { key: "thursday", label: "Thu" },
  { key: "friday", label: "Fri" },
  { key: "saturday", label: "Sat" },
  { key: "sunday", label: "Sun" },
] as const;

export default function Footer() {
  return (
    <footer className="bg-[#1a1a2e] text-gray-300">
      <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-3 gap-10">
        {/* Brand */}
        <div>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-[#F5A623] flex items-center justify-center flex-shrink-0">
              <span className="text-[#1a1a2e] font-black text-lg">W</span>
            </div>
            <div>
              <div className="text-white font-black text-lg tracking-wide">WILDCATS ARENA</div>
              <div className="text-[#F5A623] text-xs tracking-widest">NOTTINGHAM</div>
            </div>
          </div>
          <p className="text-sm text-gray-400 leading-relaxed">
            Nottingham&apos;s premier multi-sport facility. Book your room online and train on your schedule.
          </p>
        </div>

        {/* Contact */}
        <div>
          <h3 className="text-white font-bold text-sm uppercase tracking-wider mb-4">Contact Us</h3>
          <ul className="space-y-3 text-sm">
            <li className="flex items-start gap-2.5">
              <MapPin size={15} className="text-[#F5A623] mt-0.5 flex-shrink-0" />
              <span>{VENUE_INFO.address}</span>
            </li>
            <li>
              <a
                href={`tel:${VENUE_INFO.phone}`}
                className="flex items-center gap-2.5 hover:text-[#F5A623] transition-colors"
              >
                <Phone size={15} className="text-[#F5A623] flex-shrink-0" />
                {VENUE_INFO.phone}
              </a>
            </li>
            <li>
              <a
                href={`mailto:${VENUE_INFO.email}`}
                className="flex items-center gap-2.5 hover:text-[#F5A623] transition-colors"
              >
                <Mail size={15} className="text-[#F5A623] flex-shrink-0" />
                {VENUE_INFO.email}
              </a>
            </li>
          </ul>
        </div>

        {/* Opening hours */}
        <div>
          <h3 className="text-white font-bold text-sm uppercase tracking-wider mb-4 flex items-center gap-2">
            <Clock size={14} className="text-[#F5A623]" />
            Opening Hours
          </h3>
          <ul className="space-y-1 text-sm">
            {DAYS_DISPLAY.map(({ key, label }) => {
              const hours = OPENING_HOURS[key];
              return (
                <li key={key} className="flex justify-between gap-4">
                  <span className="text-gray-400">{label}</span>
                  <span className="text-gray-200">
                    {hours.open} – {hours.close}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-wrap justify-between items-center gap-2 text-xs text-gray-500">
          <span>© {new Date().getFullYear()} Wildcats Arena Nottingham. All rights reserved.</span>
          <div className="flex gap-4">
            <Link href="/privacy" className="hover:text-[#F5A623] transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-[#F5A623] transition-colors">Terms</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
