"use client";

import { categories } from "@/lib/constants/categories";
import { handleError } from "@/lib/utils/handleError";
import formatPrice from "@/lib/utils/formatPrice";
import { productType } from "@/types/poductType";
import axios from "axios";
import { Package, Plus, Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import ProductsTable from "./components/ProductsTable";
import Pagination from "./components/Pagination";
import BasicInfo, { ProductFormState } from "./components/BasicInfo";
import StepIndicator from "./components/StepIndicator";

const emptyForm: ProductFormState = {
  name: "",
  brand: "",
  category: "",
  price: "",
  discountPercent: "0",
  inStock: "10",
  color: "",
  imageSrc: "/images/zoodbuy_logo.png",
  description: "",
  isActive: true,
};

const ITEMS_PER_PAGE = 8;

const ProductManagementUI = ({ products }: { products: productType[] }) => {
  const [productsList, setProductsList] = useState<productType[]>(products);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [page, setPage] = useState<number>(1);

  const [form, setForm] = useState<ProductFormState>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showModal, setShowModal] = useState<boolean>(false);
  const [showCategoryDropdown, setShowCategoryDropdown] =
    useState<boolean>(false);
  const [showBrandDropdown, setShowBrandDropdown] = useState<boolean>(false);
  const [step, setStep] = useState<number>(1);
  const [saving, setSaving] = useState<boolean>(false);

  const filteredProducts = useMemo(() => {
    return productsList.filter((p) => {
      const matchesCategory =
        selectedCategory === "all" || p.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.brand ?? "").toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [productsList, selectedCategory, searchQuery]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / ITEMS_PER_PAGE),
  );
  const paginatedProducts = useMemo(() => {
    const start = (page - 1) * ITEMS_PER_PAGE;
    return filteredProducts.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredProducts, page]);

  const closeModal = () => {
    setShowModal(false);
    setEditingId(null);
    setStep(1);
    setShowBrandDropdown(false);
    setShowCategoryDropdown(false);
    setForm(emptyForm);
  };

  const handleOpenEdit = (product: productType) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      brand: product.brand ?? "",
      category: product.category,
      price: String(product.price),
      discountPercent: String(product.discountPercent),
      inStock: String(product.inStock),
      color: product.color ?? "",
      imageSrc: product.imageSrc,
      description: product.description,
      isActive: product.isActive,
    });
    setStep(1);
    setShowModal(true);
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      await axios.delete("/api/products", {
        data: { id },
        withCredentials: true,
      });
      setProductsList((prev) => prev.filter((item) => item.id !== id));
      toast.success("محصول با موفقیت حذف شد", {
        className: "font-vazir text-[14px] mt-10",
      });
    } catch (error) {
      handleError(error);
    }
  };

  const handleNextOrSave = async () => {
    if (step === 1) {
      if (!form.name.trim() || !form.category.trim()) {
        toast.error("لطفا نام محصول و دسته‌بندی را وارد کنید", {
          className: "font-vazir text-[14px] mt-10",
        });
        return;
      }
      setStep(2);
      return;
    }

    if (!form.price || Number.isNaN(Number(form.price))) {
      toast.error("لطفا قیمت معتبر وارد کنید", {
        className: "font-vazir text-[14px] mt-10",
      });
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...(editingId ? { id: editingId } : {}),
        name: form.name.trim(),
        brand: form.brand.trim() || null,
        category: form.category,
        price: Number(form.price),
        discountPercent: Number(form.discountPercent) || 0,
        inStock: Number(form.inStock) || 0,
        color: form.color.trim() || undefined,
        imageSrc: form.imageSrc.trim() || "/images/zoodbuy_logo.png",
        description: form.description.trim(),
        isActive: form.isActive,
      };

      if (editingId) {
        const res = await axios.put<{ product: productType }>(
          "/api/products",
          payload,
          { withCredentials: true },
        );
        setProductsList((prev) =>
          prev.map((item) =>
            item.id === editingId ? res.data.product : item,
          ),
        );
        toast.success("محصول با موفقیت ویرایش شد", {
          className: "font-vazir text-[14px] mt-10",
        });
      } else {
        const res = await axios.post<{ product: productType }>(
          "/api/products",
          payload,
          { withCredentials: true },
        );
        setProductsList((prev) => [res.data.product, ...prev]);
        toast.success("محصول جدید با موفقیت اضافه شد", {
          className: "font-vazir text-[14px] mt-10",
        });
      }
      closeModal();
    } catch (error) {
      handleError(error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 pb-20" dir="rtl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-3xl border border-gray-200/80 bg-gradient-to-l from-gray-50 via-white to-gray-100 p-6 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-black text-white">
            <Package className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-vazir text-[20px] sm:text-[24px] font-bold text-gray-900">
              مدیریت محصولات
            </h1>
            <p className="font-vazir text-[13px] text-gray-500">
              {formatPrice(filteredProducts.length) || "۰"} محصول ثبت‌شده
            </p>
          </div>
        </div>

        <button
          type="button"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-black px-5 py-2.5 font-vazir text-[14px] font-bold text-white shadow-sm transition hover:bg-neutral-800 cursor-pointer"
          onClick={() => {
            setEditingId(null);
            setForm(emptyForm);
            setStep(1);
            setShowModal(true);
          }}
        >
          <Plus className="h-4 w-4" />
          <span>افزودن محصول</span>
        </button>
      </div>

      {/* Filters Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            placeholder="جست‌وجوی نام یا برند محصول..."
            className="w-full rounded-xl border border-gray-200 bg-white pl-4 pr-9 py-2.5 font-vazir text-[13px] sm:text-[14px] text-gray-900 focus:border-black focus:outline-none transition"
          />
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        </div>

        <select
          name="filters"
          value={selectedCategory}
          onChange={(e) => {
            setSelectedCategory(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 font-vazir text-[13px] sm:text-[14px] text-gray-800 focus:border-black focus:outline-none cursor-pointer"
        >
          <option value="all">همه دسته‌بندی‌ها</option>
          {categories.map((category, i) => (
            <option key={i} value={category.category}>
              {category.category}
            </option>
          ))}
        </select>
      </div>

      <ProductsTable
        products={paginatedProducts}
        onEdit={handleOpenEdit}
        onDelete={handleDeleteProduct}
      />
      <Pagination page={page} setPage={setPage} totalPages={totalPages} />

      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs p-4"
          onClick={closeModal}
        >
          <div
            className="bg-white p-6 sm:p-7 rounded-3xl border border-gray-200 shadow-2xl flex flex-col w-full max-w-[440px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-5">
              <h3 className="text-[17px] font-bold font-vazir text-gray-900">
                {editingId ? "ویرایش محصول" : "افزودن محصول جدید"}
              </h3>
              <button
                type="button"
                onClick={closeModal}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-gray-200 text-gray-600 hover:bg-gray-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mb-5">
              <StepIndicator step={step} numOfSteps={2} />
            </div>

            {step === 1 ? (
              <BasicInfo
                form={form}
                setForm={setForm}
                showBrandDropdown={showBrandDropdown}
                setShowBrandDropdown={setShowBrandDropdown}
                showCategoryDropdown={showCategoryDropdown}
                setShowCategoryDropdown={setShowCategoryDropdown}
              />
            ) : (
              <div className="flex flex-col gap-3.5 w-full font-vazir">
                <input
                  type="number"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  placeholder="قیمت (تومان)"
                  className="rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-[14px] focus:border-black focus:bg-white focus:outline-none"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="number"
                    value={form.discountPercent}
                    onChange={(e) =>
                      setForm({ ...form, discountPercent: e.target.value })
                    }
                    placeholder="درصد تخفیف"
                    className="rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-[14px] focus:border-black focus:bg-white focus:outline-none"
                  />
                  <input
                    type="number"
                    value={form.inStock}
                    onChange={(e) =>
                      setForm({ ...form, inStock: e.target.value })
                    }
                    placeholder="موجودی"
                    className="rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-[14px] focus:border-black focus:bg-white focus:outline-none"
                  />
                </div>
                <input
                  type="text"
                  value={form.color}
                  onChange={(e) => setForm({ ...form, color: e.target.value })}
                  placeholder="رنگ (مثلاً black, white, blue)"
                  className="rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-[14px] focus:border-black focus:bg-white focus:outline-none"
                />
                <input
                  type="text"
                  value={form.imageSrc}
                  onChange={(e) =>
                    setForm({ ...form, imageSrc: e.target.value })
                  }
                  placeholder="مسیر تصویر (مثلاً /images/...)"
                  className="rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-[14px] focus:border-black focus:bg-white focus:outline-none"
                  dir="ltr"
                />
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="توضیحات محصول"
                  className="rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-[14px] focus:border-black focus:bg-white focus:outline-none resize-none"
                />
                <label className="flex items-center gap-2 text-[14px] cursor-pointer text-gray-800">
                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-black"
                    checked={form.isActive}
                    onChange={(e) =>
                      setForm({ ...form, isActive: e.target.checked })
                    }
                  />
                  محصول فعال باشد
                </label>
              </div>
            )}

            <div className="mt-6 flex items-center justify-end gap-3 border-t border-gray-100 pt-4">
              {step === 2 && (
                <button
                  type="button"
                  className="rounded-xl border border-gray-300 bg-white px-5 py-2.5 font-vazir text-[14px] font-medium text-gray-700 hover:bg-gray-100 cursor-pointer"
                  onClick={() => setStep(1)}
                >
                  قبلی
                </button>
              )}
              <button
                type="button"
                className="rounded-xl border border-gray-300 bg-white px-5 py-2.5 font-vazir text-[14px] font-medium text-gray-700 hover:bg-gray-100 cursor-pointer"
                onClick={closeModal}
              >
                لغو
              </button>
              <button
                type="button"
                disabled={saving}
                className="rounded-xl bg-black px-6 py-2.5 font-vazir text-[14px] font-bold text-white shadow-sm hover:bg-neutral-800 disabled:opacity-50 cursor-pointer"
                onClick={handleNextOrSave}
              >
                {step === 1 ? "ادامه" : saving ? "در حال ذخیره..." : "ذخیره"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductManagementUI;
