import Slider from "../../features/Slider";
import { heroImages } from "@/lib/constants/heroImages";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Headphones, ShieldCheck, Sparkles, Truck } from "lucide-react";

const Hero = () => {
  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-8 pt-4 sm:pt-6">
      <div className="relative overflow-hidden rounded-3xl border border-gray-200/80 bg-gradient-to-br from-gray-50 via-white to-gray-100 dark:from-[#0f172a] dark:via-[#13203b] dark:to-[#0d1629] shadow-sm">
        {/* Subtle decorative background accents */}
        <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-black/[0.03] dark:bg-sky-400/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-black/[0.03] dark:bg-indigo-400/10 blur-3xl" />

        <div className="relative grid grid-cols-1 lg:grid-cols-12 items-center gap-8 p-5 sm:p-8 lg:p-12">
          {/* Showcase Slider (Left on desktop in RTL layout) */}
          <div className="order-2 lg:order-1 lg:col-span-6 w-full">
            <Slider>
              {heroImages.map((item) => (
                <Image
                  width={900}
                  height={650}
                  key={item.id}
                  src={item.img}
                  alt={item.alt}
                  priority={item.id === "tech"}
                  className="h-[260px] sm:h-[360px] lg:h-[430px] w-full object-cover"
                />
              ))}
            </Slider>
          </div>

          {/* Editorial Text & CTA (Right on desktop) */}
          <div
            className="order-1 lg:order-2 lg:col-span-6 flex flex-col items-center lg:items-start text-center lg:text-right gap-5"
            dir="rtl"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3.5 py-1.5 font-vazir text-[12px] sm:text-[13px] font-medium text-gray-700 shadow-xs">
              <Sparkles className="h-3.5 w-3.5 text-black" />
              فروشگاه آنلاین زودبای • انتخاب هوشمندانه
            </span>

            <h1 className="font-vazir font-bold text-[30px] sm:text-[42px] xl:text-[50px] leading-[1.45] text-gray-900">
              از تکنولوژی تا پوشاک،
              <br />
              <span className="text-gray-500">با خیال راحت خرید کن</span>
            </h1>

            <p className="font-vazir text-[14px] sm:text-[16px] leading-relaxed text-gray-600 max-w-xl">
              مجموعه‌ای منتخب از محصولات دیجیتال، کتاب، پوشاک و لوازم خانگی با
              ضمانت اصالت کالا، قیمت شفاف و ارسال سریع به سراسر کشور.
            </p>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-1">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 rounded-xl bg-black px-6 py-3 font-vazir text-[14px] sm:text-[15px] font-bold text-white shadow-sm transition hover:bg-neutral-800"
              >
                <span>مشاهده محصولات</span>
                <ArrowLeft className="h-4 w-4" />
              </Link>
              <Link
                href="/products/off"
                className="inline-flex items-center rounded-xl border border-gray-300 bg-white px-5 py-3 font-vazir text-[14px] sm:text-[15px] font-medium text-gray-800 transition hover:bg-gray-100"
              >
                تخفیف‌های ویژه
              </Link>
            </div>

            {/* Trust highlights */}
            <div className="mt-2 flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 border-t border-gray-200/80 pt-5 w-full font-vazir text-[12px] sm:text-[13px] text-gray-600">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-gray-800" />
                <span>تضمین اصالت کالا</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Truck className="h-4 w-4 text-gray-800" />
                <span>ارسال سریع سراسری</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Headphones className="h-4 w-4 text-gray-800" />
                <span>پشتیبانی پاسخگو</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
