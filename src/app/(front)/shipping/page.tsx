import type { Metadata } from "next";
import { Clock, PackageCheck, Truck } from "lucide-react";

export const metadata: Metadata = {
  title: "شرایط ارسال",
  description: "شرایط ارسال سفارش‌ها، زمان تحویل و ارسال رایگان بالای ۷۰۰ هزار تومان در زودبای.",
  alternates: { canonical: "/shipping" },
};

export default function ShippingPage() {
  return (
    <div className="mx-auto max-w-4xl px-5 sm:px-10 py-8 pb-20 font-vazir" dir="rtl">
      <div className="mb-8 flex items-center gap-3 rounded-3xl border border-gray-200/80 bg-gradient-to-l from-gray-50 via-white to-gray-100 p-6 sm:p-8 shadow-xs">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-black text-white">
          <Truck className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-[22px] sm:text-[26px] font-bold text-gray-900">
            شرایط ارسال
          </h1>
          <p className="text-[13px] text-gray-500">
            ارسال سفارش‌ها از طریق پست پیشتاز و شرکت‌های حمل و نقل معتبر
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="rounded-2xl border border-gray-200/80 bg-white p-6 shadow-xs space-y-2">
          <Clock className="h-6 w-6 text-gray-900 mb-2" />
          <h2 className="text-[16px] font-bold text-gray-900">زمان تحویل</h2>
          <p className="text-[13px] leading-relaxed text-gray-600">
            مدت زمان ارسال بسته به مقصد بین ۲ تا ۵ روز کاری است.
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200/80 bg-white p-6 shadow-xs space-y-2">
          <Truck className="h-6 w-6 text-gray-900 mb-2" />
          <h2 className="text-[16px] font-bold text-gray-900">ارسال رایگان</h2>
          <p className="text-[13px] leading-relaxed text-gray-600">
            سفارش‌های بالای ۷۰۰ هزار تومان به‌صورت رایگان ارسال می‌شوند.
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200/80 bg-white p-6 shadow-xs space-y-2">
          <PackageCheck className="h-6 w-6 text-gray-900 mb-2" />
          <h2 className="text-[16px] font-bold text-gray-900">پیگیری آنلاین</h2>
          <p className="text-[13px] leading-relaxed text-gray-600">
            امکان مشاهده وضعیت ارسال سفارش در هر لحظه از طریق پنل کاربری وجود دارد.
          </p>
        </div>
      </div>
    </div>
  );
}
