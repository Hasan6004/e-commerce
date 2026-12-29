import { NextRequest, NextResponse } from "next/server";
import { jwtVerify, JWTPayload } from "jose"; // Edge-compatible

const protectedRoutes = [
  "/adminPanel",
  "/profile",
  "/orders",
  "/checkout",
  "/addresses",
  "/paymentConfirm",
  "/account",
  "/favorites",
];

const authRoutes = ["/auth/login", "/auth/signup"];

interface AuthTokenPayload extends JWTPayload {
  id?: string;
  role?: string;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get("token")?.value;

  let user: AuthTokenPayload | null = null;

  if (token && process.env.TOKEN_SECRET) {
    try {
      const secret = new TextEncoder().encode(process.env.TOKEN_SECRET);
      const { payload } = await jwtVerify(token, secret);
      user = payload as AuthTokenPayload;
    } catch {
      user = null;
    }
  }

  /* =========================
     ADMIN ROUTES
  ========================== */
  if (pathname.startsWith("/adminPanel")) {
    if (!user) {
      const loginUrl = new URL("/auth/login", request.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }
    if (user.role !== "admin") {
      return NextResponse.redirect(new URL("/home", request.url));
    }
  }

  /* =========================
     PROTECTED ROUTES
  ========================== */
  if (protectedRoutes.some((route) => pathname.startsWith(route))) {
    if (!user) {
      const loginUrl = new URL("/auth/login", request.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  /* =========================
     AUTH ROUTES
  ========================== */
  if (authRoutes.includes(pathname)) {
    if (user) {
      return NextResponse.redirect(new URL("/home", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next|static|favicon.ico|.*\\.).*)"],
};
