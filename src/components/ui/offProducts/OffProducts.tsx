import { getProducts } from "@/lib/products/queries";
import ProductCarousel from "../carousel/Carousel";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

const OffProducts = async () => {
  const response = await getProducts({ list: "discounted", limit: 7 });

  if (response.error) {
    console.error("Error fetching discounted products:", response.error);
    return (
      <p className="text-center font-vazir text-[16px] mt-10">
        {response.error}
      </p>
    );
  }

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-8 mt-10 sm:mt-14 mb-10" dir="rtl">
      <div className="relative overflow-hidden rounded-3xl border border-gray-200/80 bg-gradient-to-br from-gray-50 via-white to-gray-100 p-6 sm:p-10 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
          <div className="text-center sm:text-right">
            <span className="inline-block rounded-full bg-amber-50 border border-amber-200 px-3 py-0.5 font-vazir text-[11px] font-bold text-amber-800 mb-2">
              فروش ویژه محدود
            </span>
            <h2 className="font-vazir text-[24px] sm:text-[30px] md:text-[34px] font-bold text-gray-900">
              تخفیف‌دارها
            </h2>
          </div>

          <Link
            href="/products/off"
            className="inline-flex items-center justify-center gap-1.5 font-vazir text-[13px] sm:text-[14px] font-medium text-gray-700 hover:text-black transition"
          >
            <span>مشاهده همه تخفیف‌ها</span>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </div>

        <ProductCarousel products={response.products ?? []} />
      </div>
    </section>
  );
};

export default OffProducts;
