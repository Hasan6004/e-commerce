"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  PackageCheck,
  ShoppingBag,
} from "lucide-react";

function PaymentConfirmContent() {
  const searchParams = useSearchParams();
  const code = searchParams.get("code");
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const handleCopy = async () => {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard permission failure
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-5 py-12 sm:py-16" dir="rtl">
      <div className="flex flex-col items-center gap-6 rounded-3xl border border-gray-200/80 bg-white p-8 sm:p-10 text-center shadow-sm">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600">
          <CheckCircle2 className="h-10 w-10" />
        </div>

        <div className="space-y-2">
          <h1 className="font-vazir font-bold text-[20px] sm:text-[26px] text-gray-900">
            سفارش شما با موفقیت ثبت شد!
          </h1>
          <p className="font-vazir text-[14px] sm:text-[15px] text-gray-500">
            از خرید شما متشکریم. سفارش شما در حال پردازش است.
          </p>
        </div>

        {code && (
          <div className="flex flex-col items-center gap-2 rounded-2xl border border-gray-200 bg-gray-50 px-6 py-4 w-full max-w-sm">
            <span className="font-vazir text-[12px] text-gray-500">
              کد پیگیری سفارش
            </span>
            <div className="flex items-center justify-center gap-3">
              <span className="font-vazir text-[20px] font-bold tracking-wider text-black">
                {code}
              </span>
              <button
                type="button"
                onClick={handleCopy}
                aria-label="کپی کد پیگیری"
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 font-vazir text-[12px] font-semibold transition cursor-pointer ${
                  copied
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border-gray-200 bg-white text-gray-700 hover:bg-gray-100"
                }`}
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>کپی شد</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>کپی</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row w-full sm:w-auto items-center justify-center gap-3 pt-2">
          <Link
            href="/orders"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-black px-6 py-3 font-vazir text-[14px] sm:text-[15px] font-bold text-white shadow-sm transition hover:bg-neutral-800"
          >
            <PackageCheck className="h-4 w-4" />
            <span>پیگیری سفارش</span>
          </Link>
          <Link
            href="/products"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-6 py-3 font-vazir text-[14px] sm:text-[15px] font-medium text-gray-800 transition hover:bg-gray-100"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>ادامه خرید</span>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}

const PaymentConfirmPage = () => {
  return (
    <Suspense
      fallback={
        <p className="text-center font-vazir text-[16px] mt-10">
          در حال بارگذاری...
        </p>
      }
    >
      <PaymentConfirmContent />
    </Suspense>
  );
};

export default PaymentConfirmPage;
