"use client";

import formatPrice from "@/lib/utils/formatPrice";
import { useEffect, useMemo, useState } from "react";
import Filters from "./Filters";
import { productType } from "@/types/poductType";
import Image from "next/image";
import Link from "next/link";
import sortDiscount from "@/lib/utils/sortDiscount";
import sortDes from "@/lib/utils/sortDes";
import sortAsc from "@/lib/utils/sortAsc";
import Pagination from "@/components/ui/pagination/Pagination";
import { ArrowUpDown, PackageSearch, SlidersHorizontal, Star, X } from "lucide-react";

type orderTypes = "most expensive" | "cheapest" | "most discount" | null;

const PAGE_SIZE = 12;

interface ProductsUIProps {
  products: productType[];
  enCategory?: string;
  initialSearch?: string;
  pageTitle?: string;
  pageSubtitle?: string;
}

export default function Products({
  products,
  enCategory = "",
  initialSearch = "",
  pageTitle = "همه محصولات",
  pageSubtitle = "مجموعه کامل کالاهای موجود در فروشگاه زودبای",
}: ProductsUIProps) {
  const baseProducts = useMemo(() => {
    const trimmed = initialSearch.trim().toLowerCase();
    if (!trimmed) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(trimmed) ||
        (p.brand ?? "").toLowerCase().includes(trimmed) ||
        p.category.toLowerCase().includes(trimmed),
    );
  }, [products, initialSearch]);

  const [filteredProducts, setFilteredProducts] =
    useState<productType[]>(baseProducts);
  const [toggleFilters, setToggleFilters] = useState<boolean>(false);
  const [selectedOrder, setSelectedOrder] = useState<orderTypes>(null);
  const [page, setPage] = useState<number>(1);

  useEffect(() => {
    setFilteredProducts(baseProducts);
    setPage(1);
  }, [baseProducts]);

  useEffect(() => {
    setPage(1);
  }, [filteredProducts, selectedOrder]);

  useEffect(() => {
    if (!toggleFilters) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setToggleFilters(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [toggleFilters]);

  const handleProductsOrder = (source: orderTypes): void => {
    setSelectedOrder((prev) => (prev === source ? null : source));
  };

  const displayedProducts = useMemo(() => {
    const list = [...filteredProducts];
    if (selectedOrder === "most discount") {
      return list.sort(sortDiscount);
    }
    if (selectedOrder === "most expensive") {
      return list.sort(sortDes);
    }
    if (selectedOrder === "cheapest") {
      return list.sort(sortAsc);
    }
    return list;
  }, [filteredProducts, selectedOrder]);

  const totalPages = Math.max(1, Math.ceil(displayedProducts.length / PAGE_SIZE));
  const paginatedProducts = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return displayedProducts.slice(start, start + PAGE_SIZE);
  }, [displayedProducts, page]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="bg-white min-h-screen px-5 sm:px-10 py-6" dir="rtl">
      {/* Page Header Banner */}
      <div className="mb-8 rounded-3xl border border-gray-200/80 bg-gradient-to-l from-gray-50 via-white to-gray-100 p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-vazir text-[22px] sm:text-[28px] font-bold text-gray-900">
              {pageTitle}
            </h1>
            <p className="mt-1.5 font-vazir text-[13px] sm:text-[15px] text-gray-600">
              {pageSubtitle}
            </p>
            {initialSearch.trim() && (
              <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-gray-300 bg-white px-3 py-1 font-vazir text-[12px] text-gray-700">
                <span>جست‌وجو:</span>
                <span className="font-bold text-black">{initialSearch}</span>
                <Link
                  href="/products"
                  className="text-gray-400 hover:text-black"
                  title="پاک کردن جست‌وجو"
                >
                  <X className="h-3.5 w-3.5" />
                </Link>
              </div>
            )}
          </div>

          <div className="inline-flex items-center self-start sm:self-center rounded-2xl border border-gray-200 bg-white px-4 py-2 font-vazir text-[13px] sm:text-[14px] font-medium text-gray-700 shadow-xs">
            <span>{formatPrice(displayedProducts.length) || "۰"} کالا</span>
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {toggleFilters && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            onClick={() => setToggleFilters(false)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="فیلتر محصولات"
            className="relative z-10 ml-auto h-full w-full max-w-[340px] overflow-y-auto bg-gray-50 p-5 shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <span className="font-vazir text-[16px] font-bold text-gray-900">
                فیلتر محصولات
              </span>
              <button
                type="button"
                aria-label="بستن فیلترها"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white border border-gray-200 text-gray-700 hover:bg-gray-100 cursor-pointer"
                onClick={() => setToggleFilters(false)}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <Filters
              updateProducts={setFilteredProducts}
              enCategory={enCategory}
              products={baseProducts}
            />
          </div>
        </div>
      )}

      {/* Main Layout: Sidebar (Right in RTL) + Products Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start pb-16">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3 sticky top-24">
          <Filters
            updateProducts={setFilteredProducts}
            enCategory={enCategory}
            products={baseProducts}
          />
        </aside>

        {/* Products Content */}
        <div className="lg:col-span-9 flex flex-col gap-5">
          {/* Sort & Mobile Filter Bar */}
          {baseProducts.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-200/80 bg-gray-50/70 px-4 py-3">
              <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
                <span className="hidden sm:inline-flex items-center gap-1.5 font-vazir text-[13px] font-medium text-gray-500 ml-2 shrink-0">
                  <ArrowUpDown className="h-4 w-4" />
                  مرتب‌سازی:
                </span>

                <button
                  type="button"
                  onClick={() => handleProductsOrder("most expensive")}
                  className={`shrink-0 rounded-xl px-3.5 py-1.5 font-vazir text-[12px] sm:text-[13px] transition cursor-pointer ${
                    selectedOrder === "most expensive"
                      ? "bg-black text-white font-bold shadow-xs"
                      : "bg-white border border-gray-200 text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  گران‌ترین
                </button>

                <button
                  type="button"
                  onClick={() => handleProductsOrder("cheapest")}
                  className={`shrink-0 rounded-xl px-3.5 py-1.5 font-vazir text-[12px] sm:text-[13px] transition cursor-pointer ${
                    selectedOrder === "cheapest"
                      ? "bg-black text-white font-bold shadow-xs"
                      : "bg-white border border-gray-200 text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  ارزان‌ترین
                </button>

                <button
                  type="button"
                  onClick={() => handleProductsOrder("most discount")}
                  className={`shrink-0 rounded-xl px-3.5 py-1.5 font-vazir text-[12px] sm:text-[13px] transition cursor-pointer ${
                    selectedOrder === "most discount"
                      ? "bg-black text-white font-bold shadow-xs"
                      : "bg-white border border-gray-200 text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  بیشترین تخفیف
                </button>
              </div>

              <button
                type="button"
                className="lg:hidden inline-flex items-center gap-1.5 rounded-xl border border-gray-300 bg-white px-3.5 py-1.5 font-vazir text-[12px] sm:text-[13px] font-medium text-gray-800 hover:bg-gray-100 cursor-pointer"
                onClick={() => setToggleFilters(true)}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>فیلترها</span>
              </button>
            </div>
          )}

          {/* Empty State */}
          {displayedProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-gray-300 bg-gray-50/50 py-20 text-center">
              <PackageSearch className="h-12 w-12 text-gray-400" />
              <p className="font-vazir text-[16px] font-bold text-gray-700">
                هیچ محصولی یافت نشد
              </p>
              <p className="font-vazir text-[13px] text-gray-500">
                فیلترها یا عبارت جست‌وجو را تغییر دهید تا کالاهای بیشتری ببینید.
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
                {paginatedProducts.map((product) => {
                  const productKey = product.id ?? product.slug;
                  const finalPrice =
                    +product.price -
                    (+product.price * product.discountPercent) / 100;

                  return (
                    <Link
                      key={productKey}
                      href={`/products/${product.slug}`}
                      className="group flex flex-col justify-between rounded-2xl border border-gray-200/80 bg-white p-3.5 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-gray-300 hover:shadow-md"
                    >
                      <div>
                        <div className="relative overflow-hidden rounded-xl bg-gray-50">
                          {product.discountPercent > 0 && (
                            <div className="absolute top-2.5 right-2.5 z-10 rounded-full bg-black px-2.5 py-1 font-vazir text-[11px] font-bold text-white shadow-xs">
                              {formatPrice(product.discountPercent)}%
                            </div>
                          )}
                          {product.inStock === 0 && (
                            <div className="absolute top-2.5 left-2.5 z-10 rounded-full bg-red-50 border border-red-200 px-2.5 py-1 font-vazir text-[11px] font-bold text-red-600">
                              ناموجود
                            </div>
                          )}
                          <Image
                            width={400}
                            height={400}
                            alt={product.name}
                            src={product.imageSrc}
                            className="aspect-square w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        </div>

                      <div className="mt-3.5 flex items-center justify-between gap-2">
                        <span className="font-vazir text-[11px] text-gray-500">
                          {product.category}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {(product.reviewCount ?? 0) > 0 && product.rating !== undefined && (
                            <span className="inline-flex items-center gap-0.5 font-vazir text-[11px] font-semibold text-amber-600">
                              <Star className="h-3 w-3 fill-amber-400 text-amber-500" />
                              {formatPrice(product.rating)}
                            </span>
                          )}
                          {product.brand && (
                            <span className="rounded-md bg-gray-100 px-2 py-0.5 font-vazir text-[11px] font-medium text-gray-700">
                              {product.brand}
                            </span>
                          )}
                        </div>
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
                          <div className="flex flex-col">
                            <p className="font-vazir text-[15px] font-bold text-gray-900">
                              {formatPrice(String(finalPrice))}
                              <span className="mr-1 text-[12px] font-normal text-gray-500">
                                تومان
                              </span>
                            </p>
                          </div>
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
              {totalPages > 1 && (
                <div className="pt-2">
                  <Pagination page={page} setPage={setPage} totalPages={totalPages} />
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
