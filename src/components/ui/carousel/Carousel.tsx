"use client";

import formatPrice from "@/lib/utils/formatPrice";
import Link from "next/link";
import { useRef } from "react";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import Image from "next/image";
import { productType } from "@/types/poductType";

export default function ProductCarousel({
  products,
}: {
  products?: productType[];
}) {
  const carouselRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: "left" | "right") => {
    if (carouselRef.current) {
      const card = carouselRef.current.querySelector("a");
      if (!card) return;
      const cardWidth = (card as HTMLElement).offsetWidth + 20;
      carouselRef.current.scrollBy({
        left: direction === "left" ? -cardWidth : cardWidth,
        behavior: "smooth",
      });
    }
  };

  return (
    <div className="relative w-full" dir="ltr">
      {/* Prev Button */}
      <button
        type="button"
        aria-label="محصول قبلی"
        onClick={() => scroll("left")}
        className="absolute -left-2 sm:-left-4 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 bg-white/90 text-black shadow-md backdrop-blur-sm z-10 cursor-pointer transition hover:bg-white hover:scale-105"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>

      {/* Carousel */}
      <div
        ref={carouselRef}
        className="flex gap-4 sm:gap-5 overflow-x-auto scroll-smooth no-scrollbar py-2 px-1"
      >
        {products?.map((p) => {
          const finalPrice = +p.price - (+p.price * p.discountPercent) / 100;
          return (
            <Link
              key={p.id}
              href={`/products/${p.slug}`}
              dir="rtl"
              className="group min-w-[70%] sm:min-w-[42%] md:min-w-[30%] lg:min-w-[22%] flex flex-col justify-between rounded-2xl border border-gray-200/80 bg-white dark:!bg-[#172440] dark:hover:!bg-[#1d2e52] p-3.5 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-gray-300 hover:shadow-md"
            >
              <div>
                <div className="relative overflow-hidden rounded-xl bg-gray-50">
                  <div className="absolute top-2.5 right-2.5 z-10 rounded-full bg-black px-2.5 py-1 font-vazir text-[11px] font-bold text-white shadow-xs">
                    {formatPrice(p.discountPercent)}%
                  </div>
                  <Image
                    width={350}
                    height={350}
                    src={p.imageSrc}
                    alt={p.name}
                    className="aspect-square w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>

                <div className="mt-3 flex items-center justify-between gap-2">
                  <span className="font-vazir text-[11px] text-gray-500">
                    {p.category}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {(p.reviewCount ?? 0) > 0 && p.rating !== undefined && (
                      <span className="inline-flex items-center gap-0.5 font-vazir text-[11px] font-semibold text-amber-600">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-500" />
                        {formatPrice(p.rating)}
                      </span>
                    )}
                    {p.brand && (
                      <span className="rounded-md bg-gray-100 px-2 py-0.5 font-vazir text-[11px] font-medium text-gray-700">
                        {p.brand}
                      </span>
                    )}
                  </div>
                </div>

                <h3 className="mt-2 line-clamp-2 min-h-[42px] font-vazir text-[14px] sm:text-[15px] font-bold text-gray-900 leading-snug">
                  {p.name}
                </h3>
              </div>

              <div className="mt-3 flex items-end justify-between border-t border-gray-100 pt-3">
                <p className="font-vazir text-[14px] sm:text-[15px] font-bold text-gray-900">
                  {formatPrice(String(finalPrice))}
                  <span className="mr-1 text-[11px] font-normal text-gray-500">
                    تومان
                  </span>
                </p>
                <p className="font-vazir text-[12px] text-gray-400 line-through">
                  {formatPrice(p.price)}
                </p>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Next Button */}
      <button
        type="button"
        aria-label="محصول بعدی"
        onClick={() => scroll("right")}
        className="absolute -right-2 sm:-right-4 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 bg-white/90 text-black shadow-md backdrop-blur-sm z-10 cursor-pointer transition hover:bg-white hover:scale-105"
      >
        <ChevronRight className="h-5 w-5" />
      </button>
    </div>
  );
}
