"use client";

import { Fragment, useState } from "react";
import formatPrice from "@/lib/utils/formatPrice";
import Image from "next/image";
import Link from "next/link";
import { addToCart, incrementQuantity } from "@/lib/redux/slices/cartSlice";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { AppDispatch, RootState } from "@/lib/redux/store";
import {
  Bookmark,
  ChevronLeft,
  Lock,
  MessageSquare,
  RotateCcw,
  Send,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
} from "lucide-react";
import { handleError } from "@/lib/utils/handleError";
import { ProductReview, productType } from "@/types/poductType";
import { categories } from "@/lib/constants/categories";
import axios from "axios";
import { useRouter } from "next/navigation";

const colorMeta: Record<string, { bg: string; label: string }> = {
  black: { bg: "bg-black", label: "مشکی" },
  white: { bg: "bg-white", label: "سفید" },
  pink: { bg: "bg-pink-600", label: "صورتی" },
  blue: { bg: "bg-blue-700", label: "آبی" },
  green: { bg: "bg-green-700", label: "سبز" },
  orange: { bg: "bg-orange-600", label: "نارنجی" },
  gray: { bg: "bg-gray-600", label: "خاکستری" },
  silver: { bg: "bg-gray-300", label: "نقره‌ای" },
};

export default function ProductDetailsPage({
  product,
  isFavorite,
}: {
  product: productType;
  isFavorite: boolean;
}) {
  const [activeTab, setActiveTab] = useState<
    "description" | "specs" | "reviews"
  >("description");
  const [reviewsList, setReviewsList] = useState<ProductReview[]>(
    product.reviews ?? [],
  );
  const [avgRating, setAvgRating] = useState<number>(product.rating ?? 0);
  const [reviewTotal, setReviewTotal] = useState<number>(
    product.reviewCount ?? 0,
  );
  const [newRating, setNewRating] = useState<number>(5);
  const [newComment, setNewComment] = useState<string>("");
  const [submittingReview, setSubmittingReview] = useState<boolean>(false);

  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const cartItems = useSelector((state: RootState) => state.cart);
  const { isAuthenticated, user } = useSelector(
    (state: RootState) => state.user,
  );
  const [isInFavorites, setIsInFavorites] = useState<boolean>(isFavorite);

  const sizeEntries = product.sizeStock
    ? Object.entries(product.sizeStock)
    : [];
  const hasSizeVariants = sizeEntries.length > 0;
  const firstAvailableSize = sizeEntries.find(([, qty]) => qty > 0)?.[0] ?? "";
  const [selectedSize, setSelectedSize] = useState<string>(firstAvailableSize);

  const effectiveMaxStock = hasSizeVariants
    ? selectedSize
      ? (product.sizeStock?.[selectedSize] ?? 0)
      : 0
    : product.inStock;

  const userAlreadyReviewed = Boolean(
    user?.id && reviewsList.some((r) => r.userId === String(user.id)),
  );

  const matchedCategory = categories.find(
    (c) => c.category === product.category,
  );

  const finalPrice =
    +product.price - (+product.price * product.discountPercent) / 100;

  const handleAddToCart = () => {
    if (!isAuthenticated) {
      toast.error("لطفا ابتدا وارد حساب کاربری خود شوید", {
        className: "font-vazir text-[14px] sm:text-[16px] mt-10",
      });
      router.push(`/auth/login?redirect=/products/${product?.slug}`);
      return;
    }

    if (hasSizeVariants && !selectedSize) {
      toast.error("لطفا ابتدا سایز موردنظر خود را انتخاب کنید", {
        className: "font-vazir text-[14px] sm:text-[16px] mt-10",
      });
      return;
    }

    if (effectiveMaxStock <= 0) {
      toast.error("موجودی محصول موردنظر کافی نیست", {
        className: "font-vazir text-[14px] sm:text-[16px] mt-10",
      });
      return;
    }

    const cartProduct = cartItems.find(
      (item) =>
        item.id === product?.id &&
        (item.selectedSize ?? "") === (hasSizeVariants ? selectedSize : ""),
    );
    if (cartProduct) {
      if (effectiveMaxStock - cartProduct.quantity <= 0) {
        toast.error("موجودی محصول موردنظر کافی نیست", {
          className: "font-vazir text-[14px] sm:text-[16px] mt-10",
        });
        return;
      }
      dispatch(
        incrementQuantity({
          id: product.id,
          ...(hasSizeVariants ? { selectedSize } : {}),
          inStock: effectiveMaxStock,
        }),
      );
    } else {
      dispatch(
        addToCart({
          id: product.id,
          name: product.name,
          price: product.price,
          quantity: 1,
          image: product.imageSrc,
          discountPercent: product.discountPercent,
          inStock: effectiveMaxStock,
          ...(hasSizeVariants ? { selectedSize } : {}),
        }),
      );
    }
    toast.success("محصول مورد نظر به سبد خرید اضافه شد", {
      className: "font-vazir text-[14px] sm:text-[16px] mt-10",
    });
  };

  const handleAddToFavorite = async (productId: string) => {
    try {
      await axios.post(
        "/api/favorites",
        { productId },
        { withCredentials: true },
      );
      setIsInFavorites(true);
      toast.success("محصول مورد نظر به علاقه‌مندی‌ها اضافه شد", {
        className: "font-vazir text-[14px] sm:text-[16px] mt-10",
      });
    } catch (error: unknown) {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        toast.error("لطفا ابتدا وارد شوید", {
          className: "font-vazir text-[16px] mt-10",
        });
        router.push(`/auth/login?redirect=/products/${product?.slug}`);
      } else if (axios.isAxiosError(error)) {
        handleError(
          error.response?.data?.error || "خطا در افزودن به علاقه‌مندی‌ها",
        );
      } else {
        handleError("خطا در افزودن به علاقه‌مندی‌ها");
      }
    }
  };

  const handleRemoveFromFavorite = async (productId: string) => {
    try {
      await axios.delete("/api/favorites", {
        data: { productId },
        withCredentials: true,
      });
      setIsInFavorites(false);
      toast.success("محصول مورد نظر از علاقه‌مندی‌ها حذف شد", {
        className: "font-vazir text-[14px] sm:text-[16px] mt-10",
      });
    } catch (error: unknown) {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        toast.error("لطفا ابتدا وارد شوید", {
          className: "font-vazir text-[16px] mt-10",
        });
        router.push(`/auth/login?redirect=/products/${product?.slug}`);
      } else if (axios.isAxiosError(error)) {
        handleError(
          error.response?.data?.error || "خطا در حذف از علاقه‌مندی‌ها",
        );
      } else {
        handleError("خطا در حذف از علاقه‌مندی‌ها");
      }
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error("برای ثبت دیدگاه لطفا ابتدا وارد شوید", {
        className: "font-vazir text-[14px] mt-10",
      });
      router.push(`/auth/login?redirect=/products/${product.slug}`);
      return;
    }

    if (newComment.trim().length < 3) {
      toast.error("متن دیدگاه باید حداقل ۳ کاراکتر باشد", {
        className: "font-vazir text-[14px] mt-10",
      });
      return;
    }

    setSubmittingReview(true);
    try {
      const res = await axios.post<{
        reviews: ProductReview[];
        rating: number;
        reviewCount: number;
      }>(
        "/api/reviews",
        {
          productId: product.id,
          rating: newRating,
          comment: newComment.trim(),
        },
        { withCredentials: true },
      );

      setReviewsList(res.data.reviews);
      setAvgRating(res.data.rating);
      setReviewTotal(res.data.reviewCount);
      setNewComment("");
      setNewRating(5);
      toast.success("دیدگاه شما با موفقیت ثبت شد", {
        className: "font-vazir text-[14px] mt-10",
      });
    } catch (error) {
      const msg = axios.isAxiosError(error)
        ? error.response?.data?.error || "خطا در ثبت دیدگاه"
        : "خطا در ثبت دیدگاه";
      toast.error(msg, { className: "font-vazir text-[14px] mt-10" });
    } finally {
      setSubmittingReview(false);
    }
  };

  if (!product) return <p>محصولی یافت نشد</p>;

  const colorInfo = product.color ? colorMeta[product.color] : undefined;

  return (
    <div className="mx-auto max-w-7xl px-5 sm:px-10 py-6 sm:py-10" dir="rtl">
      {/* Breadcrumb */}
      <nav className="mb-6 flex flex-wrap items-center gap-1.5 font-vazir text-[12px] sm:text-[13px] text-gray-500">
        <Link href="/home" className="hover:text-black transition">
          خانه
        </Link>
        <ChevronLeft className="h-3.5 w-3.5" />
        <Link href="/products" className="hover:text-black transition">
          محصولات
        </Link>
        <ChevronLeft className="h-3.5 w-3.5" />
        {matchedCategory ? (
          <Link
            href={`/category/${encodeURIComponent(matchedCategory.enCategory)}`}
            className="hover:text-black transition"
          >
            {product.category}
          </Link>
        ) : (
          <span>{product.category}</span>
        )}
        <ChevronLeft className="h-3.5 w-3.5" />
        <span className="font-medium text-gray-900 line-clamp-1">
          {product.name}
        </span>
      </nav>

      {/* Main Product Showcase */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Product Image Card */}
        <div className="lg:col-span-5">
          <div className="relative overflow-hidden rounded-3xl border border-gray-200/80 bg-gray-50/70 p-6 sm:p-8 shadow-xs">
            {product.discountPercent > 0 && (
              <div className="absolute top-4 right-4 z-10 rounded-full bg-black px-3 py-1 font-vazir text-[12px] font-bold text-white shadow-xs">
                {formatPrice(product.discountPercent)}% تخفیف
              </div>
            )}

            <button
              type="button"
              aria-label={
                isInFavorites ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"
              }
              onClick={() =>
                isInFavorites
                  ? handleRemoveFromFavorite(product.id)
                  : handleAddToFavorite(product.id)
              }
              className={`absolute top-4 left-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border shadow-xs transition cursor-pointer ${
                isInFavorites
                  ? "border-black bg-black text-white"
                  : "border-gray-200 bg-white text-gray-700 hover:bg-gray-100"
              }`}
            >
              <Bookmark
                className={`h-4 w-4 ${isInFavorites ? "fill-current" : ""}`}
              />
            </button>

            <Image
              width={600}
              height={600}
              src={product.imageSrc}
              alt={product.name}
              className="aspect-square w-full rounded-2xl object-cover bg-white"
              priority
            />
          </div>
        </div>

        {/* Product Details & Buy Box */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* Meta Badges */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-gray-200 bg-gray-50 px-3 py-1 font-vazir text-[12px] font-medium text-gray-700">
              {product.category}
            </span>
            {product.brand && (
              <span className="rounded-full border border-gray-200 bg-white px-3 py-1 font-vazir text-[12px] font-semibold text-gray-800">
                برند: {product.brand}
              </span>
            )}
            <span
              className={`rounded-full px-3 py-1 font-vazir text-[12px] font-semibold ${
                product.inStock > 0
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  : "bg-red-50 text-red-600 border border-red-200"
              }`}
            >
              {product.inStock > 0
                ? `موجود در انبار (${formatPrice(product.inStock)} عدد)`
                : "ناموجود"}
            </span>
          </div>

          {/* Title */}
          <div className="space-y-2">
            <h1 className="font-vazir font-bold text-[22px] sm:text-[30px] text-gray-900 leading-snug">
              {product.name}
            </h1>
            <button
              type="button"
              onClick={() => setActiveTab("reviews")}
              className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 font-vazir text-[12px] text-amber-800 hover:bg-amber-100 transition cursor-pointer"
            >
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
              {reviewTotal > 0 ? (
                <>
                  <span className="font-bold">{formatPrice(avgRating)}</span>
                  <span className="text-amber-700">
                    ({formatPrice(reviewTotal)} دیدگاه)
                  </span>
                </>
              ) : (
                <span className="text-amber-700">بدون دیدگاه</span>
              )}
            </button>
          </div>

          {/* Color Display */}
          {product.color && (
            <div className="flex items-center gap-3">
              <span className="font-vazir text-[14px] font-semibold text-gray-700">
                رنگ:
              </span>
              <div className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-3 py-1.5">
                <span
                  className={`h-5 w-5 rounded-full border border-gray-300 ${
                    colorInfo?.bg ?? "bg-gray-400"
                  }`}
                />
                <span className="font-vazir text-[13px] text-gray-800">
                  {colorInfo?.label ?? product.color}
                </span>
              </div>
            </div>
          )}

          {/* Size Variants (e.g. shoes) */}
          {hasSizeVariants && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-vazir text-[14px] font-semibold text-gray-700">
                  انتخاب سایز:
                </span>
                {selectedSize && (
                  <span className="font-vazir text-[12px] text-gray-500">
                    موجودی سایز {selectedSize}:{" "}
                    <strong className="text-gray-900">
                      {formatPrice(product.sizeStock?.[selectedSize] ?? 0)} عدد
                    </strong>
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {sizeEntries.map(([size, stock]) => {
                  const isAvailable = stock > 0;
                  const isSelected = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      disabled={!isAvailable}
                      onClick={() => setSelectedSize(size)}
                      className={`min-w-[52px] rounded-xl border px-3.5 py-2 font-vazir text-[13px] font-bold transition ${
                        !isAvailable
                          ? "border-gray-200 bg-gray-100 text-gray-400 line-through cursor-not-allowed opacity-60"
                          : isSelected
                            ? "border-black bg-black text-white shadow-xs cursor-pointer"
                            : "border-gray-200 bg-white text-gray-800 hover:border-gray-400 cursor-pointer"
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Price & Actions Card */}
          <div className="rounded-2xl border border-gray-200/80 bg-gray-50/70 p-5 sm:p-6 flex flex-col gap-5">
            {product.inStock === 0 ? (
              <p className="font-vazir font-bold text-red-600 text-[18px]">
                این کالا در حال حاضر ناموجود است
              </p>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-col gap-1">
                  <span className="font-vazir text-[12px] text-gray-500">
                    قیمت نهایی
                  </span>
                  <div className="flex items-baseline gap-2">
                    <span className="font-vazir text-[24px] sm:text-[28px] font-bold text-gray-900">
                      {formatPrice(finalPrice)}
                    </span>
                    <span className="font-vazir text-[14px] text-gray-600">
                      تومان
                    </span>
                  </div>
                </div>

                {product.discountPercent > 0 && (
                  <div className="flex items-center gap-3">
                    <span className="font-vazir text-[15px] text-gray-400 line-through">
                      {formatPrice(product.price)} تومان
                    </span>
                    <span className="rounded-full bg-black px-3 py-1 font-vazir text-[12px] font-bold text-white">
                      {formatPrice(product.discountPercent)}%
                    </span>
                  </div>
                )}
              </div>
            )}

            {product.inStock > 0 && (
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-black px-6 py-3.5 font-vazir text-[15px] font-bold text-white shadow-sm transition hover:bg-neutral-800 cursor-pointer"
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span>افزودن به سبد خرید</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    isInFavorites
                      ? handleRemoveFromFavorite(product.id)
                      : handleAddToFavorite(product.id)
                  }
                  className={`inline-flex items-center justify-center gap-2 rounded-xl border px-5 py-3.5 font-vazir text-[14px] font-medium transition cursor-pointer ${
                    isInFavorites
                      ? "border-black bg-gray-900 text-white"
                      : "border-gray-300 bg-white text-gray-800 hover:bg-gray-100"
                  }`}
                >
                  <Bookmark
                    className={`h-4 w-4 ${isInFavorites ? "fill-current" : ""}`}
                  />
                  <span>
                    {isInFavorites ? "در علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی"}
                  </span>
                </button>
              </div>
            )}

            {/* Mini Guarantees */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 border-t border-gray-200/80 pt-4 font-vazir text-[12px] text-gray-600">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-gray-800 shrink-0" />
                <span>ضمانت اصالت و سلامت کالا</span>
              </div>
              <div className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-gray-800 shrink-0" />
                <span>ارسال سریع به سراسر کشور</span>
              </div>
              <div className="flex items-center gap-2">
                <RotateCcw className="h-4 w-4 text-gray-800 shrink-0" />
                <span>۷ روز ضمانت بازگشت کالا</span>
              </div>
            </div>
          </div>

          {/* Segmented Tabs */}
          <div className="rounded-2xl border border-gray-200/80 bg-white p-5 sm:p-6 shadow-xs">
            <div className="inline-flex flex-wrap gap-1 rounded-xl bg-gray-100 p-1 mb-5">
              <button
                type="button"
                className={`rounded-lg px-4 py-2 font-vazir text-[13px] sm:text-[14px] transition cursor-pointer ${
                  activeTab === "description"
                    ? "bg-white text-black font-bold shadow-xs"
                    : "text-gray-500 hover:text-gray-800"
                }`}
                onClick={() => setActiveTab("description")}
              >
                توضیحات محصول
              </button>
              <button
                type="button"
                className={`rounded-lg px-4 py-2 font-vazir text-[13px] sm:text-[14px] transition cursor-pointer ${
                  activeTab === "specs"
                    ? "bg-white text-black font-bold shadow-xs"
                    : "text-gray-500 hover:text-gray-800"
                }`}
                onClick={() => setActiveTab("specs")}
              >
                مشخصات فنی
              </button>
              <button
                type="button"
                className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 font-vazir text-[13px] sm:text-[14px] transition cursor-pointer ${
                  activeTab === "reviews"
                    ? "bg-white text-black font-bold shadow-xs"
                    : "text-gray-500 hover:text-gray-800"
                }`}
                onClick={() => setActiveTab("reviews")}
              >
                <MessageSquare className="h-3.5 w-3.5" />
                <span>نظرات کاربران ({formatPrice(reviewTotal)})</span>
              </button>
            </div>

            {activeTab === "description" ? (
              <p className="font-vazir text-[14px] sm:text-[16px] leading-8 text-gray-700 text-justify">
                {product.description}
              </p>
            ) : activeTab === "specs" ? (
              <div className="overflow-hidden rounded-xl border border-gray-100">
                {product.specs && Object.keys(product.specs).length > 0 ? (
                  Object.entries(product.specs).map(([key, value], index) => (
                    <Fragment key={key}>
                      <div
                        className={`flex flex-row items-center justify-between gap-4 px-4 py-3 font-vazir text-[13px] sm:text-[15px] ${
                          index % 2 === 0 ? "bg-gray-50/70" : "bg-white"
                        }`}
                      >
                        <span className="text-gray-500 font-medium">{key}</span>
                        <span className="text-gray-900 font-semibold text-left">
                          {value}
                        </span>
                      </div>
                    </Fragment>
                  ))
                ) : (
                  <p className="p-4 text-center font-vazir text-[14px] text-gray-500">
                    مشخصاتی ثبت نشده است
                  </p>
                )}
              </div>
            ) : (
              <div className="space-y-6 font-vazir">
                {/* New Review Form */}
                {userAlreadyReviewed ? (
                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-[13px] font-medium text-emerald-700">
                    شما قبلاً دیدگاه خود را برای این محصول ثبت کرده‌اید.
                  </div>
                ) : (
                <div className="relative rounded-2xl border border-gray-200/80 bg-gray-50/70 p-4 overflow-hidden">
                  <form
                    onSubmit={handleSubmitReview}
                    className={`space-y-3 transition ${
                      !isAuthenticated
                        ? "opacity-35 pointer-events-none select-none blur-[0.5px]"
                        : ""
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[13px] font-bold text-gray-800">
                        ثبت دیدگاه جدید
                      </span>
                      <div className="flex items-center gap-1" dir="ltr">
                        {[1, 2, 3, 4, 5].map((starVal) => (
                          <button
                            key={starVal}
                            type="button"
                            disabled={!isAuthenticated}
                            onClick={() => setNewRating(starVal)}
                            className="p-0.5 cursor-pointer disabled:cursor-not-allowed"
                            aria-label={`امتیاز ${starVal}`}
                          >
                            <Star
                              className={`h-5 w-5 transition ${
                                starVal <= newRating
                                  ? "fill-amber-400 text-amber-500"
                                  : "text-gray-300"
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>

                    <textarea
                      rows={3}
                      disabled={!isAuthenticated}
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="تجربه خرید یا نظر خود درباره این کالا را بنویسید..."
                      className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-[13px] text-gray-900 focus:border-black focus:outline-none disabled:cursor-not-allowed"
                    />

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={!isAuthenticated || submittingReview}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-black px-4 py-2 text-[13px] font-bold text-white hover:bg-neutral-800 disabled:opacity-50 disabled:cursor-not-allowed transition cursor-pointer"
                      >
                        <Send className="h-3.5 w-3.5" />
                        <span>
                          {submittingReview ? "در حال ثبت..." : "ثبت دیدگاه"}
                        </span>
                      </button>
                    </div>
                  </form>

                  {!isAuthenticated && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-white/50 dark:bg-[#0f172a]/60 backdrop-blur-[1.5px] p-4 text-center">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white border border-gray-200 text-gray-700 shadow-xs">
                        <Lock className="h-4 w-4" />
                      </div>
                      <p className="text-[13px] font-semibold text-gray-800">
                        برای ثبت امتیاز و دیدگاه، ابتدا وارد حساب کاربری شوید
                      </p>
                      <Link
                        href={`/auth/login?redirect=/products/${product.slug}`}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-black px-4 py-2 text-[12px] font-bold text-white shadow-sm hover:bg-neutral-800 transition"
                      >
                        ورود به حساب برای ثبت نظر
                      </Link>
                    </div>
                  )}
                </div>
                )}

                {/* Reviews List */}
                <div className="space-y-3">
                  {reviewsList.length === 0 ? (
                    <p className="py-6 text-center text-[13px] text-gray-500">
                      هنوز دیدگاهی برای این محصول ثبت نشده است.
                    </p>
                  ) : (
                    reviewsList.map((rev) => (
                      <div
                        key={rev.id}
                        className="rounded-2xl border border-gray-100 bg-gray-50/50 p-4 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-[13px] font-bold text-gray-900">
                              {rev.userName}
                            </span>
                            <span className="text-[11px] text-gray-400">
                              {rev.createdAt}
                            </span>
                          </div>
                          <div className="flex items-center gap-0.5" dir="ltr">
                            {[1, 2, 3, 4, 5].map((s) => (
                              <Star
                                key={s}
                                className={`h-3.5 w-3.5 ${
                                  s <= rev.rating
                                    ? "fill-amber-400 text-amber-500"
                                    : "text-gray-300"
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                        <p className="text-[13px] leading-relaxed text-gray-700">
                          {rev.comment}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
