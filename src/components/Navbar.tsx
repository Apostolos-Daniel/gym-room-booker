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
      <div className="bg-[#1a1a2e] text-gray-300 text-sm py-2 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap justify-between gap-2">
          <div className="flex items-center gap-4">
            <a
              href={`tel:${VENUE_INFO.phone}`}
              className="flex items-center gap-1.5 hover:text-[#F5A623] transition-colors"
            >
              <Phone size={13} />
              {VENUE_INFO.phone}
            </a>
            <a
              href={`mailto:${VENUE_INFO.email}`}
              className="flex items-center gap-1.5 hover:text-[#F5A623] transition-colors"
            >
              <Mail size={13} />
              {VENUE_INFO.email}
            </a>
          </div>
          <span className="text-gray-500 text-xs">{VENUE_INFO.address}</span>
        </div>
      </div>

      {/* Main nav */}
      <nav className="bg-[#4B2D83] shadow-lg">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#F5A623] flex items-center justify-center">
              <span className="text-[#1a1a2e] font-black text-lg leading-none">W</span>
            </div>
            <div>
              <div className="text-white font-black text-lg leading-none tracking-wide">
                WILDCATS ARENA
              </div>
              <div className="text-[#F5A623] text-xs tracking-widest">NOTTINGHAM</div>
            </div>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-6">
            <Link
              href="/"
              className="text-gray-200 hover:text-[#F5A623] transition-colors font-medium"
            >
              Home
            </Link>
            <Link
              href="/#rooms"
              className="text-gray-200 hover:text-[#F5A623] transition-colors font-medium"
            >
              Rooms
            </Link>
            <Link
              href="/#pricing"
              className="text-gray-200 hover:text-[#F5A623] transition-colors font-medium"
            >
              Pricing
            </Link>
            <Link
              href="/book"
              className="bg-[#F5A623] text-[#1a1a2e] font-bold px-5 py-2 rounded-lg hover:bg-[#d4891a] transition-all hover:shadow-lg hover:-translate-y-0.5"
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
          <div className="md:hidden bg-[#3a2166] px-4 pb-4 space-y-2">
            {[
              { href: "/", label: "Home" },
              { href: "/#rooms", label: "Rooms" },
              { href: "/#pricing", label: "Pricing" },
            ].map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="block text-gray-200 hover:text-[#F5A623] py-2 font-medium"
                onClick={() => setMobileOpen(false)}
              >
                {label}
              </Link>
            ))}
            <Link
              href="/book"
              className="block bg-[#F5A623] text-[#1a1a2e] font-bold px-4 py-2.5 rounded-lg text-center mt-2"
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
