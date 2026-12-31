"use client";

import formatPrice from "@/lib/utils/formatPrice";
import formatPersianDate from "@/lib/utils/formatPersianDate";
import { Order } from "@/types/order";
import { Printer, X } from "lucide-react";
import Image from "next/image";
import { useEffect } from "react";

interface OrderInvoiceModalProps {
  order: Order | null;
  onClose: () => void;
}

export default function OrderInvoiceModal({
  order,
  onClose,
}: OrderInvoiceModalProps) {
  useEffect(() => {
    if (!order) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [order, onClose]);

  if (!order) return null;

  const itemsTotal = order.products.reduce(
    (acc, item) => acc + (item.price ? item.price * item.quantity : 0),
    0,
  );

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      dir="rtl"
      onClick={onClose}
    >
      <div
        id="printable-invoice"
        role="dialog"
        aria-modal="true"
        aria-labelledby="invoice-modal-title"
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border border-gray-200 bg-white p-6 sm:p-8 shadow-2xl font-vazir"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Actions (hidden in print) */}
        <div className="mb-6 flex items-center justify-between border-b border-gray-100 pb-4 print:hidden">
          <h2 id="invoice-modal-title" className="text-[18px] font-bold text-gray-900">
            فاکتور و جزئیات سفارش
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-xl bg-black px-4 py-2 text-[13px] font-bold text-white transition hover:bg-neutral-800 cursor-pointer"
            >
              <Printer className="h-4 w-4" />
              <span>چاپ فاکتور</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-100 cursor-pointer"
              aria-label="بستن"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Invoice Brand & Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 pb-5">
          <div className="flex items-center gap-3">
            <Image
              src="/images/zoodbuy_logo.png"
              alt="ZoodBuy"
              width={48}
              height={48}
              className="h-12 w-12 object-contain dark:invert print:invert-0"
            />
            <div>
              <p className="text-[18px] font-bold text-gray-900">
                فروشگاه اینترنتی زودبای
              </p>
              <p className="text-[12px] text-gray-500">
                صورت‌حساب رسمی سفارش آنلاین
              </p>
            </div>
          </div>

          <div className="text-left sm:text-right space-y-1 text-[13px]">
            <p className="text-gray-600">
              شماره سفارش:{" "}
              <strong className="text-gray-900">{order.orderId}</strong>
            </p>
            <p className="text-gray-600">
              تاریخ ثبت:{" "}
              <strong dir="ltr" className="inline-block text-gray-900">
                {formatPersianDate(order.date)}
              </strong>
            </p>
          </div>
        </div>

        {/* Customer & Status Summary */}
        <div className="my-5 grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-2xl bg-gray-50 p-4 text-[13px]">
          <div>
            <span className="text-gray-500">سفارش‌دهنده: </span>
            <strong className="text-gray-900">
              {order.customerName || "مشتری زودبای"}
            </strong>
          </div>
          <div>
            <span className="text-gray-500">وضعیت سفارش: </span>
            <strong className="text-gray-900">{order.status}</strong>
          </div>
          {order.shippingAddress && (
            <div className="sm:col-span-2 border-t border-gray-200/70 pt-2.5 text-gray-700 leading-relaxed">
              <span className="text-gray-500">نشانی تحویل: </span>
              <strong className="text-gray-900">
                {order.shippingAddress.province}، {order.shippingAddress.city} —{" "}
                {order.shippingAddress.fullAddress}
              </strong>
              <span className="mr-2 text-[12px] text-gray-500">
                (کد پستی: {order.shippingAddress.postalCode})
              </span>
            </div>
          )}
        </div>

        {/* Items Table */}
        <div className="overflow-x-auto rounded-2xl border border-gray-200">
          <table className="w-full text-right text-[13px]">
            <thead className="bg-gray-50 text-gray-600 border-b border-gray-200">
              <tr>
                <th className="p-3 font-semibold">کالا</th>
                <th className="p-3 font-semibold text-center">تعداد</th>
                <th className="p-3 font-semibold text-center">قیمت واحد</th>
                <th className="p-3 font-semibold text-left">جمع کل</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {order.products.map((item, idx) => {
                const lineTotal = (item.price ?? 0) * item.quantity;
                return (
                  <tr key={`${item.productId}-${item.selectedSize ?? idx}`} className="text-gray-800">
                    <td className="p-3">
                      <div className="flex items-center gap-2.5">
                        {item.image && (
                          <Image
                            src={item.image}
                            alt={item.name ?? "محصول"}
                            width={38}
                            height={38}
                            className="h-9 w-9 rounded-lg border border-gray-200 object-cover shrink-0 print:hidden"
                          />
                        )}
                        <div className="flex flex-col">
                          <span className="font-semibold">
                            {item.name ?? `محصول #${item.productId}`}
                          </span>
                          {item.selectedSize && (
                            <span className="text-[11px] text-gray-500">
                              سایز: {item.selectedSize}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="p-3 text-center">
                      {formatPrice(item.quantity)}
                    </td>
                    <td className="p-3 text-center">
                      {item.price ? `${formatPrice(item.price)} تومان` : "-"}
                    </td>
                    <td className="p-3 text-left font-semibold">
                      {lineTotal > 0 ? `${formatPrice(lineTotal)} تومان` : "-"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="mt-5 flex flex-col gap-2 border-t border-gray-200 pt-4 text-[14px]">
          {itemsTotal > 0 && itemsTotal !== order.totalPrice && (
            <div className="flex items-center justify-between text-gray-500">
              <span>جمع اقلام (پیش از تخفیف)</span>
              <span>{formatPrice(itemsTotal)} تومان</span>
            </div>
          )}
          <div className="flex items-center justify-between text-[16px] font-bold text-gray-900">
            <span>مبلغ نهایی پرداخت‌شده</span>
            <span>{formatPrice(order.totalPrice)} تومان</span>
          </div>
        </div>
      </div>
    </div>
  );
}
