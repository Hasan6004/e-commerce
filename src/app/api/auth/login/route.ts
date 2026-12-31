import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcrypt";
import { SignJWT } from "jose";
import { userLogin } from "@/lib/login/queries";
import { checkRateLimit, getClientIp } from "@/lib/security/rateLimit";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rate = checkRateLimit(`login:${ip}`, 12, 5 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "تعداد تلاش‌های ورود بیش از حد مجاز است. لطفا چند دقیقه دیگر تلاش کنید" },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
      );
    }

    const reqBody = await req.json();
    const rawEmail = typeof reqBody?.email === "string" ? reqBody.email : "";
    const password = typeof reqBody?.password === "string" ? reqBody.password : "";
    const normalizedEmail = rawEmail.trim().toLowerCase();

    if (!normalizedEmail || !password) {
      return NextResponse.json(
        { error: "ایمیل و رمز عبور الزامی است" },
        { status: 400 },
      );
    }

    const { data, error } = await userLogin(normalizedEmail);

    if (error) {
      const msg = (error.message ?? "").toLowerCase();
      if (!error.code || msg.includes("fetch failed")) {
        return NextResponse.json(
          { error: "خطا در برقراری ارتباط با پایگاه داده" },
          { status: 503 },
        );
      }
      return NextResponse.json(
        { error: "ایمیل یا رمز عبور اشتباه است" },
        { status: 401 },
      );
    }

    if (!data) {
      return NextResponse.json(
        { error: "ایمیل یا رمز عبور اشتباه است" },
        { status: 401 },
      );
    }

    // Check if password is correct
    const validPassword = await bcrypt.compare(password, data.password_hash);

    if (!validPassword) {
      return NextResponse.json(
        { error: "ایمیل یا رمز عبور اشتباه است" },
        { status: 401 },
      );
    }

    if (!process.env.TOKEN_SECRET) {
      return NextResponse.json(
        { error: "تنظیمات امنیتی سرور کامل نیست" },
        { status: 500 },
      );
    }

    const secret = new TextEncoder().encode(process.env.TOKEN_SECRET);
    const token = await new SignJWT({
      id: String(data.id),
      role: data.role,
    })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt()
      .setExpirationTime("7d")
      .sign(secret);

    const response = NextResponse.json({
      message: "ورود با موفقیت انجام شد",
      success: true,
      user: {
        id: String(data.id),
        firstName: data.first_name,
        lastName: data.last_name,
        email: data.email ?? normalizedEmail,
        role: data.role,
        phone: data.phone ?? "",
      },
    });

    response.cookies.set("token", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    });

    return response;
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "خطا در ورود به حساب";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
