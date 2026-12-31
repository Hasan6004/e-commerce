import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { supabaseServer } from "@/lib/supabase/server";
import { checkRateLimit, getClientIp } from "@/lib/security/rateLimit";

const newsletterSchema = z.object({
  email: z.string().trim().toLowerCase().email("لطفا یک ایمیل معتبر وارد کنید"),
});

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rate = checkRateLimit(`newsletter:${ip}`, 8, 10 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "تعداد درخواست‌ها زیاد است. لطفا کمی بعد تلاش کنید" },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
      );
    }

    const body = await req.json();
    const parsed = newsletterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "ایمیل نامعتبر است" },
        { status: 400 },
      );
    }

    const { error } = await supabaseServer
      .from("newsletter_subscribers")
      .upsert(
        { email: parsed.data.email },
        { onConflict: "email", ignoreDuplicates: true },
      );

    if (error && error.code !== "PGRST205" && error.code !== "42P01") {
      return NextResponse.json(
        { error: "خطا در ثبت ایمیل در خبرنامه" },
        { status: 500 },
      );
    }

    return NextResponse.json(
      { success: true, message: "ایمیل شما با موفقیت در خبرنامه ثبت شد" },
      { status: 201 },
    );
  } catch {
    return NextResponse.json(
      { error: "خطا در ثبت ایمیل در خبرنامه" },
      { status: 500 },
    );
  }
}
