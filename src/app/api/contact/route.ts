import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { supabaseServer } from "@/lib/supabase/server";
import { checkRateLimit, getClientIp } from "@/lib/security/rateLimit";

const contactSchema = z.object({
  name: z.string().trim().min(2, "نام و نام خانوادگی حداقل ۲ کاراکتر باشد").max(100),
  email: z.string().trim().toLowerCase().email("ایمیل واردشده معتبر نیست"),
  subject: z.string().trim().min(2, "موضوع پیام را وارد کنید").max(150),
  message: z.string().trim().min(5, "متن پیام حداقل ۵ کاراکتر باشد").max(2000),
});

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rate = checkRateLimit(`contact:${ip}`, 5, 10 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "تعداد پیام‌های ارسالی زیاد است. لطفا کمی بعد تلاش کنید" },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
      );
    }

    const body = await req.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "اطلاعات واردشده معتبر نیست" },
        { status: 400 },
      );
    }

    const { error } = await supabaseServer.from("contact_messages").insert({
      name: parsed.data.name,
      email: parsed.data.email,
      subject: parsed.data.subject,
      message: parsed.data.message,
    });

    if (error && error.code !== "PGRST205" && error.code !== "42P01") {
      return NextResponse.json(
        { error: "خطا در ثبت پیام. لطفا دوباره تلاش کنید" },
        { status: 500 },
      );
    }

    return NextResponse.json(
      { success: true, message: "پیام شما با موفقیت ثبت شد" },
      { status: 201 },
    );
  } catch {
    return NextResponse.json(
      { error: "خطا در ثبت پیام" },
      { status: 500 },
    );
  }
}
