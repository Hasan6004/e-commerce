"use client";

import AddressModal from "@/app/(front)/(protected)/addresses/components/AddressModal";
import PriceData from "@/components/ui/priceData/PriceData";
import { addNewAddress, fetchAddress } from "@/lib/redux/slices/addressSlice";
import { clearCart } from "@/lib/redux/slices/cartSlice";
import { createOrder } from "@/lib/redux/slices/orderSlice";
import { AppDispatch, RootState } from "@/lib/redux/store";
import { handleError } from "@/lib/utils/handleError";
import { clearCheckout, setCoupon } from "@/lib/redux/slices/checkoutSlice";
import { calculateCouponDiscount } from "@/lib/constants/coupons";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  CheckCircle2,
  CreditCard,
  MapPin,
  Plus,
  ShoppingBag,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";

const CheckoutPage = () => {
  const [selectedAddress, setSelectedAddress] = useState<string | null>(null);
  const [form, setForm] = useState({
    province: "",
    city: "",
    postalCode: "",
    address: "",
  });
  const [toggleAddressOverlay, setToggleAddressOverlay] =
    useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);

  const { addresses, loading: addressesLoading } = useSelector(
    (state: RootState) => state.address,
  );
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.user);
  const cartItems = useSelector((state: RootState) => state.cart);
  const router = useRouter();

  const checkoutState = useSelector((state: RootState) => state.checkout);

  const computedQuantities = cartItems.reduce(
    (acc, item) => acc + item.quantity,
    0,
  );
  const computedPrices = cartItems.reduce(
    (acc, item) => acc + +item.price * item.quantity,
    0,
  );
  const computedDiscounts = cartItems.reduce(
    (acc, item) =>
      acc + (+item.price * item.quantity * item.discountPercent) / 100,
    0,
  );

  const subtotalAfterDiscounts = Math.max(0, computedPrices - computedDiscounts);

  useEffect(() => {
    if (!checkoutState.couponCode) return;
    const res = calculateCouponDiscount(
      checkoutState.couponCode,
      subtotalAfterDiscounts,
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
    subtotalAfterDiscounts,
    dispatch,
  ]);

  const fetchAddresses = useCallback(async () => {
    if (!user?.id) return;
    try {
      await dispatch(fetchAddress()).unwrap();
    } catch (error) {
      handleError(error);
    }
  }, [dispatch, user?.id]);

  const handleCreateAddress = async () => {
    const normalizedPostal = form.postalCode
      .trim()
      .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 1776))
      .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632))
      .replace(/[\s-]/g, "");

    if (
      form.province.trim().length < 2 ||
      form.city.trim().length < 2 ||
      !/^\d{10}$/.test(normalizedPostal) ||
      form.address.trim().length < 5
    ) {
      toast.error(
        !/^\d{10}$/.test(normalizedPostal) && form.postalCode.trim() !== ""
          ? "کد پستی باید دقیقاً ۱۰ رقم عددی باشد"
          : "لطفا همه فیلدهای آدرس را به‌درستی تکمیل کنید",
        {
          className: "font-vazir text-[14px] mt-10",
        },
      );
      return;
    }

    try {
      const created = await dispatch(
        addNewAddress({
          province: form.province.trim(),
          city: form.city.trim(),
          postalCode: normalizedPostal,
          address: form.address.trim(),
        }),
      ).unwrap();
      setSelectedAddress(created.addressId);
      toast.success("آدرس جدید با موفقیت ذخیره شد", {
        className: "font-vazir text-[14px] mt-10",
      });
      setForm({ province: "", city: "", postalCode: "", address: "" });
      setToggleAddressOverlay(false);
    } catch (error) {
      handleError(error);
    }
  };

  const handlePay = async () => {
    if (
      !selectedAddress ||
      !addresses?.some((item) => item.addressId === selectedAddress)
    ) {
      toast.error("لطفا ابتدا یک آدرس انتخاب کنید", {
        className: "font-vazir text-[14px] mt-10",
      });
      return;
    }

    if (!user?.id || cartItems.length === 0) {
      toast.error("سبد خرید شما خالی است", {
        className: "font-vazir text-[14px] mt-10",
      });
      return;
    }

    const d = new Date();
    const cartProducts = cartItems.map((item) => ({
      productId: item.id,
      quantity: item.quantity,
      ...(item.selectedSize ? { selectedSize: item.selectedSize } : {}),
    }));

    const finalTotal = Math.max(
      0,
      computedPrices -
        computedDiscounts -
        (checkoutState.couponDiscount ?? 0),
    );

    const newOrder = {
      orderId: String(Math.trunc(100000000 + Math.random() * 900000000)),
      userId: String(user.id),
      addressId: selectedAddress,
      status: "در حال پردازش" as const,
      date: new Intl.DateTimeFormat("fa-IR").format(d).replaceAll("/", "-"),
      totalPrice: finalTotal,
      products: cartProducts,
      ...(checkoutState.couponCode
        ? { couponCode: checkoutState.couponCode }
        : {}),
    };

    setSubmitting(true);
    try {
      const created = await dispatch(createOrder(newOrder)).unwrap();
      dispatch(clearCart());
      dispatch(clearCheckout());
      toast.success("تبریک! سفارش شما با موفقیت ثبت شد", {
        className: "font-vazir text-[14px] mt-10",
      });
      router.push(`/paymentConfirm?code=${created.orderId}`);
    } catch (error) {
      handleError(error);
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, [fetchAddresses]);

  return (
    <div className="mx-auto max-w-7xl px-5 sm:px-10 py-8 pb-24" dir="rtl">
      {toggleAddressOverlay && (
        <AddressModal
          form={form}
          setForm={setForm}
          onAddressSave={handleCreateAddress}
          setToggleAddressOverlay={setToggleAddressOverlay}
          title="افزودن آدرس جدید"
        />
      )}

      {/* Checkout Header & Progress */}
      <div className="mb-8 rounded-3xl border border-gray-200/80 bg-gradient-to-l from-gray-50 via-white to-gray-100 p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="font-vazir text-[22px] sm:text-[26px] font-bold text-gray-900">
              انتخاب آدرس و نهایی‌سازی سفارش
            </h1>
            <p className="mt-1 font-vazir text-[13px] text-gray-500">
              آدرس تحویل را انتخاب کرده و سفارش خود را ثبت کنید
            </p>
          </div>

          <div className="flex items-center gap-2 font-vazir text-[12px] sm:text-[13px]">
            <Link
              href="/cart"
              className="inline-flex items-center gap-1 rounded-full bg-white border border-gray-200 px-3 py-1 text-gray-600 hover:text-black"
            >
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              <span>سبد خرید</span>
            </Link>
            <span className="text-gray-300">—</span>
            <span className="inline-flex items-center gap-1 rounded-full bg-black px-3 py-1 font-bold text-white">
              <span>آدرس و پرداخت</span>
            </span>
            <span className="text-gray-300">—</span>
            <span className="rounded-full bg-gray-100 px-3 py-1 text-gray-400">
              تایید نهایی
            </span>
          </div>
        </div>
      </div>

      {cartItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-4 rounded-3xl border border-dashed border-gray-300 bg-gray-50/50 py-16 text-center">
          <ShoppingBag className="h-10 w-10 text-gray-400" />
          <p className="font-vazir text-[16px] font-bold text-gray-800">
            سبد خرید شما خالی است
          </p>
          <Link
            href="/products"
            className="rounded-xl bg-black px-5 py-2.5 font-vazir text-[14px] font-bold text-white hover:bg-neutral-800 transition"
          >
            بازگشت به فروشگاه
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Address Selection Section */}
          <div className="lg:col-span-8 rounded-3xl border border-gray-200/80 bg-white p-5 sm:p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-4">
              <div className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-gray-800" />
                <h2 className="font-vazir text-[17px] sm:text-[18px] font-bold text-gray-900">
                  آدرس تحویل سفارش
                </h2>
              </div>

              <button
                type="button"
                className="inline-flex items-center gap-1.5 rounded-xl bg-black px-4 py-2 font-vazir text-[13px] font-bold text-white transition hover:bg-neutral-800 cursor-pointer"
                onClick={() => setToggleAddressOverlay(true)}
              >
                <Plus className="h-4 w-4" />
                <span>افزودن آدرس جدید</span>
              </button>
            </div>

            <div className="mt-5">
              {addressesLoading && !addresses ? (
                <p className="py-8 text-center font-vazir text-[14px] text-gray-500">
                  در حال بارگذاری آدرس‌ها...
                </p>
              ) : !addresses || addresses.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-gray-200 bg-gray-50/70 py-12 text-center">
                  <MapPin className="h-8 w-8 text-gray-400" />
                  <p className="font-vazir text-[14px] sm:text-[15px] text-gray-600">
                    هنوز آدرسی ثبت نکرده‌اید
                  </p>
                  <button
                    type="button"
                    onClick={() => setToggleAddressOverlay(true)}
                    className="rounded-xl border border-gray-300 bg-white px-4 py-2 font-vazir text-[13px] font-medium text-gray-800 hover:bg-gray-100 cursor-pointer"
                  >
                    ثبت اولین آدرس
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {addresses.map((item) => {
                    const isSelected = selectedAddress === item.addressId;
                    return (
                      <label
                        key={item.addressId}
                        className={`flex flex-col justify-between gap-3 rounded-2xl border p-4 cursor-pointer transition-all focus-within:ring-2 focus-within:ring-black dark:focus-within:ring-sky-400 ${
                          isSelected
                            ? "border-black dark:!border-sky-400 bg-gray-50 shadow-sm ring-1 ring-black dark:!ring-sky-400"
                            : "border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50/50"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-2.5">
                            <input
                              type="radio"
                              name="selectedAddress"
                              checked={isSelected}
                              onChange={() => setSelectedAddress(item.addressId)}
                              className="sr-only"
                            />
                            <span
                              aria-hidden="true"
                              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 transition ${
                                isSelected
                                  ? "border-black dark:!border-sky-400 bg-transparent"
                                  : "border-gray-300 dark:!border-slate-500 bg-transparent"
                              }`}
                            >
                              {isSelected && (
                                <span className="h-2 w-2 rounded-full bg-black dark:!bg-sky-400" />
                              )}
                            </span>
                            <span className="font-vazir text-[14px] font-bold text-gray-900">
                              {item.province}، {item.city}
                            </span>
                          </div>

                          {isSelected && (
                            <span className="rounded-full bg-black px-2 py-0.5 font-vazir text-[11px] text-white">
                              انتخاب‌شده
                            </span>
                          )}
                        </div>

                        <p className="font-vazir text-[13px] sm:text-[14px] leading-relaxed text-gray-600">
                          {item.fullAddress}
                        </p>

                        <div className="font-vazir text-[12px] text-gray-500 border-t border-gray-100 pt-2">
                          کد پستی: <span className="font-medium text-gray-800">{item.postalCode}</span>
                        </div>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Summary & Pay */}
          <div className="lg:col-span-4 lg:sticky lg:top-24">
            <PriceData
              sumOfPrices={computedPrices}
              sumOfDiscounts={computedDiscounts}
              sumOfQuantities={computedQuantities}
              couponCode={checkoutState.couponCode}
              couponDiscount={checkoutState.couponDiscount}
              onCouponApplied={(code, discountAmount) =>
                dispatch(setCoupon({ couponCode: code, couponDiscount: discountAmount }))
              }
              onCouponRemoved={() =>
                dispatch(setCoupon({ couponCode: "", couponDiscount: 0 }))
              }
            >
              <button
                type="button"
                disabled={submitting}
                onClick={handlePay}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-black px-6 py-3.5 font-vazir text-[15px] font-bold text-white shadow-sm transition hover:bg-neutral-800 disabled:opacity-50 cursor-pointer"
              >
                <CreditCard className="h-4 w-4" />
                <span>{submitting ? "در حال ثبت سفارش..." : "پرداخت و ثبت سفارش"}</span>
              </button>
            </PriceData>
          </div>
        </div>
      )}
    </div>
  );
};

export default CheckoutPage;
