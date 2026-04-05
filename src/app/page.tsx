import Link from "next/link";
import { ArrowRight, Star, Shield, Clock, Users, ChevronRight, MapPin, CreditCard, Building2 } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import RoomCard from "@/components/RoomCard";
import { VENUE_INFO } from "@/lib/constants";
import { getRooms, getOpeningHours } from "@/lib/notion";

const DAYS_DISPLAY = [
  { key: "monday", label: "Monday" },
  { key: "tuesday", label: "Tuesday" },
  { key: "wednesday", label: "Wednesday" },
  { key: "thursday", label: "Thursday" },
  { key: "friday", label: "Friday" },
  { key: "saturday", label: "Saturday" },
  { key: "sunday", label: "Sunday" },
] as const;

export default async function HomePage() {
  const [rooms, openingHours] = await Promise.all([getRooms(), getOpeningHours()]);

  return (
    <>
      <Navbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="gradient-hero relative overflow-hidden">
          <div
            className="absolute inset-0 opacity-10"
            style={{
              backgroundImage:
                "repeating-linear-gradient(45deg, #FEF300 0, #FEF300 1px, transparent 0, transparent 50%)",
              backgroundSize: "30px 30px",
            }}
          />
          <div className="relative max-w-7xl mx-auto px-4 py-24 md:py-36 text-center">
            <div className="inline-flex items-center gap-2 bg-[#FEF300]/10 text-[#FEF300] rounded-full px-4 py-1.5 text-sm font-semibold mb-6 border border-[#FEF300]/30">
              <Star size={13} fill="currentColor" />
              Nottingham&apos;s Premier Sports Facility
            </div>
            <h1 className="text-4xl md:text-6xl font-black text-white leading-tight mb-6">
              Book Your{" "}
              <span className="text-[#FEF300]">Perfect</span>
              <br />
              Training Space
            </h1>
            <p className="text-lg md:text-xl text-[#A6A8AB] max-w-2xl mx-auto mb-10">
              Professional gym rooms available to hire at Wildcats Arena, Nottingham.
              Check live availability and book in minutes.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/book"
                className="inline-flex items-center justify-center gap-2 bg-[#FEF300] text-[#1E1E1C] font-black px-8 py-4 rounded-xl text-lg hover:bg-[#ccc200] transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-[#FEF300]/20"
              >
                Book a Room Now
                <ArrowRight size={20} />
              </Link>
              <a
                href="#rooms"
                className="inline-flex items-center justify-center gap-2 border-2 border-white/20 text-white font-bold px-8 py-4 rounded-xl text-lg hover:border-[#FEF300]/60 hover:bg-white/5 transition-all"
              >
                View Rooms
              </a>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-16 max-w-3xl mx-auto">
              {[
                { label: "Rooms Available", value: `${rooms.length}` },
                { label: "From per hour", value: "£25" },
                { label: "Days per week", value: "7" },
                { label: "Booking time", value: "<2 min" },
              ].map(({ label, value }) => (
                <div
                  key={label}
                  className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10"
                >
                  <div className="text-3xl font-black text-[#FEF300]">{value}</div>
                  <div className="text-[#A6A8AB] text-sm mt-1">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Why choose us */}
        <section className="py-16 bg-[#1E1E1C]">
          <div className="max-w-7xl mx-auto px-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {
                  icon: <Clock size={28} className="text-[#FEF300]" />,
                  title: "Book Online 24/7",
                  desc: "Check real-time availability and book instantly, day or night.",
                },
                {
                  icon: <Shield size={28} className="text-[#FEF300]" />,
                  title: "Secure Payments",
                  desc: "Pay safely by card via Stripe or bank transfer. Instant confirmation.",
                },
                {
                  icon: <Users size={28} className="text-[#FEF300]" />,
                  title: "For Everyone",
                  desc: "Personal trainers, sports clubs, fitness classes, and individual sessions.",
                },
              ].map(({ icon, title, desc }) => (
                <div key={title} className="flex items-start gap-4 p-6 rounded-2xl bg-[#252524] border border-[#3a3a38]">
                  <div className="w-12 h-12 rounded-xl bg-[#FEF300]/10 flex items-center justify-center flex-shrink-0">
                    {icon}
                  </div>
                  <div>
                    <h3 className="font-bold text-white mb-1">{title}</h3>
                    <p className="text-[#A6A8AB] text-sm leading-relaxed">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Rooms */}
        <section id="rooms" className="py-16 bg-[#252524]">
          <div className="max-w-7xl mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-black text-white mb-4">
                Our{" "}
                <span className="text-[#FEF300]">Rooms</span>
              </h2>
              <p className="text-[#A6A8AB] max-w-xl mx-auto">
                Four fully equipped rooms to suit every training style and group size.
                All rooms include everything you need for a great session.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {rooms.map((room) => (
                <RoomCard key={room.id} room={room} />
              ))}
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="py-16 bg-[#1E1E1C]">
          <div className="max-w-7xl mx-auto px-4">
            <div className="text-center mb-10">
              <h2 className="text-3xl md:text-4xl font-black text-white mb-4">
                Simple{" "}
                <span className="text-[#FEF300]">Pricing</span>
              </h2>
              <p className="text-[#A6A8AB]">No hidden fees. Pay only for the time you use.</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
              {rooms.map((room) => (
                <div
                  key={room.id}
                  className="border-2 border-[#3a3a38] rounded-2xl p-6 text-center hover:border-[#FEF300] hover:shadow-lg hover:shadow-[#FEF300]/10 transition-all bg-[#252524]"
                >
                  <h3 className="font-bold text-[#A6A8AB] text-sm mb-2">{room.name}</h3>
                  <div className="text-4xl font-black text-white">
                    £{room.pricePerHour}
                  </div>
                  <div className="text-[#666] text-sm">per hour</div>
                  <div className="text-xs text-[#555] mt-1">
                    £{room.pricePerHour * 2} for 2hrs · £{room.pricePerHour * 3} for 3hrs
                  </div>
                  <Link
                    href={`/book?room=${room.id}`}
                    className="mt-4 block bg-[#FEF300] text-[#1E1E1C] text-sm font-bold py-2 rounded-lg hover:bg-[#ccc200] transition-colors"
                  >
                    Book
                  </Link>
                </div>
              ))}
            </div>

            {/* Payment methods */}
            <div className="bg-[#252524] border border-[#3a3a38] rounded-2xl p-6 flex flex-col md:flex-row items-center gap-6 justify-center">
              <span className="font-bold text-white">We accept:</span>
              <div className="flex flex-wrap gap-4 items-center justify-center">
                <div className="flex items-center gap-2 bg-[#1E1E1C] px-4 py-2 rounded-lg border border-[#3a3a38]">
                  <CreditCard size={18} className="text-[#635bff]" />
                  <span className="text-sm font-semibold text-white">Card via Stripe</span>
                </div>
                <div className="flex items-center gap-2 bg-[#1E1E1C] px-4 py-2 rounded-lg border border-[#3a3a38]">
                  <Building2 size={18} className="text-[#FEF300]" />
                  <span className="text-sm font-semibold text-white">Bank Transfer</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Opening Hours & Location */}
        <section className="py-16 bg-[#252524] border-t border-[#3a3a38]">
          <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-2 gap-12">
            {/* Hours */}
            <div>
              <h2 className="text-2xl font-black text-white mb-6 flex items-center gap-2">
                <Clock size={22} className="text-[#FEF300]" />
                Opening Hours
              </h2>
              <div className="space-y-2">
                {DAYS_DISPLAY.map(({ key, label }) => {
                  const hours = openingHours[key];
                  const isWeekend = key === "saturday" || key === "sunday";
                  return (
                    <div
                      key={key}
                      className="flex justify-between items-center py-2.5 border-b border-white/10"
                    >
                      <span className={`font-medium ${isWeekend ? "text-[#FEF300]" : "text-white"}`}>
                        {label}
                      </span>
                      <span className="text-[#A6A8AB] font-mono text-sm">
                        {hours.open} – {hours.close}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Location + CTA */}
            <div className="flex flex-col justify-between">
              <div>
                <h2 className="text-2xl font-black text-white mb-4 flex items-center gap-2">
                  <MapPin size={22} className="text-[#FEF300]" />
                  Find Us
                </h2>
                <p className="text-[#A6A8AB] text-lg mb-2">{VENUE_INFO.address}</p>
                <p className="text-[#666] mb-6">
                  Convenient city centre location with public transport links.
                </p>
              </div>
              <div className="bg-[#1E1E1C] rounded-2xl p-6 border border-[#FEF300]/20">
                <h3 className="text-[#FEF300] font-black text-xl mb-2">Ready to book?</h3>
                <p className="text-[#A6A8AB] text-sm mb-4">
                  Check live availability and secure your slot in under 2 minutes.
                </p>
                <Link
                  href="/book"
                  className="inline-flex items-center gap-2 bg-[#FEF300] text-[#1E1E1C] font-black px-6 py-3 rounded-xl hover:bg-[#ccc200] transition-all hover:-translate-y-0.5"
                >
                  Book Now <ChevronRight size={18} />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
