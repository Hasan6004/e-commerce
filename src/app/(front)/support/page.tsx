import type { Metadata } from "next";
import { ArrowLeft, Headphones, Mail, MessageSquare } from "lucide-react";
import Link from "next/link";

export const metadata: Metadata = {
  title: "پشتیبانی آنلاین",
  description: "راه‌های ارتباط با تیم پشتیبانی فروشگاه اینترنتی زودبای و ساعات پاسخگویی.",
  alternates: { canonical: "/support" },
};

export default function SupportPage() {
  return (
    <div className="mx-auto max-w-4xl px-5 sm:px-10 py-8 pb-20 font-vazir" dir="rtl">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-3xl border border-gray-200/80 bg-gradient-to-l from-gray-50 via-white to-gray-100 p-6 sm:p-8 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-black text-white">
            <Headphones className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-[22px] sm:text-[26px] font-bold text-gray-900">
              پشتیبانی آنلاین
            </h1>
            <p className="text-[13px] text-gray-500">
              تیم پشتیبانی زودبای آماده پاسخگویی به سوالات و پیگیری درخواست‌های شماست
            </p>
          </div>
        </div>

        <Link
          href="/contact"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-black px-5 py-2.5 text-[14px] font-bold text-white hover:bg-neutral-800 transition"
        >
          <span>ارسال پیام به پشتیبانی</span>
          <ArrowLeft className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="rounded-2xl border border-gray-200/80 bg-white p-6 shadow-xs space-y-2">
          <MessageSquare className="h-6 w-6 text-gray-900 mb-2" />
          <h2 className="text-[16px] font-bold text-gray-900">
            ساعات پاسخگویی
          </h2>
          <p className="text-[14px] leading-relaxed text-gray-600">
            پشتیبانی تلفنی و آنلاین همه‌روزه از ساعت ۹ صبح تا ۹ شب فعال است.
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200/80 bg-white p-6 shadow-xs space-y-2">
          <Mail className="h-6 w-6 text-gray-900 mb-2" />
          <h2 className="text-[16px] font-bold text-gray-900">
            پاسخ‌دهی سریع
          </h2>
          <p className="text-[14px] leading-relaxed text-gray-600">
            پیام‌های ارسالی از طریق ایمیل support@zoodbuy.com و فرم تماس در کوتاه‌ترین زمان بررسی می‌شوند.
          </p>
        </div>
      </div>
    </div>
  );
}
