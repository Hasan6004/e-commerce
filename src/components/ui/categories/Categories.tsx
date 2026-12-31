import { categories } from "@/lib/constants/categories";
import { ArrowLeft } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const Categories = ({
  headingLevel = "h2",
}: {
  headingLevel?: "h1" | "h2";
}) => {
  const HeadingTag = headingLevel;
  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-8 mt-10 sm:mt-14" dir="rtl">
      <div className="relative overflow-hidden rounded-3xl border border-gray-200/80 bg-gradient-to-br from-gray-50 via-white to-gray-100 p-6 sm:p-10 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
          <div className="text-center sm:text-right">
            <span className="inline-block rounded-full bg-gray-100 border border-gray-200 px-3 py-0.5 font-vazir text-[11px] font-bold text-gray-700 mb-2">
              دسترسی سریع به بخش‌ها
            </span>
            <HeadingTag className="font-vazir text-[24px] sm:text-[30px] md:text-[34px] font-bold text-gray-900">
              دسته‌بندی‌ کالاها
            </HeadingTag>
          </div>

          <Link
            href="/products"
            className="inline-flex items-center justify-center gap-1.5 font-vazir text-[13px] sm:text-[14px] font-medium text-gray-700 hover:text-black transition"
          >
            <span>مشاهده همه محصولات</span>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {categories.map((cat) => (
            <Link
              key={cat.category}
              href={`/category/${encodeURIComponent(cat.enCategory)}`}
              className="group flex flex-col items-center justify-between rounded-2xl border border-gray-200/80 bg-white dark:!bg-[#172440] dark:hover:!bg-[#1d2e52] p-5 sm:p-6 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-gray-300 hover:shadow-md"
            >
              <div className="h-24 w-24 sm:h-28 sm:w-28 rounded-full bg-[#f3f4f6] p-1.5 ring-1 ring-gray-200/70 overflow-hidden transition-transform duration-300 group-hover:scale-105">
                <Image
                  width={300}
                  height={300}
                  src={cat.img}
                  alt={cat.category}
                  className="h-full w-full rounded-full object-cover"
                />
              </div>

              <div className="mt-4 flex flex-col items-center text-center">
                <p className="font-vazir font-bold text-[15px] sm:text-[17px] text-gray-900">
                  {cat.category}
                </p>
                <span className="mt-1.5 inline-flex items-center gap-1 font-vazir text-[12px] text-gray-500 group-hover:text-black transition-colors">
                  <span>مشاهده</span>
                  <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-x-0.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Categories;
