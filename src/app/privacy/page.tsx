import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { VENUE_INFO } from "@/lib/constants";

export const metadata = { title: "Privacy Policy – Wildcats Arena" };

export default function PrivacyPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1 max-w-3xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-black text-[#4B2D83] mb-6">Privacy Policy</h1>
        <div className="prose prose-sm max-w-none text-gray-600 space-y-4">
          <p>
            At Wildcats Arena Nottingham, we are committed to protecting your personal data. This privacy
            policy explains how we collect, use, and store your information when you book a room.
          </p>
          <h2 className="text-lg font-bold text-[#1a1a2e]">Data We Collect</h2>
          <p>
            When making a booking, we collect your name, email address, phone number, and payment
            information. Payment card details are handled securely by Stripe and are never stored on our
            servers.
          </p>
          <h2 className="text-lg font-bold text-[#1a1a2e]">How We Use Your Data</h2>
          <p>
            Your data is used to process your booking, send confirmation emails, and manage our
            scheduling via Google Calendar. We do not sell or share your data with third parties for
            marketing purposes.
          </p>
          <h2 className="text-lg font-bold text-[#1a1a2e]">Contact</h2>
          <p>
            For any data-related enquiries, contact us at{" "}
            <a href={`mailto:${VENUE_INFO.email}`} className="text-[#4B2D83] underline">
              {VENUE_INFO.email}
            </a>
            .
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
