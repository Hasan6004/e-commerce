"use client";

import { productType } from "@/types/poductType";
import { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import { ChevronDown, ChevronUp, RotateCcw, SlidersHorizontal } from "lucide-react";
import formatPrice from "@/lib/utils/formatPrice";
import { Brands } from "@/lib/constants/brands";
import converToLatin from "@/lib/utils/convertToLatin";
import categorySchemas from "@/types/categorySchemas";
import { Switch } from "@/components/ui/switch";

interface FiltersProps {
  updateProducts: React.Dispatch<React.SetStateAction<productType[]>>;
  enCategory: string;
  products: productType[];
}

type priceRangeTuple = [number, number];

interface FiltersType {
  brands: string[];
  isAvailable: boolean;
  priceRange: priceRangeTuple;
  categoryFilters?: Record<string, (string | number)[]>;
}

interface ToggleCategoryFilterState {
  [key: string]: boolean;
}

const baseFilters: FiltersType = {
  brands: [],
  isAvailable: false,
  priceRange: [0, Infinity],
};

const Filters = ({ updateProducts, enCategory, products }: FiltersProps) => {
  const [filtersState, setFiltersState] = useState<FiltersType>(baseFilters);
  const [toggleBrand, setToggleBrand] = useState<boolean>(true);
  const [togglePriceRange, setTogglePriceRange] = useState<boolean>(false);
  const [minPrice, setMinPrice] = useState<string>("");
  const [maxPrice, setMaxPrice] = useState<string>("");
  const [priceRangeError, setPriceRangeError] = useState<boolean>(false);
  const [toggleFilter, setToggleFilter] = useState<ToggleCategoryFilterState>(
    {},
  );

  const availableBrands = useMemo(() => {
    const productBrands = Array.from(
      new Set(
        products
          .map((p) => p.brand?.trim())
          .filter((b): b is string => Boolean(b)),
      ),
    );
    const merged = new Set([...productBrands, ...Brands]);
    return Array.from(merged);
  }, [products]);

  const isFiltersActive =
    filtersState.brands.length > 0 ||
    filtersState.isAvailable ||
    filtersState.priceRange[0] > 0 ||
    Number.isFinite(filtersState.priceRange[1]) ||
    (filtersState.categoryFilters &&
      Object.values(filtersState.categoryFilters).some(
        (item) => item.length > 0,
      ));

  const handleBrandChange = (brand: string): void => {
    setFiltersState((prev) => ({
      ...prev,
      brands: prev.brands.includes(brand)
        ? prev.brands.filter((item) => item !== brand)
        : [...prev.brands, brand],
    }));
  };

  const handleInStockChange = (): void => {
    setFiltersState((prev) => ({
      ...prev,
      isAvailable: !prev.isAvailable,
    }));
  };

  const handlePriceRangeChange = (): void => {
    setPriceRangeError(false);
    const min = converToLatin(minPrice) || 0;
    const rawMax = converToLatin(maxPrice);
    const max = rawMax ? Number(rawMax) : Infinity;
    if (max < +min) {
      setPriceRangeError(true);
      return;
    }
    setFiltersState((prev) => ({ ...prev, priceRange: [+min, max] }));
  };

  const handleCategoryFilterChange = (
    filterSource: string,
    filterValue: string | number,
  ): void => {
    setFiltersState((prev) => {
      const currentList = prev.categoryFilters?.[filterSource] ?? [];
      const exists = currentList.includes(filterValue);
      return {
        ...prev,
        categoryFilters: {
          ...prev.categoryFilters,
          [filterSource]: exists
            ? currentList.filter((item) => item !== filterValue)
            : [...currentList, filterValue],
        },
      };
    });
  };

  const handleCancelFilters = (): void => {
    if (enCategory !== "" && categorySchemas[enCategory]) {
      const initialCategoryFilterValues: Record<string, (string | number)[]> =
        {};
      Object.keys(categorySchemas[enCategory]).forEach((item) => {
        initialCategoryFilterValues[item] = [];
      });
      setFiltersState({
        brands: [],
        isAvailable: false,
        priceRange: [0, Infinity],
        categoryFilters: initialCategoryFilterValues,
      });
    } else {
      setFiltersState({
        brands: [],
        isAvailable: false,
        priceRange: [0, Infinity],
        categoryFilters: {},
      });
    }
    setMinPrice("");
    setMaxPrice("");
    setTogglePriceRange(false);
    setPriceRangeError(false);
  };

  const applyFilters = useCallback(
    (currentFilters: FiltersType): void => {
      let result = [...products];

      if (currentFilters.brands.length > 0) {
        result = result.filter(
          (item) => item.brand && currentFilters.brands.includes(item.brand),
        );
      }

      if (currentFilters.isAvailable) {
        result = result.filter((item) => item.inStock > 0);
      }

      result = result.filter((item) => {
        const finalPrice =
          +item.price - (+item.price * item.discountPercent) / 100;
        return (
          finalPrice >= currentFilters.priceRange[0] &&
          finalPrice <= currentFilters.priceRange[1]
        );
      });

      if (currentFilters.categoryFilters) {
        Object.entries(currentFilters.categoryFilters).forEach(
          ([filterKey, selectedValues]) => {
            if (selectedValues.length > 0) {
              result = result.filter((product) => {
                // Dedicated per-size inventory check for shoes when filtering by "سایز"
                if (filterKey === "سایز" && product.sizeStock) {
                  return selectedValues.some(
                    (val) => Number(product.sizeStock?.[String(val)] ?? 0) > 0,
                  );
                }

                const directVal = product[filterKey as keyof productType];
                const specEntry = Object.entries(product.specs ?? {}).find(
                  ([k]) => k.trim().toLowerCase() === filterKey.trim().toLowerCase(),
                );
                const specVal = specEntry?.[1] ?? product.specs?.[filterKey];
                if (specVal !== undefined && specVal !== null && String(specVal).trim() !== "") {
                  const target = String(specVal).toLowerCase();
                  return selectedValues.some((val) =>
                    target.includes(String(val).toLowerCase()),
                  );
                }

                const fallbackText =
                  `${String(directVal ?? "")} ${Object.values(product.specs ?? {}).join(" ")} ${product.name}`.toLowerCase();
                return selectedValues.some((val) =>
                  fallbackText.includes(String(val).toLowerCase()),
                );
              });
            }
          },
        );
      }

      updateProducts(result);
    },
    [products, updateProducts],
  );

  useEffect(() => {
    if (enCategory !== "" && categorySchemas[enCategory]) {
      const initialCategoryFilterValues: Record<string, (string | number)[]> =
        {};
      const initialToggleFilter: ToggleCategoryFilterState = {};
      Object.keys(categorySchemas[enCategory]).forEach((item) => {
        initialCategoryFilterValues[item] = [];
        initialToggleFilter[item] = false;
      });
      setFiltersState((prev) => ({
        ...prev,
        categoryFilters: initialCategoryFilterValues,
      }));
      setToggleFilter(initialToggleFilter);
    }
  }, [enCategory]);

  useEffect(() => {
    applyFilters(filtersState);
  }, [filtersState, applyFilters]);

  return (
    <div
      className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs"
      dir="rtl"
    >
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-gray-800" />
          <h2 className="font-vazir font-bold text-[17px] text-gray-900">
            فیلترها
          </h2>
        </div>

        {isFiltersActive && (
          <button
            type="button"
            className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-2.5 py-1 font-vazir text-[12px] font-medium text-red-600 transition hover:bg-red-100 cursor-pointer"
            onClick={handleCancelFilters}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>حذف فیلترها</span>
          </button>
        )}
      </div>

      {/* In-stock switch */}
      <label className="flex items-center justify-between py-4 border-b border-gray-100 cursor-pointer">
        <span className="font-vazir text-[14px] font-semibold text-gray-800">
          فقط کالاهای موجود
        </span>
        <div dir="ltr">
          <Switch
            aria-label="فقط کالاهای موجود"
            className="cursor-pointer"
            checked={filtersState.isAvailable}
            onCheckedChange={handleInStockChange}
          />
        </div>
      </label>

      {/* Brand Accordion */}
      <div className="border-b border-gray-100 py-3">
        <button
          type="button"
          className="flex w-full items-center justify-between py-1.5 text-right cursor-pointer"
          onClick={() => setToggleBrand(!toggleBrand)}
        >
          <span className="font-vazir text-[14px] font-semibold text-gray-800">
            برند
            {filtersState.brands.length > 0 && (
              <span className="mr-2 inline-flex items-center rounded-full bg-black px-2 py-0.5 text-[11px] text-white">
                {filtersState.brands.length}
              </span>
            )}
          </span>
          {toggleBrand ? (
            <ChevronUp className="h-4 w-4 text-gray-500" />
          ) : (
            <ChevronDown className="h-4 w-4 text-gray-500" />
          )}
        </button>

        {toggleBrand && (
          <div className="mt-2 max-h-[200px] space-y-1 overflow-y-auto pr-1">
            {availableBrands.map((item, index) => {
              const checked = filtersState.brands.includes(item);
              return (
                <Fragment key={item + index}>
                  <label className="flex items-center justify-between rounded-xl px-2.5 py-2 cursor-pointer transition hover:bg-gray-50">
                    <span className="font-vazir text-[14px] text-gray-700">
                      {item}
                    </span>
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded accent-black cursor-pointer"
                      checked={checked}
                      onChange={() => handleBrandChange(item)}
                    />
                  </label>
                </Fragment>
              );
            })}
          </div>
        )}
      </div>

      {/* Price Range Accordion */}
      <div className="py-3 border-b border-gray-100 last:border-b-0">
        <button
          type="button"
          className="flex w-full items-center justify-between py-1.5 text-right cursor-pointer"
          onClick={() => setTogglePriceRange(!togglePriceRange)}
        >
          <span className="font-vazir text-[14px] font-semibold text-gray-800">
            محدوده قیمت
          </span>
          {togglePriceRange ? (
            <ChevronUp className="h-4 w-4 text-gray-500" />
          ) : (
            <ChevronDown className="h-4 w-4 text-gray-500" />
          )}
        </button>

        {togglePriceRange && (
          <div className="mt-3 flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <label className="font-vazir text-[12px] text-gray-500">
                حداقل قیمت (تومان)
              </label>
              <input
                type="text"
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-center font-vazir text-[14px] text-gray-800 focus:border-black focus:bg-white focus:outline-none transition"
                placeholder={formatPrice("0")}
                value={minPrice}
                onChange={(e) => setMinPrice(formatPrice(e.target.value))}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="font-vazir text-[12px] text-gray-500">
                حداکثر قیمت (تومان)
              </label>
              <input
                type="text"
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-center font-vazir text-[14px] text-gray-800 focus:border-black focus:bg-white focus:outline-none transition"
                placeholder={formatPrice("50000000")}
                value={maxPrice}
                onChange={(e) => setMaxPrice(formatPrice(e.target.value))}
              />
            </div>
            <button
              type="button"
              className="w-full rounded-xl bg-black py-2.5 font-vazir text-[13px] font-bold text-white transition hover:bg-neutral-800 cursor-pointer"
              onClick={handlePriceRangeChange}
            >
              اعمال محدوده قیمت
            </button>
            {priceRangeError && (
              <p className="font-vazir text-[12px] text-red-500 font-medium text-center">
                حداکثر قیمت نمی‌تواند کمتر از حداقل باشد
              </p>
            )}
          </div>
        )}
      </div>

      {/* Category-specific Filters */}
      {enCategory &&
        categorySchemas[enCategory] &&
        filtersState.categoryFilters &&
        Object.entries(filtersState.categoryFilters).map((entry) => (
          <div
            key={entry[0]}
            className="border-t border-gray-100 py-3 first:border-t-0"
          >
            <button
              type="button"
              className="flex w-full items-center justify-between py-1.5 text-right cursor-pointer"
              onClick={() =>
                setToggleFilter({
                  ...toggleFilter,
                  [entry[0]]: !toggleFilter[entry[0]],
                })
              }
            >
              <span className="font-vazir text-[14px] font-semibold text-gray-800">
                {entry[0]}
              </span>
              {toggleFilter[entry[0]] ? (
                <ChevronUp className="h-4 w-4 text-gray-500" />
              ) : (
                <ChevronDown className="h-4 w-4 text-gray-500" />
              )}
            </button>

            {toggleFilter[entry[0]] && (
              <div className="mt-2 max-h-[200px] space-y-1 overflow-y-auto pr-1">
                {categorySchemas[enCategory][entry[0]]?.options?.map(
                  (item, index) => {
                    const checked =
                      filtersState.categoryFilters?.[entry[0]]?.includes(
                        item,
                      ) ?? false;
                    return (
                      <Fragment key={String(item) + String(index)}>
                        <label className="flex items-center justify-between rounded-xl px-2.5 py-2 cursor-pointer transition hover:bg-gray-50">
                          <span className="font-vazir text-[13px] text-gray-700">
                            {item}
                          </span>
                          <input
                            type="checkbox"
                            className="h-4 w-4 rounded accent-black cursor-pointer"
                            checked={checked}
                            onChange={() =>
                              handleCategoryFilterChange(entry[0], item)
                            }
                          />
                        </label>
                      </Fragment>
                    );
                  },
                )}
              </div>
            )}
          </div>
        ))}
    </div>
  );
};

export default Filters;
