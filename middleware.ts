import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/auth.config";

const { auth } = NextAuth(authConfig);

const PUBLIC_ADMIN_AUTH_PAGES = [
  "/admin/login",
  "/admin/forgot-password",
  "/admin/reset-password",
  "/admin/verify-code",
];

export default auth((req) => {
  const { nextUrl } = req;
  const userRole = (req.auth?.user as { role?: string } | undefined)?.role;
  const isAdminLoggedIn = !!req.auth && userRole === "admin";
  const isAdminRoute = nextUrl.pathname.startsWith("/admin");
  const isPublicAuthPage = PUBLIC_ADMIN_AUTH_PAGES.some((p) => nextUrl.pathname.startsWith(p));

  if (isAdminRoute) {
    // If user is accessing a public auth page (login, forgot-password, reset-password)
    if (isPublicAuthPage) {
      // If already logged in as admin, redirect them to admin dashboard
      if (isAdminLoggedIn && nextUrl.pathname === "/admin/login") {
        return NextResponse.redirect(new URL("/admin", nextUrl));
      }
      return NextResponse.next();
    }

    // Protected admin pages require admin login
    if (!isAdminLoggedIn) {
      const loginUrl = new URL("/admin/login", nextUrl);
      loginUrl.searchParams.set("callbackUrl", nextUrl.pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/admin/:path*"],
};
