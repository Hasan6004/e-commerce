import Link from "next/link";
import { Truck, ArrowLeft, Sparkles } from "lucide-react";

const Banner = () => {
  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-8 mt-10 sm:mt-14" dir="rtl">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-l from-neutral-950 via-zinc-900 to-neutral-800 dark:from-[#101c36] dark:via-[#17284d] dark:to-[#0f172a] text-white shadow-lg border border-white/10 dark:border-sky-300/15">
        {/* Subtle decorative background accents */}
        <div className="pointer-events-none absolute -top-24 -left-24 h-64 w-64 rounded-full bg-white/5 dark:bg-sky-400/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-10 h-56 w-56 rounded-full bg-white/5 dark:bg-indigo-400/10 blur-3xl" />

        <div className="relative flex flex-col md:flex-row items-center justify-between gap-6 px-6 py-8 sm:px-10 sm:py-9">
          {/* Text & icon content */}
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-right">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/10 border border-white/15 backdrop-blur-sm">
              <Truck className="h-7 w-7 text-white" />
            </div>

            <div className="flex flex-col gap-2">
              <div className="inline-flex items-center justify-center sm:justify-start gap-1.5 text-[12px] sm:text-[13px] font-vazir text-gray-300">
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                <span>پیشنهاد ویژه ارسال زودبای</span>
              </div>
              <h3 className="font-vazir text-[19px] sm:text-[24px] md:text-[26px] font-bold tracking-tight text-white">
                ارسال رایگان برای خریدهای بالای ۷۰۰ هزار تومان
              </h3>
              <p className="font-vazir text-[13px] sm:text-[15px] text-gray-300">
                تحویل سریع و مطمئن به سراسر کشور با بسته‌بندی ایمن
              </p>
            </div>
          </div>

          {/* CTA Actions */}
          <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 rounded-xl bg-white! px-5 py-3 font-vazir text-[14px] sm:text-[15px] font-bold text-slate-950! shadow-sm transition hover:bg-slate-200!"
            >
              <span>شروع خرید</span>
              <ArrowLeft className="h-4 w-4 text-slate-950!" />
            </Link>
            <Link
              href="/shipping"
              className="inline-flex items-center rounded-xl border border-white/25 bg-white/10 px-4 py-3 font-vazir text-[13px] sm:text-[14px] font-medium text-white! transition hover:bg-white/20"
            >
              شرایط ارسال
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Banner;
