import type { Metadata } from "next";
import { ArrowLeft, PackageSearch } from "lucide-react";
import Link from "next/link";

export const metadata: Metadata = {
  title: "پیگیری سفارش",
  description: "راهنمای مشاهده وضعیت و پیگیری سفارش‌های ثبت‌شده در حساب کاربری زودبای.",
  alternates: { canonical: "/tracking" },
};

const steps = [
  {
    num: "۱",
    title: "ورود به حساب کاربری",
    desc: "با ایمیل و رمز عبور خود وارد پنل کاربری شوید.",
  },
  {
    num: "۲",
    title: "مراجعه به بخش سفارشات",
    desc: "از منوی کاربری گزینه «سفارشات» را انتخاب کنید.",
  },
  {
    num: "۳",
    title: "مشاهده وضعیت و کد پیگیری",
    desc: "وضعیت لحظه‌ای سفارش (جاری، حمل شده، تحویل شده) را مشاهده کنید.",
  },
];

export default function TrackingPage() {
  return (
    <div className="mx-auto max-w-4xl px-5 sm:px-10 py-8 pb-20 font-vazir" dir="rtl">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-3xl border border-gray-200/80 bg-gradient-to-l from-gray-50 via-white to-gray-100 p-6 sm:p-8 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-black text-white">
            <PackageSearch className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-[22px] sm:text-[26px] font-bold text-gray-900">
              پیگیری سفارش
            </h1>
            <p className="text-[13px] text-gray-500">
              مراحل ساده مشاهده وضعیت سفارش‌های ثبت‌شده در زودبای
            </p>
          </div>
        </div>

        <Link
          href="/orders"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-black px-5 py-2.5 text-[14px] font-bold text-white hover:bg-neutral-800 transition"
        >
          <span>مشاهده سفارش‌های من</span>
          <ArrowLeft className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {steps.map((s) => (
          <div
            key={s.num}
            className="rounded-2xl border border-gray-200/80 bg-white p-6 shadow-xs flex flex-col gap-3"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-black text-white font-bold text-[14px]">
              {s.num}
            </div>
            <h2 className="text-[16px] font-bold text-gray-900">{s.title}</h2>
            <p className="text-[13px] leading-relaxed text-gray-600">{s.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
