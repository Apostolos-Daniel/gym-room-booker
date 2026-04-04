import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Stripe webhook needs raw body
  serverExternalPackages: ["nodemailer"],
};

export default nextConfig;
