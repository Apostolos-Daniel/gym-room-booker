import type { Metadata } from "next";
import { Toaster } from "react-hot-toast";
import "./globals.css";

export const metadata: Metadata = {
  title: "Wildcats Arena Nottingham – Room Bookings",
  description:
    "Book a gym room at Wildcats Arena in Nottingham. Check availability and reserve your slot online.",
  openGraph: {
    title: "Wildcats Arena Nottingham – Room Bookings",
    description: "Book a gym room at Wildcats Arena in Nottingham.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#f8f7ff] text-[#1a1a2e]">
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "#4B2D83",
              color: "#fff",
              borderLeft: "4px solid #F5A623",
            },
          }}
        />
      </body>
    </html>
  );
}
