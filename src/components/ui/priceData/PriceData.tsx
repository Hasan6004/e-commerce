"use client";

import formatPrice from "@/lib/utils/formatPrice";
import axios from "axios";
import { Tag, Truck, X } from "lucide-react";
import React, { useState } from "react";
import toast from "react-hot-toast";

interface PriceDataProps {
  sumOfQuantities: number;
  sumOfPrices: number;
  sumOfDiscounts: number;
  couponCode?: string;
  couponDiscount?: number;
  onCouponApplied?: (code: string, discountAmount: number) => void;
  onCouponRemoved?: () => void;
  children?: React.ReactNode;
}

const FREE_SHIPPING_THRESHOLD = 700000;

const PriceData = ({
  sumOfQuantities,
  sumOfPrices,
  sumOfDiscounts,
  couponCode = "",
  couponDiscount = 0,
  onCouponApplied,
  onCouponRemoved,
  children,
}: PriceDataProps) => {
  const [inputCode, setInputCode] = useState(couponCode);
  const [applying, setApplying] = useState(false);

  const subtotalAfterProductDiscounts = Math.max(
    0,
    sumOfPrices - sumOfDiscounts,
  );
  const effectiveCouponDiscount = Math.min(
    couponDiscount,
    subtotalAfterProductDiscounts,
  );
  const finalTotal = Math.max(
    0,
    subtotalAfterProductDiscounts - effectiveCouponDiscount,
  );
  const hasFreeShipping = finalTotal >= FREE_SHIPPING_THRESHOLD;
  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD - finalTotal,
  );

  const handleApplyCoupon = async () => {
    const trimmed = inputCode.trim();
    if (!trimmed) {
      toast.error("لطفا کد تخفیف را وارد کنید", {
        className: "font-vazir text-[14px] mt-10",
      });
      return;
    }

    setApplying(true);
    try {
      const res = await axios.post<{
        valid: boolean;
        code: string;
        discountAmount: number;
        description?: string;
      }>("/api/coupons/validate", {
        code: trimmed,
        subtotal: subtotalAfterProductDiscounts,
      });

      onCouponApplied?.(res.data.code, res.data.discountAmount);
      setInputCode(res.data.code);
      toast.success(
        res.data.description || `کد تخفیف ${res.data.code} اعمال شد`,
        { className: "font-vazir text-[14px] mt-10" },
      );
    } catch (error) {
      const msg = axios.isAxiosError(error)
        ? error.response?.data?.error || "کد تخفیف معتبر نیست"
        : "خطا در بررسی کد تخفیف";
      toast.error(msg, { className: "font-vazir text-[14px] mt-10" });
    } finally {
      setApplying(false);
    }
  };

  return (
    <div
      className="w-full rounded-3xl border border-gray-200/80 bg-white p-5 sm:p-6 shadow-xs flex flex-col gap-4"
      dir="rtl"
    >
      <h2 className="font-vazir text-[17px] sm:text-[18px] font-bold text-gray-900 border-b border-gray-100 pb-3">
        خلاصه سفارش
      </h2>

      <div className="flex flex-col gap-3 font-vazir text-[14px]">
        <div className="flex items-center justify-between text-gray-600">
          <span>تعداد کالاها</span>
          <span className="font-semibold text-gray-900">
            {formatPrice(sumOfQuantities) || "۰"} عدد
          </span>
        </div>

        <div className="flex items-center justify-between text-gray-600">
          <span>جمع کل کالاها</span>
          <span className="font-semibold text-gray-900">
            {formatPrice(sumOfPrices) || "۰"} تومان
          </span>
        </div>

        <div className="flex items-center justify-between text-red-600">
          <span>سود شما از تخفیف کالا</span>
          <span className="font-semibold">
            {sumOfDiscounts > 0
              ? `${formatPrice(sumOfDiscounts)} تومان`
              : "۰ تومان"}
          </span>
        </div>

        {effectiveCouponDiscount > 0 && (
          <div className="flex items-center justify-between text-emerald-600">
            <span>کد تخفیف ({couponCode})</span>
            <span className="font-semibold">
              -{formatPrice(effectiveCouponDiscount)} تومان
            </span>
          </div>
        )}

        <div className="flex items-center justify-between text-gray-600">
          <span>هزینه ارسال</span>
          <span
            className={`font-semibold ${
              hasFreeShipping ? "text-emerald-600" : "text-gray-800"
            }`}
          >
            {hasFreeShipping ? "رایگان" : "محاسبه در ارسال"}
          </span>
        </div>
      </div>

      {/* Coupon Code Input */}
      {onCouponApplied && (
        <div className="rounded-2xl border border-gray-200/80 bg-gray-50/70 p-3 space-y-2 font-vazir">
          <div className="flex items-center gap-1.5 text-[12px] font-semibold text-gray-700">
            <Tag className="h-3.5 w-3.5" />
            <span>کد تخفیف دارید؟</span>
          </div>

          {couponCode && effectiveCouponDiscount > 0 ? (
            <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-[12px] text-emerald-700">
              <span>
                کد <strong>{couponCode}</strong> اعمال شد
              </span>
              <button
                type="button"
                onClick={() => {
                  onCouponRemoved?.();
                  setInputCode("");
                }}
                className="text-emerald-700 hover:text-emerald-900 cursor-pointer"
                aria-label="حذف کد تخفیف"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <input
                type="text"
                dir="ltr"
                value={inputCode}
                onChange={(e) => setInputCode(e.target.value.toUpperCase())}
                placeholder="ZOOD10"
                className="flex-1 min-w-0 rounded-xl border border-gray-200 bg-white px-3 py-1.5 text-left text-[13px] text-gray-900 focus:border-black focus:outline-none"
              />
              <button
                type="button"
                disabled={applying}
                onClick={handleApplyCoupon}
                className="rounded-xl bg-black px-3.5 py-1.5 text-[12px] font-bold text-white transition hover:bg-neutral-800 disabled:opacity-50 cursor-pointer shrink-0"
              >
                {applying ? "..." : "اعمال"}
              </button>
            </div>
          )}

          <p className="text-[11px] text-gray-500">
            کدهای آزمایشی: <span className="font-mono">ZOOD10</span> ·{" "}
            <span className="font-mono">WELCOME20</span> ·{" "}
            <span className="font-mono">VIP500</span>
          </p>
        </div>
      )}

      {/* Free shipping progress note */}
      <div
        className={`flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5 font-vazir text-[12px] ${
          hasFreeShipping
            ? "bg-emerald-50 text-emerald-700 border border-emerald-200/70"
            : "bg-gray-50 text-gray-600 border border-gray-200/70"
        }`}
      >
        <Truck className="h-4 w-4 shrink-0" />
        {hasFreeShipping ? (
          <span>سفارش شما شامل ارسال رایگان است.</span>
        ) : (
          <span>
            {formatPrice(remainingForFreeShipping)} تومان تا ارسال رایگان باقی مانده
            است.
          </span>
        )}
      </div>

      <div className="border-t border-gray-100 pt-4 flex items-center justify-between font-vazir">
        <span className="text-[15px] font-bold text-gray-900">
          مبلغ قابل پرداخت
        </span>
        <div className="flex items-baseline gap-1">
          <span className="text-[20px] font-bold text-black">
            {formatPrice(finalTotal) || "۰"}
          </span>
          <span className="text-[12px] text-gray-500">تومان</span>
        </div>
      </div>

      {children && <div className="pt-1">{children}</div>}
    </div>
  );
};

export default PriceData;
