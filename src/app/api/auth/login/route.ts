import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { userLogin } from "@/lib/login/queries";

export async function POST(req: NextRequest) {
  try {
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

    // Create token
    const tokenData = {
      id: data.id,
      role: data.role,
    };

    const token = jwt.sign(tokenData, process.env.TOKEN_SECRET!, {
      expiresIn: "7d",
    });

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
