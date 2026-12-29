"use client";

import { handleError } from "@/lib/utils/handleError";
import formatPrice from "@/lib/utils/formatPrice";
import { productType } from "@/types/poductType";
import axios from "axios";
import { Bookmark, Heart, ShoppingBag, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import toast from "react-hot-toast";

type discountVisibilityType = {
  [productId: string]: boolean;
};

const FavoritesUI = ({ favorites }: { favorites: productType[] }) => {
  const [favoriteItems, setFavoriteItems] = useState<productType[]>(favorites);
  const [discountVisibility, setDiscountVisibility] =
    useState<discountVisibilityType>({});

  const handleImageLoad = (productId: string) => {
    setDiscountVisibility((prev) => ({ ...prev, [productId]: true }));
  };

  const handleImageError = (productId: string) => {
    setDiscountVisibility((prev) => ({ ...prev, [productId]: false }));
  };

  const handleRemoveFavorite = async (
    e: React.MouseEvent,
    productId: string,
  ) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await axios.delete("/api/favorites", {
        data: { productId },
        withCredentials: true,
      });
      setFavoriteItems((prev) => prev.filter((item) => item.id !== productId));
      toast.success("محصول از علاقه‌مندی‌ها حذف شد", {
        className: "font-vazir text-[14px] sm:text-[16px] mt-10",
      });
    } catch (error) {
      handleError(error);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-5 sm:px-10 py-8 pb-24" dir="rtl">
      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-gray-200/80 bg-gradient-to-l from-gray-50 via-white to-gray-100 p-6 sm:p-8 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-black text-white">
            <Bookmark className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-vazir text-[22px] sm:text-[26px] font-bold text-gray-900">
              لیست علاقه‌مندی‌ها
            </h1>
            <p className="font-vazir text-[13px] text-gray-500">
              محصولات ذخیره‌شده برای خریدهای بعدی ({formatPrice(favoriteItems.length) || "۰"} کالا)
            </p>
          </div>
        </div>
      </div>

      {favoriteItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-4 rounded-3xl border border-dashed border-gray-300 bg-gray-50/50 py-20 px-6 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white border border-gray-200 text-gray-500 shadow-xs">
            <Heart className="h-7 w-7" />
          </div>
          <div className="space-y-1">
            <p className="font-vazir text-[18px] font-bold text-gray-900">
              هیچ محصولی در علاقه‌مندی‌ها نیست
            </p>
            <p className="font-vazir text-[13px] text-gray-500">
              می‌توانید محصولات مورد علاقه خود را در صفحه هر کالا ذخیره کنید.
            </p>
          </div>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 rounded-xl bg-black px-5 py-2.5 font-vazir text-[14px] font-bold text-white transition hover:bg-neutral-800"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>مشاهده محصولات</span>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {favoriteItems.map((product) => {
            const finalPrice =
              +product.price -
              (+product.price * product.discountPercent) / 100;

            return (
              <Link
                key={product.id}
                href={`/products/${product.slug}`}
                className="group flex flex-col justify-between rounded-2xl border border-gray-200/80 bg-white p-3.5 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-gray-300 hover:shadow-md"
              >
                <div>
                  <div className="relative overflow-hidden rounded-xl bg-gray-50">
                    {product.discountPercent > 0 &&
                      discountVisibility[product.id] !== false && (
                        <div className="absolute top-2.5 right-2.5 z-10 rounded-full bg-black px-2.5 py-1 font-vazir text-[11px] font-bold text-white shadow-xs">
                          {formatPrice(product.discountPercent)}%
                        </div>
                      )}

                    <button
                      type="button"
                      title="حذف از علاقه‌مندی‌ها"
                      onClick={(e) => handleRemoveFavorite(e, product.id)}
                      className="absolute top-2.5 left-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-red-200 bg-white/95 text-red-600 shadow-xs transition hover:bg-red-600 hover:text-white cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>

                    <Image
                      width={350}
                      height={350}
                      alt={product.name}
                      src={product.imageSrc}
                      onLoad={() => handleImageLoad(product.id)}
                      onError={() => handleImageError(product.id)}
                      className="aspect-square w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2">
                    <span className="font-vazir text-[11px] text-gray-500">
                      {product.category}
                    </span>
                    {product.brand && (
                      <span className="rounded-md bg-gray-100 px-2 py-0.5 font-vazir text-[11px] font-medium text-gray-700">
                        {product.brand}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-2 line-clamp-2 min-h-[44px] font-vazir text-[14px] sm:text-[15px] font-bold text-gray-900 leading-snug">
                    {product.name}
                  </h3>
                </div>

                <div className="mt-4 flex items-end justify-between border-t border-gray-100 pt-3">
                  {product.inStock === 0 ? (
                    <p className="font-vazir text-[14px] font-bold text-red-500">
                      ناموجود
                    </p>
                  ) : (
                    <>
                      <p className="font-vazir text-[15px] font-bold text-gray-900">
                        {formatPrice(String(finalPrice))}
                        <span className="mr-1 text-[12px] font-normal text-gray-500">
                          تومان
                        </span>
                      </p>
                      {product.discountPercent > 0 && (
                        <p className="font-vazir text-[12px] text-gray-400 line-through">
                          {formatPrice(product.price)}
                        </p>
                      )}
                    </>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default FavoritesUI;
