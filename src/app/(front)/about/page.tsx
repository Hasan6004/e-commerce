import type { Metadata } from "next";
import { Heart, ShieldCheck, Headphones, Truck } from "lucide-react";
import Image from "next/image";

export const metadata: Metadata = {
  title: "درباره ما",
  description: "آشنایی با فروشگاه اینترنتی زودبای، اهداف و ارزش‌های ما در خرید آنلاین امن و سریع.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 sm:px-10 py-8 pb-20 font-vazir" dir="rtl">
      <section className="rounded-3xl border border-gray-200/80 bg-gradient-to-l from-gray-50 via-white to-gray-100 p-8 sm:p-12 text-center shadow-xs">
        <div className="mb-5 flex justify-center">
          <div className="flex h-24 w-24 items-center justify-center rounded-3xl border border-gray-200 bg-white p-3 shadow-xs">
            <Image
              width={80}
              height={80}
              src="/images/zoodbuy_logo.png"
              alt="ZoodBuy Logo"
              className="h-full w-full object-contain dark:invert dark:brightness-110"
            />
          </div>
        </div>

        <h1 className="text-[28px] sm:text-[36px] font-bold text-gray-900 mb-4">
          درباره زودبای
        </h1>
        <p className="max-w-2xl mx-auto text-[14px] sm:text-[16px] leading-8 text-gray-600">
          فروشگاه آنلاین <span className="font-bold text-black">زودبای (ZoodBuy)</span>{" "}
          با هدف ایجاد بهترین تجربه‌ی خرید اینترنتی راه‌اندازی شده است. ما تلاش
          می‌کنیم محصولات باکیفیت و متنوع را با قیمت شفاف و ارسال سریع به دست
          شما برسانیم.
        </p>
      </section>

      <section className="my-12 rounded-3xl border border-gray-200/80 bg-white p-8 sm:p-10 text-center shadow-xs">
        <h2 className="text-[22px] sm:text-[26px] font-bold text-gray-900 mb-4">
          هدف ما
        </h2>
        <p className="text-gray-600 text-[14px] sm:text-[16px] leading-8 max-w-3xl mx-auto">
          هدف زودبای ساده است: ایجاد یک تجربه‌ی خرید آنلاین امن، سریع و لذت‌بخش.
          تیم ما با دقت محصولات را انتخاب و بررسی می‌کند تا شما با آرامش خاطر
          خرید کنید.
        </p>
      </section>

      <section>
        <h2 className="text-[22px] sm:text-[26px] font-bold text-gray-900 mb-6 text-center">
          ارزش‌های ما
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="rounded-2xl border border-gray-200/80 bg-white p-6 text-center shadow-xs transition hover:-translate-y-1 hover:shadow-md">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gray-100 text-gray-900">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-[17px] font-bold text-gray-900 mb-2">
              تضمین کیفیت
            </h3>
            <p className="text-gray-600 text-[13px] leading-relaxed">
              تمامی محصولات زودبای دارای ضمانت اصالت و سلامت فیزیکی هستند.
            </p>
          </div>

          <div className="rounded-2xl border border-gray-200/80 bg-white p-6 text-center shadow-xs transition hover:-translate-y-1 hover:shadow-md">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gray-100 text-gray-900">
              <Heart className="w-6 h-6" />
            </div>
            <h3 className="text-[17px] font-bold text-gray-900 mb-2">
              احترام به مشتری
            </h3>
            <p className="text-gray-600 text-[13px] leading-relaxed">
              رضایت و اعتماد مشتریان سرمایه اصلی فروشگاه زودبای است.
            </p>
          </div>

          <div className="rounded-2xl border border-gray-200/80 bg-white p-6 text-center shadow-xs transition hover:-translate-y-1 hover:shadow-md">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gray-100 text-gray-900">
              <Truck className="w-6 h-6" />
            </div>
            <h3 className="text-[17px] font-bold text-gray-900 mb-2">
              ارسال سریع
            </h3>
            <p className="text-gray-600 text-[13px] leading-relaxed">
              سفارش‌های شما با بسته‌بندی ایمن و در سریع‌ترین زمان ارسال می‌شوند.
            </p>
          </div>

          <div className="rounded-2xl border border-gray-200/80 bg-white p-6 text-center shadow-xs transition hover:-translate-y-1 hover:shadow-md">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gray-100 text-gray-900">
              <Headphones className="w-6 h-6" />
            </div>
            <h3 className="text-[17px] font-bold text-gray-900 mb-2">
              پشتیبانی پاسخگو
            </h3>
            <p className="text-gray-600 text-[13px] leading-relaxed">
              تیم پشتیبانی زودبای همیشه آماده پاسخگویی و راهنمایی شماست.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
