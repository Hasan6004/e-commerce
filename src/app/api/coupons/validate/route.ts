import { NextRequest, NextResponse } from "next/server";
import {
  calculateCouponDiscount,
  evaluateCouponDefinition,
} from "@/lib/constants/coupons";
import { checkRateLimit, getClientIp } from "@/lib/security/rateLimit";
import { supabaseServer } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rate = checkRateLimit(`coupon:${ip}`, 25, 5 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { valid: false, error: "تعداد درخواست‌ها زیاد است. لطفا کمی بعد تلاش کنید" },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
      );
    }

    const body = await req.json();
    const code = typeof body?.code === "string" ? body.code.trim().toUpperCase() : "";
    const subtotal = Number(body?.subtotal ?? 0);

    if (Number.isNaN(subtotal) || subtotal <= 0) {
      return NextResponse.json(
        { valid: false, error: "سبد خرید خالی است" },
        { status: 400 },
      );
    }

    // Check DB coupons table if migrated; otherwise fall back to constants
    if (code) {
      const { data: dbCoupon, error: dbErr } = await supabaseServer
        .from("coupons")
        .select("code, type, value, max_discount, min_order_total, description, is_active")
        .eq("code", code)
        .maybeSingle();

      if (!dbErr && dbCoupon) {
        if (!dbCoupon.is_active) {
          return NextResponse.json(
            { valid: false, code, discountAmount: 0, error: "کد تخفیف غیرفعال است" },
            { status: 400 },
          );
        }
        const dbResult = evaluateCouponDefinition(
          {
            code: dbCoupon.code,
            type: dbCoupon.type,
            value: Number(dbCoupon.value),
            maxDiscount: dbCoupon.max_discount ? Number(dbCoupon.max_discount) : undefined,
            minOrderTotal: dbCoupon.min_order_total ? Number(dbCoupon.min_order_total) : undefined,
            description: dbCoupon.description ?? "",
          },
          subtotal,
        );
        if (!dbResult.valid) {
          return NextResponse.json(dbResult, { status: 400 });
        }
        return NextResponse.json(dbResult);
      }
    }

    const result = calculateCouponDiscount(code, subtotal);
    if (!result.valid) {
      return NextResponse.json(result, { status: 400 });
    }

    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { valid: false, error: "خطا در بررسی کد تخفیف" },
      { status: 500 },
    );
  }
}
