/**
 * Next.js Middleware for Authentication with Better Auth
 * Simplified version that doesn't check sessions in middleware
 * Session checking will be done in components/pages
 */

import { NextRequest, NextResponse } from "next/server";

// Public routes that don't require authentication
const publicRoutes = [
  "/",
  "/signin",
  "/about",
  "/contact",
  "/terms",
  "/privacy",
  "/api/auth",
  "/auth/callback",
];

// Routes that require authentication
const protectedRoutes = [
  "/dashboard",
  "/batches",
  "/subjects",
  "/quiz",
  "/knowledge-base",
  "/profile",
  "/admin",
  "/teacher",
];

export default async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  
  // Skip middleware for API routes and static resources
  if (
    pathname.startsWith("/_next/") ||
    pathname.startsWith("/favicon") ||
    pathname.includes(".") ||
    pathname.startsWith("/api/")
  ) {
    return NextResponse.next();
  }

  // For now, allow all routes
  // Session checking will be done client-side in components
  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all paths except static files and images
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};