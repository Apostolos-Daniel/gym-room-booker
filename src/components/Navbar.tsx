"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X, Phone, Mail } from "lucide-react";
import { VENUE_INFO } from "@/lib/constants";

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="relative z-50">
      {/* Top info bar */}
      <div className="bg-[#161614] text-[#A6A8AB] text-sm py-2 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap justify-between gap-2">
          <div className="flex items-center gap-4">
            <a
              href={`tel:${VENUE_INFO.phone}`}
              className="flex items-center gap-1.5 hover:text-[#FEF300] transition-colors"
            >
              <Phone size={13} />
              {VENUE_INFO.phone}
            </a>
            <a
              href={`mailto:${VENUE_INFO.email}`}
              className="flex items-center gap-1.5 hover:text-[#FEF300] transition-colors"
            >
              <Mail size={13} />
              {VENUE_INFO.email}
            </a>
          </div>
          <span className="text-[#666] text-xs">{VENUE_INFO.address}</span>
        </div>
      </div>

      {/* Main nav */}
      <nav className="bg-[#1E1E1C] border-b border-[#FEF300]/20 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#FEF300] flex items-center justify-center">
              <span className="text-[#1E1E1C] font-black text-lg leading-none">W</span>
            </div>
            <div>
              <div className="text-white font-black text-lg leading-none tracking-wide">
                WILDCATS ARENA
              </div>
              <div className="text-[#A6A8AB] text-xs tracking-widest">NOTTINGHAM</div>
            </div>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-6">
            <Link
              href="/"
              className="text-[#A6A8AB] hover:text-[#FEF300] transition-colors font-medium"
            >
              Home
            </Link>
            <Link
              href="/#rooms"
              className="text-[#A6A8AB] hover:text-[#FEF300] transition-colors font-medium"
            >
              Rooms
            </Link>
            <Link
              href="/#pricing"
              className="text-[#A6A8AB] hover:text-[#FEF300] transition-colors font-medium"
            >
              Pricing
            </Link>
            <Link
              href="/book"
              className="bg-[#FEF300] text-[#1E1E1C] font-bold px-5 py-2 rounded-lg hover:bg-[#ccc200] transition-all hover:shadow-lg hover:-translate-y-0.5"
            >
              Book a Room
            </Link>
          </div>

          {/* Mobile menu toggle */}
          <button
            className="md:hidden text-white p-2"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile nav */}
        {mobileOpen && (
          <div className="md:hidden bg-[#161614] px-4 pb-4 space-y-2">
            {[
              { href: "/", label: "Home" },
              { href: "/#rooms", label: "Rooms" },
              { href: "/#pricing", label: "Pricing" },
            ].map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="block text-[#A6A8AB] hover:text-[#FEF300] py-2 font-medium"
                onClick={() => setMobileOpen(false)}
              >
                {label}
              </Link>
            ))}
            <Link
              href="/book"
              className="block bg-[#FEF300] text-[#1E1E1C] font-bold px-4 py-2.5 rounded-lg text-center mt-2"
              onClick={() => setMobileOpen(false)}
            >
              Book a Room
            </Link>
          </div>
        )}
      </nav>
    </header>
  );
}
