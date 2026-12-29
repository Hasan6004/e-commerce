import formatPrice from "@/lib/utils/formatPrice";
import { AlertTriangle, ArrowLeft } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export interface LowStockItem {
  id: string;
  slug: string;
  name: string;
  imageSrc: string;
  inStock: number;
}

const LowStock = ({ items = [] }: { items?: LowStockItem[] }) => {
  return (
    <div
      className="rounded-3xl border border-gray-200/80 bg-white p-6 shadow-xs"
      dir="rtl"
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <AlertTriangle className="h-4 w-4" />
          </div>
          <h2 className="font-vazir text-[17px] sm:text-[18px] font-bold text-gray-900">
            محصولات کم‌موجودی
          </h2>
        </div>

        <Link
          href="/adminPanel/productManagement"
          className="inline-flex items-center gap-1.5 font-vazir text-[13px] font-medium text-gray-700 hover:text-black transition"
        >
          <span>مدیریت محصولات</span>
          <ArrowLeft className="h-4 w-4" />
        </Link>
      </div>

      {items.length === 0 ? (
        <p className="font-vazir text-center text-gray-500 text-[14px] py-6">
          محصولی یافت نشد
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {items.map((product) => (
            <Link
              key={product.id}
              href={`/products/${product.slug}`}
              className="flex items-center gap-4 rounded-2xl border border-gray-200/80 bg-gray-50/70 p-4 transition hover:bg-white hover:shadow-sm"
            >
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-gray-200 bg-white">
                <Image
                  src={product.imageSrc}
                  width={80}
                  height={80}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex flex-col gap-1 min-w-0">
                <p className="font-vazir text-[14px] font-bold text-gray-900 line-clamp-1">
                  {product.name}
                </p>
                <span
                  className={`inline-flex w-fit rounded-full px-2.5 py-0.5 font-vazir text-[12px] font-semibold ${
                    product.inStock === 0
                      ? "bg-red-50 text-red-600 border border-red-200"
                      : "bg-amber-50 text-amber-700 border border-amber-200"
                  }`}
                >
                  {product.inStock === 0
                    ? "ناموجود"
                    : `موجودی: ${formatPrice(product.inStock)} عدد`}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default LowStock;
