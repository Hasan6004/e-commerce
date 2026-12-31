"use client";

import { categories } from "@/lib/constants/categories";
import { handleError } from "@/lib/utils/handleError";
import formatPrice from "@/lib/utils/formatPrice";
import { productType } from "@/types/poductType";
import axios from "axios";
import {
  ImagePlus,
  Loader2,
  Package,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import ProductsTable from "./components/ProductsTable";
import Pagination from "./components/Pagination";
import BasicInfo, { ProductFormState } from "./components/BasicInfo";
import StepIndicator from "./components/StepIndicator";
import CustomSelect from "@/components/ui/select/CustomSelect";
import ConfirmModal from "@/components/ui/modal/ConfirmModal";

const SPEC_TEMPLATES: Record<string, string[]> = {
  موبایل: ["صفحه‌نمایش", "پردازنده", "رم", "حافظه داخلی", "باتری"],
  "لپ تاپ": ["پردازنده", "رم", "حافظه داخلی", "صفحه‌نمایش", "گرافیک"],
  کفش: ["جنس رویه", "کفی", "ویژگی", "کاربرد"],
  پوشاک: ["جنس", "سایز", "فصل", "ویژگی"],
  کتاب: ["نویسنده", "ژانر", "تعداد صفحات", "ناشر", "قطع"],
  "لوازم تحریر": ["نوع", "تعداد / بسته", "جنس", "ویژگی"],
  "لوازم دیجیتال": ["نوع اتصال", "ویژگی‌ها", "اقلام همراه"],
  "لوازم خانگی": ["ظرفیت", "توان", "مصرف انرژی", "گارانتی"],
};

const SPEC_VALUE_PLACEHOLDERS: Record<string, string> = {
  صفحه‌نمایش: "مثلاً 6.67 اینچ AMOLED",
  پردازنده: "مثلاً Intel Core i7",
  رم: "مثلاً 16GB",
  "حافظه داخلی": "مثلاً 256GB / 1TB SSD",
  باتری: "مثلاً 5000mAh",
  گرافیک: "مثلاً RTX 4060 / Intel Iris Xe",
  "جنس رویه": "مثلاً پارچه مشبک تنفس‌پذیر",
  کفی: "مثلاً طبی و مقاوم",
  ویژگی: "مثلاً سبک و ضدآب",
  ویژگی‌ها: "مثلاً بلوتوث 5.3، شارژ سریع",
  کاربرد: "مثلاً ورزشی و روزمره",
  جنس: "مثلاً نخ پنبه / پلی‌استر",
  سایز: "مثلاً M, L, XL",
  فصل: "مثلاً پاییز و زمستان",
  نویسنده: "مثلاً چارلز دوهیگ",
  ژانر: "مثلاً روانشناسی / رمان",
  "تعداد صفحات": "مثلاً 375 صفحه",
  ناشر: "مثلاً نشر میلکان",
  قطع: "مثلاً رقعی",
  نوع: "مثلاً دفتر سیمی / روان‌نویس",
  "تعداد / بسته": "مثلاً بسته 12 عددی",
  "نوع اتصال": "مثلاً بی‌سیم / Type-C",
  "اقلام همراه": "مثلاً کابل شارژ و دفترچه راهنما",
  ظرفیت: "مثلاً 9 کیلوگرم / 1.8 لیتر",
  توان: "مثلاً 2000 وات",
  "مصرف انرژی": "مثلاً +++A",
  گارانتی: "مثلاً 24 ماه شرکتی",
};

const emptyForm: ProductFormState = {
  name: "",
  brand: "",
  category: "",
  price: "",
  discountPercent: "0",
  inStock: "10",
  hasSizeStock: false,
  sizeRows: [],
  specRows: [{ key: "", value: "" }],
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
  const [uploadingImage, setUploadingImage] = useState<boolean>(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [deletingProduct, setDeletingProduct] = useState<boolean>(false);

  useEffect(() => {
    if (!showModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !saving && !uploadingImage) {
        setShowModal(false);
        setEditingId(null);
        setForm(emptyForm);
        setStep(1);
        setShowCategoryDropdown(false);
        setShowBrandDropdown(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showModal, saving, uploadingImage]);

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
    const sizeEntries = product.sizeStock
      ? Object.entries(product.sizeStock).map(([size, stock]) => ({
          size,
          stock: String(stock),
        }))
      : [];
    const specEntries = product.specs
      ? Object.entries(product.specs).map(([key, value]) => ({ key, value }))
      : [{ key: "", value: "" }];

    setEditingId(product.id);
    setForm({
      name: product.name,
      brand: product.brand ?? "",
      category: product.category,
      price: String(product.price),
      discountPercent: String(product.discountPercent),
      inStock: String(product.inStock),
      hasSizeStock: sizeEntries.length > 0,
      sizeRows: sizeEntries,
      specRows: specEntries.length > 0 ? specEntries : [{ key: "", value: "" }],
      color: product.color ?? "",
      imageSrc: product.imageSrc,
      description: product.description,
      isActive: product.isActive,
    });
    setStep(1);
    setShowModal(true);
  };

  const handleConfirmDeleteProduct = async () => {
    if (!pendingDeleteId) return;
    const id = pendingDeleteId;
    setDeletingProduct(true);
    try {
      await axios.delete("/api/products", {
        data: { id },
        withCredentials: true,
      });
      setProductsList((prev) => prev.filter((item) => item.id !== id));
      toast.success("محصول با موفقیت حذف شد", {
        className: "font-vazir text-[14px] mt-10",
      });
      setPendingDeleteId(null);
    } catch (error) {
      handleError(error);
    } finally {
      setDeletingProduct(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);
    setUploadingImage(true);

    try {
      const res = await axios.post<{ url: string }>("/api/upload", formData, {
        withCredentials: true,
        headers: { "Content-Type": "multipart/form-data" },
      });
      setForm((prev) => ({ ...prev, imageSrc: res.data.url }));
      toast.success("تصویر با موفقیت آپلود شد", {
        className: "font-vazir text-[14px] mt-10",
      });
    } catch (error) {
      const msg = axios.isAxiosError(error)
        ? error.response?.data?.error || "خطا در آپلود تصویر"
        : "خطا در آپلود تصویر";
      toast.error(msg, { className: "font-vazir text-[14px] mt-10" });
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  };

  const applySpecTemplate = () => {
    const templateKeys = SPEC_TEMPLATES[form.category];
    if (!templateKeys) return;
    setForm((prev) => {
      const existingMap = new Map(
        prev.specRows
          .filter((r) => r.key.trim())
          .map((r) => [r.key.trim(), r.value]),
      );
      for (const k of templateKeys) {
        if (!existingMap.has(k)) {
          existingMap.set(k, "");
        }
      }
      return {
        ...prev,
        specRows: Array.from(existingMap.entries()).map(([key, value]) => ({
          key,
          value,
        })),
      };
    });
  };

  const computedSizeTotal = form.sizeRows.reduce(
    (sum, r) => sum + (Number.isFinite(Number(r.stock)) ? Math.max(0, Number(r.stock)) : 0),
    0,
  );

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

    if (step === 2) {
      if (!form.price || Number.isNaN(Number(form.price)) || Number(form.price) < 0) {
        toast.error("لطفا قیمت معتبر وارد کنید", {
          className: "font-vazir text-[14px] mt-10",
        });
        return;
      }
      if (form.hasSizeStock) {
        const validRows = form.sizeRows.filter((r) => r.size.trim().length > 0);
        if (validRows.length === 0) {
          toast.error("لطفا حداقل یک سایز و موجودی آن را وارد کنید", {
            className: "font-vazir text-[14px] mt-10",
          });
          return;
        }
      }
      setStep(3);
      return;
    }

    // Step 3 -> Save
    const specsObject: Record<string, string> = {};
    for (const row of form.specRows) {
      if (row.key.trim() && row.value.trim()) {
        specsObject[row.key.trim()] = row.value.trim();
      }
    }

    let sizeStockObject: Record<string, number> | null = null;
    if (form.hasSizeStock) {
      sizeStockObject = {};
      for (const row of form.sizeRows) {
        const sizeKey = row.size.trim();
        if (!sizeKey) continue;
        const qty = Math.max(0, Math.trunc(Number(row.stock) || 0));
        sizeStockObject[sizeKey] = qty;
      }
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
        inStock: form.hasSizeStock
          ? computedSizeTotal
          : Number(form.inStock) || 0,
        sizeStock: sizeStockObject,
        color: form.color.trim() || undefined,
        imageSrc: form.imageSrc.trim() || "/images/zoodbuy_logo.png",
        description: form.description.trim(),
        specs: specsObject,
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
      if (axios.isAxiosError(error) && error.response?.data?.error) {
        handleError(error.response.data.error);
      } else {
        handleError(error);
      }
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

        <CustomSelect
          value={selectedCategory}
          onChange={(val) => {
            setSelectedCategory(val);
            setPage(1);
          }}
          options={[
            { value: "all", label: "همه دسته‌بندی‌ها" },
            ...categories.map((c) => ({
              value: c.category,
              label: c.category,
            })),
          ]}
        />
      </div>

      <ProductsTable
        products={paginatedProducts}
        onEdit={handleOpenEdit}
        onDelete={(id) => setPendingDeleteId(id)}
      />
      <Pagination page={page} setPage={setPage} totalPages={totalPages} />

      <ConfirmModal
        open={Boolean(pendingDeleteId)}
        title="حذف محصول"
        description="آیا از حذف این محصول اطمینان دارید؟ این عملیات غیرقابل بازگشت است."
        confirmLabel="حذف محصول"
        loading={deletingProduct}
        onConfirm={handleConfirmDeleteProduct}
        onCancel={() => setPendingDeleteId(null)}
      />

      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs p-4"
          onClick={closeModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-modal-title"
            className="bg-white p-6 sm:p-7 rounded-3xl border border-gray-200 shadow-2xl flex flex-col w-full max-w-[560px] max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-5">
              <h3
                id="product-modal-title"
                className="text-[17px] font-bold font-vazir text-gray-900"
              >
                {editingId ? "ویرایش محصول" : "افزودن محصول جدید"}
              </h3>
              <button
                type="button"
                aria-label="بستن"
                onClick={closeModal}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-gray-200 text-gray-600 hover:bg-gray-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mb-5">
              <StepIndicator step={step} numOfSteps={3} />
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
            ) : step === 2 ? (
              <div className="flex flex-col gap-4 w-full font-vazir">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block mb-1 text-[12px] font-semibold text-gray-600">
                      قیمت (تومان)
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      dir="ltr"
                      value={form.price ? formatPrice(form.price) : ""}
                      onChange={(e) => {
                        const raw = e.target.value
                          .replace(/[۰-۹]/g, (d) =>
                            String(d.charCodeAt(0) - 1776),
                          )
                          .replace(/[٠-٩]/g, (d) =>
                            String(d.charCodeAt(0) - 1632),
                          )
                          .replace(/[^0-9]/g, "");
                        setForm({ ...form, price: raw });
                      }}
                      placeholder="مثلاً ۱۶,۵۰۰,۰۰۰"
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-right text-[14px] focus:border-black focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block mb-1 text-[12px] font-semibold text-gray-600">
                      درصد تخفیف
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={form.discountPercent}
                      onChange={(e) =>
                        setForm({ ...form, discountPercent: e.target.value })
                      }
                      placeholder="۰"
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-[14px] focus:border-black focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block mb-1 text-[12px] font-semibold text-gray-600">
                      موجودی کل
                    </label>
                    <input
                      type="number"
                      min={0}
                      disabled={form.hasSizeStock}
                      value={
                        form.hasSizeStock
                          ? String(computedSizeTotal)
                          : form.inStock
                      }
                      onChange={(e) =>
                        setForm({ ...form, inStock: e.target.value })
                      }
                      placeholder="موجودی"
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-[14px] focus:border-black focus:bg-white focus:outline-none disabled:opacity-60"
                    />
                  </div>
                </div>

                {/* Per-size stock toggle & rows */}
                <div className="rounded-2xl border border-gray-200/80 bg-gray-50/70 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <label className="flex items-center gap-2 text-[13px] font-semibold text-gray-800 cursor-pointer">
                      <input
                        type="checkbox"
                        className="h-4 w-4 accent-black"
                        checked={form.hasSizeStock}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            hasSizeStock: e.target.checked,
                            sizeRows:
                              e.target.checked && prev.sizeRows.length === 0
                                ? [{ size: "40", stock: "2" }]
                                : prev.sizeRows,
                          }))
                        }
                      />
                      <span>مدیریت موجودی بر اساس سایز (مثلاً برای کفش)</span>
                    </label>
                  </div>

                  {form.hasSizeStock && (
                    <div className="space-y-2">
                      {form.sizeRows.map((row, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <input
                            type="text"
                            value={row.size}
                            onChange={(e) => {
                              const next = [...form.sizeRows];
                              next[idx] = { ...row, size: e.target.value };
                              setForm({ ...form, sizeRows: next });
                            }}
                            placeholder="سایز (مثلاً 42)"
                            className="flex-1 rounded-xl border border-gray-200 bg-white px-3 py-2 text-[13px] focus:border-black focus:outline-none"
                          />
                          <input
                            type="number"
                            min={0}
                            value={row.stock}
                            onChange={(e) => {
                              const next = [...form.sizeRows];
                              next[idx] = { ...row, stock: e.target.value };
                              setForm({ ...form, sizeRows: next });
                            }}
                            placeholder="موجودی"
                            className="w-28 rounded-xl border border-gray-200 bg-white px-3 py-2 text-[13px] focus:border-black focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setForm({
                                ...form,
                                sizeRows: form.sizeRows.filter(
                                  (_, i) => i !== idx,
                                ),
                              })
                            }
                            className="flex h-9 w-9 items-center justify-center rounded-xl border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 cursor-pointer"
                            aria-label="حذف سایز"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            sizeRows: [
                              ...form.sizeRows,
                              { size: "", stock: "1" },
                            ],
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-xl border border-gray-300 bg-white px-3 py-1.5 text-[12px] font-semibold text-gray-800 hover:bg-gray-100 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>افزودن سایز</span>
                      </button>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block mb-1 text-[12px] font-semibold text-gray-600">
                    رنگ (اختیاری)
                  </label>
                  <input
                    type="text"
                    value={form.color}
                    onChange={(e) =>
                      setForm({ ...form, color: e.target.value })
                    }
                    placeholder="مثلاً black, white, blue"
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-[14px] focus:border-black focus:bg-white focus:outline-none"
                  />
                </div>

                {/* Image Upload & Preview */}
                <div className="rounded-2xl border border-gray-200/80 bg-gray-50/70 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[13px] font-semibold text-gray-800">
                      تصویر محصول
                    </span>
                    <label className="inline-flex items-center gap-1.5 rounded-xl bg-black px-3.5 py-2 text-[12px] font-bold text-white hover:bg-neutral-800 cursor-pointer transition">
                      {uploadingImage ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <ImagePlus className="h-3.5 w-3.5" />
                      )}
                      <span>
                        {uploadingImage
                          ? "در حال آپلود..."
                          : "انتخاب تصویر از سیستم"}
                      </span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/avif"
                        className="sr-only"
                        disabled={uploadingImage}
                        onChange={handleImageUpload}
                      />
                    </label>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-gray-200 bg-white">
                      <Image
                        src={form.imageSrc || "/images/zoodbuy_logo.png"}
                        alt="Preview"
                        width={64}
                        height={64}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <input
                      type="text"
                      value={form.imageSrc}
                      onChange={(e) =>
                        setForm({ ...form, imageSrc: e.target.value })
                      }
                      placeholder="مسیر یا لینک تصویر"
                      className="flex-1 rounded-xl border border-gray-200 bg-white px-3 py-2 text-[13px] focus:border-black focus:outline-none"
                      dir="ltr"
                    />
                  </div>
                </div>
              </div>
            ) : (
              /* Step 3: Dynamic Custom Specs */
              <div className="flex flex-col gap-4 w-full font-vazir">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-[14px] font-bold text-gray-900">
                      مشخصات فنی اختصاصی محصول
                    </p>
                    <p className="text-[12px] text-gray-500">
                      ویژگی‌های متناسب با محصول را وارد کنید (مثلاً صفحه‌نمایش،
                      پردازنده و...)
                    </p>
                  </div>

                  {SPEC_TEMPLATES[form.category] && (
                    <button
                      type="button"
                      onClick={applySpecTemplate}
                      className="inline-flex items-center gap-1 rounded-xl border border-gray-300 bg-gray-50 px-3 py-1.5 text-[12px] font-semibold text-gray-800 hover:bg-gray-100 cursor-pointer"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>الگوی {form.category}</span>
                    </button>
                  )}
                </div>

                <div className="space-y-2.5 max-h-[260px] overflow-y-auto pr-0.5">
                  {form.specRows.map((row, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                      <input
                        type="text"
                        value={row.key}
                        onChange={(e) => {
                          const next = [...form.specRows];
                          next[idx] = { ...row, key: e.target.value };
                          setForm({ ...form, specRows: next });
                        }}
                        placeholder="عنوان ویژگی"
                        className="col-span-5 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-[13px] focus:border-black focus:bg-white focus:outline-none"
                      />
                      <input
                        type="text"
                        value={row.value}
                        onChange={(e) => {
                          const next = [...form.specRows];
                          next[idx] = { ...row, value: e.target.value };
                          setForm({ ...form, specRows: next });
                        }}
                        placeholder={
                          SPEC_VALUE_PLACEHOLDERS[row.key.trim()] ||
                          (row.key.trim()
                            ? `مقدار ${row.key.trim()} را وارد کنید`
                            : "مقدار ویژگی")
                        }
                        className="col-span-6 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-[13px] focus:border-black focus:bg-white focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            specRows:
                              form.specRows.length > 1
                                ? form.specRows.filter((_, i) => i !== idx)
                                : [{ key: "", value: "" }],
                          })
                        }
                        className="col-span-1 flex h-9 items-center justify-center rounded-xl border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 cursor-pointer"
                        aria-label="حذف مشخصه"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      specRows: [...form.specRows, { key: "", value: "" }],
                    })
                  }
                  className="inline-flex w-fit items-center gap-1.5 rounded-xl border border-gray-300 bg-white px-3.5 py-2 text-[12px] font-semibold text-gray-800 hover:bg-gray-100 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>افزودن ویژگی جدید</span>
                </button>
              </div>
            )}

            <div className="mt-6 flex items-center justify-end gap-3 border-t border-gray-100 pt-4">
              {step > 1 && (
                <button
                  type="button"
                  className="rounded-xl border border-gray-300 bg-white px-5 py-2.5 font-vazir text-[14px] font-medium text-gray-700 hover:bg-gray-100 cursor-pointer"
                  onClick={() => setStep((s) => Math.max(1, s - 1))}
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
                disabled={saving || uploadingImage}
                className="rounded-xl bg-black px-6 py-2.5 font-vazir text-[14px] font-bold text-white shadow-sm hover:bg-neutral-800 disabled:opacity-50 cursor-pointer"
                onClick={handleNextOrSave}
              >
                {step < 3 ? "ادامه" : saving ? "در حال ذخیره..." : "ذخیره"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductManagementUI;
