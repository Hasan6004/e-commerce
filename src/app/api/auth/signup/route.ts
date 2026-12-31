import { supabaseServer } from "@/lib/supabase/server";
import { checkRateLimit, getClientIp } from "@/lib/security/rateLimit";
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcrypt";
import { z } from "zod";

const signupSchema = z.object({
  firstName: z.string().trim().min(1, "لطفا تمام فیلدها را تکمیل کنید"),
  lastName: z.string().trim().min(1, "لطفا تمام فیلدها را تکمیل کنید"),
  email: z.string().trim().toLowerCase().email("ایمیل نامعتبر است"),
  password: z.string().min(6, "طول رمز حداقل ۶ کاراکتر است"),
});

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rate = checkRateLimit(`signup:${ip}`, 8, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "تعداد درخواست‌های ثبت‌نام بیش از حد مجاز است. لطفا بعدا تلاش کنید" },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
      );
    }

    const reqBody = await req.json();
    const parsed = signupSchema.safeParse(reqBody);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "اطلاعات نامعتبر است" },
        { status: 400 },
      );
    }

    const { firstName, lastName, email, password } = parsed.data;

    // Check if user already exists (case-insensitive)
    const { data: existingUser, error: existingError } = await supabaseServer
      .from("users")
      .select("id")
      .ilike("email", email)
      .maybeSingle();

    if (existingError) {
      const msg = (existingError.message ?? "").toLowerCase();
      if (!existingError.code || msg.includes("fetch failed")) {
        return NextResponse.json(
          { error: "خطا در برقراری ارتباط با پایگاه داده" },
          { status: 503 },
        );
      }
    }

    if (existingUser) {
      return NextResponse.json(
        { error: "کاربری با این ایمیل قبلا ثبت نام کرده است" },
        { status: 409 },
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Always force customer role on public signup
    const { data: user, error } = await supabaseServer
      .from("users")
      .insert({
        first_name: firstName,
        last_name: lastName,
        email,
        password_hash: hashedPassword,
        role: "customer",
      })
      .select("id, first_name, last_name, email, role")
      .single();

    if (error || !user) {
      return NextResponse.json(
        { error: "خطا در ثبت نام کاربر" },
        { status: 500 },
      );
    }

    return NextResponse.json(
      {
        message: "ثبت نام با موفقیت انجام شد",
        success: true,
        user: {
          id: String(user.id),
          firstName: user.first_name,
          lastName: user.last_name,
          email: user.email,
          role: user.role,
        },
      },
      { status: 201 },
    );
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "خطا در ثبت نام کاربر";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
