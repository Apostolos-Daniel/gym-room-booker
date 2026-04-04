import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { VENUE_INFO } from "@/lib/constants";

export const metadata = { title: "Terms & Conditions – Wildcats Arena" };

export default function TermsPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1 max-w-3xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-black text-[#4B2D83] mb-6">Terms &amp; Conditions</h1>
        <div className="prose prose-sm max-w-none text-gray-600 space-y-4">
          <h2 className="text-lg font-bold text-[#1a1a2e]">Bookings</h2>
          <p>
            All bookings are subject to availability. A booking is only confirmed once full payment
            has been received. For bank transfer bookings, the slot is held for 48 hours pending
            receipt of payment.
          </p>
          <h2 className="text-lg font-bold text-[#1a1a2e]">Cancellations</h2>
          <p>
            Cancellations made more than 24 hours before the booking start time will receive a full
            refund. Cancellations within 24 hours are non-refundable. To cancel, please contact us
            with your booking reference.
          </p>
          <h2 className="text-lg font-bold text-[#1a1a2e]">Usage</h2>
          <p>
            Rooms must be used in accordance with their intended purpose. All users must follow
            venue rules and the instructions of staff. Wildcats Arena reserves the right to terminate
            a session without refund if these conditions are breached.
          </p>
          <h2 className="text-lg font-bold text-[#1a1a2e]">Liability</h2>
          <p>
            Wildcats Arena is not liable for personal injury or loss of property unless caused by our
            negligence. Users exercise at their own risk and are advised to consult a medical
            professional before undertaking strenuous activity.
          </p>
          <h2 className="text-lg font-bold text-[#1a1a2e]">Contact</h2>
          <p>
            For enquiries, contact{" "}
            <a href={`mailto:${VENUE_INFO.email}`} className="text-[#4B2D83] underline">
              {VENUE_INFO.email}
            </a>{" "}
            or call{" "}
            <a href={`tel:${VENUE_INFO.phone}`} className="text-[#4B2D83] underline">
              {VENUE_INFO.phone}
            </a>
            .
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
