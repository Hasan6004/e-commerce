"use client";

import { AppDispatch, RootState } from "@/lib/redux/store";
import Image from "next/image";
import { Fragment, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  clearCart,
  decrementQuantity,
  incrementQuantity,
  removeFromCart,
} from "@/lib/redux/slices/cartSlice";
import formatPrice from "@/lib/utils/formatPrice";
import { calculateCouponDiscount } from "@/lib/constants/coupons";
import Link from "next/link";
import PriceData from "@/components/ui/priceData/PriceData";
import { setCoupon, setNumbers } from "@/lib/redux/slices/checkoutSlice";
import {
  ArrowLeft,
  Minus,
  Plus,
  ShoppingBag,
  ShoppingCart,
  Trash2,
} from "lucide-react";

const Cart = () => {
  const cartItems = useSelector((state: RootState) => state.cart);
  const checkoutState = useSelector((state: RootState) => state.checkout);
  const { isAuthenticated, authchecked } = useSelector(
    (state: RootState) => state.user,
  );
  const dispatch = useDispatch<AppDispatch>();

  const sumOfQuantities = cartItems.reduce((acc, item) => {
    return acc + item.quantity;
  }, 0);

  const sumOfPrices = cartItems.reduce((acc, item) => {
    return acc + +item.price * item.quantity;
  }, 0);

  const sumOfDiscounts = cartItems.reduce((acc, item) => {
    return acc + (+item.price * item.quantity * item.discountPercent) / 100;
  }, 0);

  const subtotalAfterProductDiscounts = Math.max(0, sumOfPrices - sumOfDiscounts);

  useEffect(() => {
    if (!checkoutState.couponCode) return;
    const res = calculateCouponDiscount(
      checkoutState.couponCode,
      subtotalAfterProductDiscounts,
    );
    if (!res.valid) {
      dispatch(setCoupon({ couponCode: "", couponDiscount: 0 }));
    } else if (res.discountAmount !== checkoutState.couponDiscount) {
      dispatch(
        setCoupon({
          couponCode: res.code,
          couponDiscount: res.discountAmount,
        }),
      );
    }
  }, [
    checkoutState.couponCode,
    checkoutState.couponDiscount,
    subtotalAfterProductDiscounts,
    dispatch,
  ]);

  const handleCheckoutClick = () => {
    dispatch(
      setNumbers({
        prices: sumOfPrices,
        discounts: sumOfDiscounts,
        quantities: sumOfQuantities,
      }),
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-5 sm:px-10 py-8 pb-24" dir="rtl">
      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-gray-200/80 bg-gradient-to-l from-gray-50 via-white to-gray-100 p-6 sm:p-8 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-black text-white">
            <ShoppingCart className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-vazir text-[22px] sm:text-[26px] font-bold text-gray-900">
              سبد خرید
            </h1>
            <p className="font-vazir text-[13px] text-gray-500">
              {cartItems.length > 0
                ? `${formatPrice(sumOfQuantities)} کالا در سبد خرید شما`
                : "هنوز محصولی انتخاب نکرده‌اید"}
            </p>
          </div>
        </div>

        {cartItems.length > 0 && (
          <button
            type="button"
            onClick={() => dispatch(clearCart())}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 font-vazir text-[13px] font-medium text-red-600 transition hover:bg-red-100 cursor-pointer"
          >
            <Trash2 className="h-4 w-4" />
            <span>خالی کردن سبد</span>
          </button>
        )}
      </div>

      {authchecked && !isAuthenticated ? (
        <div className="flex flex-col items-center justify-center gap-5 rounded-3xl border border-dashed border-gray-300 bg-gray-50/50 py-20 px-6 text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white border border-gray-200 shadow-xs text-gray-500">
            <ShoppingBag className="h-9 w-9" />
          </div>
          <div className="space-y-1.5">
            <p className="font-vazir text-[18px] sm:text-[22px] font-bold text-gray-900">
              برای مشاهده سبد خرید وارد شوید
            </p>
            <p className="font-vazir text-[13px] sm:text-[15px] text-gray-500">
              سبد خرید هر کاربر به حساب کاربری او متصل است.
            </p>
          </div>
          <Link
            href="/auth/login?redirect=/cart"
            className="inline-flex items-center gap-2 rounded-xl bg-black px-6 py-3 font-vazir text-[14px] sm:text-[15px] font-bold text-white shadow-sm transition hover:bg-neutral-800"
          >
            <span>ورود به حساب کاربری</span>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </div>
      ) : cartItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-5 rounded-3xl border border-dashed border-gray-300 bg-gray-50/50 py-20 px-6 text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white border border-gray-200 shadow-xs text-gray-500">
            <ShoppingBag className="h-9 w-9" />
          </div>
          <div className="space-y-1.5">
            <p className="font-vazir text-[18px] sm:text-[22px] font-bold text-gray-900">
              سبد خرید شما خالی است
            </p>
            <p className="font-vazir text-[13px] sm:text-[15px] text-gray-500">
              برای شروع خرید می‌توانید محصولات فروشگاه را مرور کنید.
            </p>
          </div>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 rounded-xl bg-black px-6 py-3 font-vazir text-[14px] sm:text-[15px] font-bold text-white shadow-sm transition hover:bg-neutral-800"
          >
            <span>مشاهده محصولات</span>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Items List */}
          <div className="lg:col-span-8 flex flex-col gap-4">
            {cartItems.map((item, index) => {
              const unitFinalPrice =
                +item.price - (+item.price * item.discountPercent) / 100;
              const lineTotal = unitFinalPrice * item.quantity;

              return (
                <Fragment key={String(item.id).concat(String(index))}>
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 rounded-2xl border border-gray-200/80 bg-white p-4 sm:p-5 shadow-xs transition hover:border-gray-300">
                    <div className="flex items-center gap-4 w-full sm:w-auto">
                      <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-gray-100 bg-gray-50">
                        <Image
                          width={120}
                          height={120}
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5 min-w-0">
                        <h3 className="font-vazir font-bold text-[15px] sm:text-[17px] text-gray-900">
                          {item.name}
                        </h3>

                        {item.selectedSize && (
                          <span className="w-fit rounded-lg border border-gray-200 bg-gray-50 px-2.5 py-0.5 font-vazir text-[12px] font-medium text-gray-700">
                            سایز: {item.selectedSize}
                          </span>
                        )}

                        <div className="flex flex-wrap items-center gap-2 font-vazir text-[13px]">
                          <span className="text-gray-600">
                            قیمت واحد: {formatPrice(unitFinalPrice)} تومان
                          </span>
                          {item.discountPercent > 0 && (
                            <span className="rounded-full bg-red-50 border border-red-200 px-2 py-0.5 text-[11px] font-bold text-red-600">
                              {formatPrice(item.discountPercent)}% تخفیف
                            </span>
                          )}
                        </div>

                        {item.discountPercent > 0 && (
                          <span className="font-vazir text-[12px] text-gray-400 line-through">
                            {formatPrice(item.price)} تومان
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Quantity & Line Total */}
                    <div className="flex w-full sm:w-auto items-center justify-between sm:flex-col sm:items-end gap-3 border-t sm:border-t-0 border-gray-100 pt-3 sm:pt-0">
                      <div className="inline-flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 px-2.5 py-1.5">
                        <button
                          type="button"
                          aria-label="افزایش تعداد"
                          onClick={() =>
                            dispatch(
                              incrementQuantity({
                                id: item.id,
                                selectedSize: item.selectedSize,
                              }),
                            )
                          }
                          className="flex h-7 w-7 items-center justify-center rounded-lg bg-white border border-gray-200 text-gray-800 transition hover:bg-black hover:text-white cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>

                        <span className="min-w-[20px] text-center font-vazir text-[14px] font-bold text-gray-900">
                          {formatPrice(item.quantity)}
                        </span>

                        {item.quantity > 1 ? (
                          <button
                            type="button"
                            aria-label="کاهش تعداد"
                            onClick={() =>
                              dispatch(
                                decrementQuantity({
                                  id: item.id,
                                  selectedSize: item.selectedSize,
                                }),
                              )
                            }
                            className="flex h-7 w-7 items-center justify-center rounded-lg bg-white border border-gray-200 text-gray-800 transition hover:bg-black hover:text-white cursor-pointer"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                        ) : (
                          <button
                            type="button"
                            aria-label="حذف از سبد"
                            onClick={() =>
                              dispatch(
                                removeFromCart({
                                  id: item.id,
                                  selectedSize: item.selectedSize,
                                }),
                              )
                            }
                            className="flex h-7 w-7 items-center justify-center rounded-lg bg-white border border-red-200 text-red-600 transition hover:bg-red-600 hover:text-white cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>

                      <p className="font-vazir text-[15px] font-bold text-gray-900">
                        {formatPrice(lineTotal)}{" "}
                        <span className="text-[12px] font-normal text-gray-500">
                          تومان
                        </span>
                      </p>
                    </div>
                  </div>
                </Fragment>
              );
            })}
          </div>

          {/* Summary Sidebar */}
          <div className="lg:col-span-4 lg:sticky lg:top-24">
            <PriceData
              sumOfDiscounts={sumOfDiscounts}
              sumOfPrices={sumOfPrices}
              sumOfQuantities={sumOfQuantities}
              couponCode={checkoutState.couponCode}
              couponDiscount={checkoutState.couponDiscount}
              onCouponApplied={(code, discountAmount) =>
                dispatch(setCoupon({ couponCode: code, couponDiscount: discountAmount }))
              }
              onCouponRemoved={() =>
                dispatch(setCoupon({ couponCode: "", couponDiscount: 0 }))
              }
            >
              <Link
                href="/checkout"
                onClick={handleCheckoutClick}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-black px-6 py-3.5 font-vazir text-[15px] font-bold text-white shadow-sm transition hover:bg-neutral-800 cursor-pointer"
              >
                <span>تایید و ادامه پرداخت</span>
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </PriceData>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
