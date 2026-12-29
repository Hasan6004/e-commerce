import { NextRequest, NextResponse } from "next/server";
import { calculateCouponDiscount } from "@/lib/constants/coupons";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const code = typeof body?.code === "string" ? body.code : "";
    const subtotal = Number(body?.subtotal ?? 0);

    if (Number.isNaN(subtotal) || subtotal <= 0) {
      return NextResponse.json(
        { valid: false, error: "سبد خرید خالی است" },
        { status: 400 },
      );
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
