export { auth as middleware } from "@/auth";

export const config = {
  matcher: [
    /*
     * Protect all routes except:
     * - /auth/* (sign-in page and NextAuth API)
     * - /api/auth/* (NextAuth internal routes)
     * - /_next/* (Next.js internals)
     * - /favicon.ico, /robots.txt, public assets
     */
    "/((?!auth|api/auth|api/revalidate|_next/static|_next/image|favicon\\.ico|robots\\.txt).*)",
  ],
};
