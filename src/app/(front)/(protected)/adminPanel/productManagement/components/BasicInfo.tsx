import { Brands } from "@/lib/constants/brands";
import { categories } from "@/lib/constants/categories";
import { ChevronDown } from "lucide-react";
import React from "react";

export interface SpecRow {
  key: string;
  value: string;
}

export interface SizeStockRow {
  size: string;
  stock: string;
}

export interface ProductFormState {
  name: string;
  brand: string;
  category: string;
  price: string;
  discountPercent: string;
  inStock: string;
  hasSizeStock: boolean;
  sizeRows: SizeStockRow[];
  specRows: SpecRow[];
  color: string;
  imageSrc: string;
  description: string;
  isActive: boolean;
}

interface BasicInfoProps {
  form: ProductFormState;
  setForm: React.Dispatch<React.SetStateAction<ProductFormState>>;
  showBrandDropdown: boolean;
  setShowBrandDropdown: React.Dispatch<React.SetStateAction<boolean>>;
  showCategoryDropdown: boolean;
  setShowCategoryDropdown: React.Dispatch<React.SetStateAction<boolean>>;
}

const BasicInfo = ({
  form,
  setForm,
  showBrandDropdown,
  setShowBrandDropdown,
  showCategoryDropdown,
  setShowCategoryDropdown,
}: BasicInfoProps) => {
  return (
    <div className="flex flex-col gap-4 w-full font-vazir" dir="rtl">
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="product-name"
          className="text-[13px] font-semibold text-gray-700"
        >
          نام محصول
        </label>
        <input
          id="product-name"
          type="text"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder="مثلاً گوشی شیائومی Redmi Note 13"
          className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-[14px] text-gray-900 focus:border-black focus:bg-white focus:outline-none transition"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        {/* Category Dropdown */}
        <div className="relative">
          <label className="block mb-1.5 text-[13px] font-semibold text-gray-700">
            دسته‌بندی
          </label>
          <button
            type="button"
            onClick={() => {
              setShowCategoryDropdown(!showCategoryDropdown);
              setShowBrandDropdown(false);
            }}
            className="flex w-full items-center justify-between rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-[13px] text-gray-800 hover:bg-gray-100 cursor-pointer"
          >
            <span>{form.category || "انتخاب دسته"}</span>
            <ChevronDown className="h-4 w-4 text-gray-500" />
          </button>
          {showCategoryDropdown && (
            <ul className="absolute right-0 top-full mt-1 w-full bg-white shadow-xl border border-gray-200 rounded-xl z-50 max-h-[180px] overflow-auto">
              {categories.map((cat, i) => (
                <li
                  key={i}
                  className="px-3 py-2 hover:bg-gray-100 text-right text-gray-700 cursor-pointer text-[13px]"
                  onClick={() => {
                    const isShoe = cat.category === "کفش";
                    setForm((prev) => ({
                      ...prev,
                      category: cat.category,
                      hasSizeStock: isShoe ? true : prev.hasSizeStock,
                      sizeRows:
                        isShoe && prev.sizeRows.length === 0
                          ? [
                              { size: "40", stock: "2" },
                              { size: "41", stock: "3" },
                              { size: "42", stock: "3" },
                              { size: "43", stock: "2" },
                            ]
                          : prev.sizeRows,
                    }));
                    setShowCategoryDropdown(false);
                  }}
                >
                  {cat.category}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Brand Dropdown */}
        <div className="relative">
          <label className="block mb-1.5 text-[13px] font-semibold text-gray-700">
            برند
          </label>
          <button
            type="button"
            onClick={() => {
              setShowBrandDropdown(!showBrandDropdown);
              setShowCategoryDropdown(false);
            }}
            className="flex w-full items-center justify-between rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-[13px] text-gray-800 hover:bg-gray-100 cursor-pointer"
          >
            <span>{form.brand || "انتخاب برند"}</span>
            <ChevronDown className="h-4 w-4 text-gray-500" />
          </button>
          {showBrandDropdown && (
            <ul className="absolute left-0 top-full mt-1 w-full bg-white shadow-xl border border-gray-200 rounded-xl z-50 max-h-[180px] overflow-auto">
              <li
                className="px-3 py-2 hover:bg-gray-100 text-right text-gray-500 cursor-pointer text-[13px]"
                onClick={() => {
                  setForm({ ...form, brand: "" });
                  setShowBrandDropdown(false);
                }}
              >
                بدون برند
              </li>
              {Brands.map((brand, i) => (
                <li
                  key={i}
                  className="px-3 py-2 hover:bg-gray-100 text-right text-gray-700 cursor-pointer text-[13px]"
                  onClick={() => {
                    setForm({ ...form, brand });
                    setShowBrandDropdown(false);
                  }}
                >
                  {brand}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="product-description"
          className="text-[13px] font-semibold text-gray-700"
        >
          توضیحات محصول
        </label>
        <textarea
          id="product-description"
          rows={3}
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          placeholder="معرفی کامل ویژگی‌ها و کاربرد محصول..."
          className="rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-[14px] text-gray-900 focus:border-black focus:bg-white focus:outline-none resize-none"
        />
      </div>

      <label className="flex items-center gap-2 text-[14px] cursor-pointer text-gray-800">
        <input
          type="checkbox"
          className="h-4 w-4 accent-black"
          checked={form.isActive}
          onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
        />
        محصول فعال باشد
      </label>
    </div>
  );
};

export default BasicInfo;
