import type { Metadata } from "next";
import { HelpCircle } from "lucide-react";

export const metadata: Metadata = {
  title: "سوالات متداول",
  description: "پاسخ به پرسش‌های پرتکرار درباره ثبت سفارش، زمان ارسال و شرایط بازگشت کالا در زودبای.",
  alternates: { canonical: "/FAQ" },
};

const faqs = [
  {
    q: "چطور می‌توانم سفارشم را ثبت کنم؟",
    a: "پس از انتخاب محصول مورد نظر و اضافه کردن آن به سبد خرید، وارد صفحه تسویه‌حساب شوید، آدرس تحویل را انتخاب کرده و سفارش خود را ثبت کنید.",
  },
  {
    q: "مدت زمان ارسال سفارش‌ها چقدر است؟",
    a: "سفارش‌ها معمولاً بین ۲ تا ۵ روز کاری از طریق پست پیشتاز یا شرکت‌های حمل و نقل معتبر به دست مشتری می‌رسند.",
  },
  {
    q: "شرایط ارسال رایگان چیست؟",
    a: "برای تمامی خریدهای بالای ۷۰۰ هزار تومان، هزینه ارسال به‌صورت خودکار رایگان محاسبه می‌شود.",
  },
  {
    q: "آیا امکان بازگشت کالا وجود دارد؟",
    a: "بله، در صورت وجود مشکل یا مغایرت می‌توانید تا ۷ روز پس از تحویل کالا درخواست بازگشت ثبت کنید.",
  },
];

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-4xl px-5 sm:px-10 py-8 pb-20 font-vazir" dir="rtl">
      <div className="mb-8 flex items-center gap-3 rounded-3xl border border-gray-200/80 bg-gradient-to-l from-gray-50 via-white to-gray-100 p-6 sm:p-8 shadow-xs">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-black text-white">
          <HelpCircle className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-[22px] sm:text-[26px] font-bold text-gray-900">
            سوالات متداول
          </h1>
          <p className="text-[13px] text-gray-500">
            پاسخ به پرسش‌های پرتکرار درباره خرید، ارسال و بازگشت کالا
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {faqs.map((item, idx) => (
          <div
            key={idx}
            className="rounded-2xl border border-gray-200/80 bg-white p-5 sm:p-6 shadow-xs transition hover:border-gray-300"
          >
            <h2 className="text-[16px] sm:text-[17px] font-bold text-gray-900 mb-2">
              {item.q}
            </h2>
            <p className="text-[14px] leading-relaxed text-gray-600">{item.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
