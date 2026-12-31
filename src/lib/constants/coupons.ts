export interface CouponDefinition {
  code: string;
  type: "percent" | "fixed";
  value: number;
  maxDiscount?: number;
  minOrderTotal?: number;
  description: string;
}

export const DEMO_COUPONS: CouponDefinition[] = [
  {
    code: "ZOOD10",
    type: "percent",
    value: 10,
    maxDiscount: 1500000,
    description: "۱۰٪ تخفیف تا سقف ۱٬۵۰۰٬۰۰۰ تومان",
  },
  {
    code: "WELCOME20",
    type: "percent",
    value: 20,
    maxDiscount: 2000000,
    minOrderTotal: 500000,
    description: "۲۰٪ تخفیف خوش‌آمدگویی تا ۲٬۰۰۰٬۰۰۰ تومان (حداقل خرید ۵۰۰ هزار تومان)",
  },
  {
    code: "VIP500",
    type: "fixed",
    value: 500000,
    minOrderTotal: 3000000,
    description: "۵۰۰٬۰۰۰ تومان تخفیف برای سفارش‌های بالای ۳ میلیون تومان",
  },
];

export interface CouponResult {
  valid: boolean;
  code: string;
  discountAmount: number;
  description?: string;
  error?: string;
}

export function evaluateCouponDefinition(
  coupon: CouponDefinition,
  subtotalAfterProductDiscounts: number,
): CouponResult {
  if (
    coupon.minOrderTotal &&
    subtotalAfterProductDiscounts < coupon.minOrderTotal
  ) {
    return {
      valid: false,
      code: coupon.code,
      discountAmount: 0,
      error: `حداقل مبلغ سبد برای این کد ${coupon.minOrderTotal.toLocaleString("fa-IR")} تومان است`,
    };
  }

  let discount =
    coupon.type === "percent"
      ? Math.round((subtotalAfterProductDiscounts * coupon.value) / 100)
      : coupon.value;

  if (coupon.maxDiscount) {
    discount = Math.min(discount, coupon.maxDiscount);
  }

  discount = Math.max(0, Math.min(discount, subtotalAfterProductDiscounts));

  return {
    valid: true,
    code: coupon.code,
    discountAmount: discount,
    description: coupon.description,
  };
}

export function calculateCouponDiscount(
  rawCode: string | undefined | null,
  subtotalAfterProductDiscounts: number,
): CouponResult {
  const normalized = (rawCode ?? "").trim().toUpperCase();
  if (!normalized) {
    return { valid: false, code: "", discountAmount: 0, error: "کد تخفیف وارد نشده است" };
  }

  const coupon = DEMO_COUPONS.find((c) => c.code === normalized);
  if (!coupon) {
    return { valid: false, code: normalized, discountAmount: 0, error: "کد تخفیف معتبر نیست" };
  }

  return evaluateCouponDefinition(coupon, subtotalAfterProductDiscounts);
}
