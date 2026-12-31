"use client";

import { cancelOrder, fetchOrdersByUser } from "@/lib/redux/slices/orderSlice";
import { AppDispatch, RootState } from "@/lib/redux/store";
import formatPrice from "@/lib/utils/formatPrice";
import formatPersianDate from "@/lib/utils/formatPersianDate";
import { handleError } from "@/lib/utils/handleError";
import { Order, OrderStatus } from "@/types/order";
import OrderInvoiceModal from "@/components/ui/invoice/OrderInvoiceModal";
import ConfirmModal from "@/components/ui/modal/ConfirmModal";
import { TableSkeleton } from "@/components/ui/skeleton/Skeletons";
import { FileText, Package, PackageX, XCircle } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";

const statusBadgeStyles: Record<OrderStatus, string> = {
  "در حال پردازش": "bg-amber-50 text-amber-700 border-amber-200",
  "حمل شده": "bg-blue-50 text-blue-700 border-blue-200",
  "تحویل داده شده": "bg-emerald-50 text-emerald-700 border-emerald-200",
  "لغو شده": "bg-red-50 text-red-600 border-red-200",
};

const tabs: { label: string; value: OrderStatus }[] = [
  { label: "جاری", value: "در حال پردازش" },
  { label: "حمل شده", value: "حمل شده" },
  { label: "تحویل شده", value: "تحویل داده شده" },
  { label: "لغو شده", value: "لغو شده" },
];

const Orders = () => {
  const [selectedType, setSelectedType] =
    useState<OrderStatus>("در حال پردازش");
  const [selectedInvoiceOrder, setSelectedInvoiceOrder] =
    useState<Order | null>(null);
  const [confirmCancelOrderId, setConfirmCancelOrderId] =
    useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const { orders, loading } = useSelector((state: RootState) => state.order);
  const { user } = useSelector((state: RootState) => state.user);
  const dispatch = useDispatch<AppDispatch>();

  const handleConfirmCancelOrder = async () => {
    if (!confirmCancelOrderId) return;
    const orderId = confirmCancelOrderId;
    setCancellingId(orderId);
    try {
      await dispatch(cancelOrder(orderId)).unwrap();
      toast.success("سفارش با موفقیت لغو شد و موجودی کالا بازگردانی شد", {
        className: "font-vazir text-[14px] mt-10",
      });
      setConfirmCancelOrderId(null);
    } catch (error) {
      handleError(error);
    } finally {
      setCancellingId(null);
    }
  };

  const fetchOrders = useCallback(async () => {
    if (!user?.id) return;
    try {
      await dispatch(fetchOrdersByUser()).unwrap();
    } catch (error) {
      handleError(error);
    }
  }, [dispatch, user?.id]);

  const formattedOrders = useMemo(() => {
    const selectedStatusOrders = orders?.filter(
      (item) => item.status === selectedType,
    );

    return selectedStatusOrders?.map((item) => {
      const productDetails = item.products.map((p) => ({
        productId: p.productId,
        selectedSize: p.selectedSize,
        name: p.name ?? "محصول",
        image: p.image ?? "/images/zoodbuy_logo.png",
        price: p.price ?? 0,
        quantity: p.quantity,
      }));

      const resolvedCustomerName =
        item.customerName ||
        `${user?.firstName ?? ""} ${user?.lastName ?? ""}`.trim() ||
        undefined;

      return {
        orderId: item.orderId,
        userId: item.userId,
        customerName: resolvedCustomerName,
        status: item.status,
        products: productDetails,
        date: item.date,
        totalPrice: item.totalPrice,
        shippingAddress: item.shippingAddress,
        couponCode: item.couponCode,
        couponDiscount: item.couponDiscount,
      };
    });
  }, [orders, selectedType, user?.firstName, user?.lastName]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  return (
    <div className="mx-auto max-w-5xl px-5 sm:px-10 py-8 pb-24" dir="rtl">
      {/* Page Header */}
      <div className="mb-8 flex items-center gap-3 rounded-3xl border border-gray-200/80 bg-gradient-to-l from-gray-50 via-white to-gray-100 p-6 sm:p-8 shadow-xs">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-black text-white">
          <Package className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-vazir text-[22px] sm:text-[26px] font-bold text-gray-900">
            تاریخچه سفارشات
          </h1>
          <p className="font-vazir text-[13px] text-gray-500">
            پیگیری وضعیت سفارش‌های ثبت‌شده در حساب کاربری
          </p>
        </div>
      </div>

      {/* Segmented Status Tabs */}
      <div className="mb-6 flex flex-wrap items-center gap-2 rounded-2xl border border-gray-200/80 bg-gray-50/70 p-2">
        {tabs.map((tab) => {
          const active = selectedType === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              onClick={() => setSelectedType(tab.value)}
              className={`flex-1 min-w-[100px] rounded-xl px-4 py-2.5 font-vazir text-[13px] sm:text-[14px] transition cursor-pointer ${
                active
                  ? "bg-black text-white font-bold shadow-xs"
                  : "text-gray-600 hover:bg-white hover:text-black"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Orders List */}
      {loading && !orders ? (
        <TableSkeleton rows={4} />
      ) : !formattedOrders || formattedOrders.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-4 rounded-3xl border border-dashed border-gray-300 bg-gray-50/50 py-16 text-center">
          <PackageX className="h-11 w-11 text-gray-400" />
          <p className="font-vazir text-[16px] font-bold text-gray-800">
            سفارشی در این بخش وجود ندارد
          </p>
          <Link
            href="/products"
            className="rounded-xl bg-black px-5 py-2.5 font-vazir text-[14px] font-bold text-white hover:bg-neutral-800 transition"
          >
            مشاهده محصولات
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          {formattedOrders.map((order) => (
            <div
              key={order.orderId}
              className="rounded-2xl border border-gray-200/80 bg-white p-5 sm:p-6 shadow-xs transition hover:border-gray-300"
            >
              {/* Order Meta Header */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 pb-4">
                <div className="flex flex-wrap items-center gap-4 font-vazir text-[13px] sm:text-[14px]">
                  <span className="text-gray-500">
                    کد پیگیری:{" "}
                    <strong className="text-gray-900">{order.orderId}</strong>
                  </span>
                  <span className="text-gray-300">|</span>
                  <span className="text-gray-500">
                    تاریخ:{" "}
                    <strong dir="ltr" className="inline-block text-gray-900">
                      {formatPersianDate(order.date)}
                    </strong>
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <span
                    className={`rounded-full border px-3 py-1 font-vazir text-[12px] font-semibold ${
                      statusBadgeStyles[order.status]
                    }`}
                  >
                    {order.status}
                  </span>
                  <span className="font-vazir text-[15px] font-bold text-black">
                    {formatPrice(order.totalPrice)}{" "}
                    <span className="text-[12px] font-normal text-gray-500">
                      تومان
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedInvoiceOrder(order)}
                    className="inline-flex items-center gap-1 rounded-xl border border-gray-200 bg-gray-50 px-3 py-1.5 font-vazir text-[12px] font-semibold text-gray-700 hover:bg-gray-100 transition cursor-pointer"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    <span>فاکتور</span>
                  </button>
                  {order.status === "در حال پردازش" && (
                    <button
                      type="button"
                      disabled={cancellingId === order.orderId}
                      onClick={() => setConfirmCancelOrderId(order.orderId)}
                      className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 font-vazir text-[12px] font-semibold text-red-600 hover:bg-red-100 disabled:opacity-50 transition cursor-pointer"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      <span>
                        {cancellingId === order.orderId
                          ? "در حال لغو..."
                          : "لغو سفارش"}
                      </span>
                    </button>
                  )}
                </div>
              </div>

              {/* Order Items */}
              <div className="mt-4 divide-y divide-gray-100">
                {order.products.map((product, idx) => (
                  <div
                    key={`${product.productId}-${product.selectedSize ?? idx}`}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="flex items-center gap-4">
                      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-gray-100 bg-gray-50">
                        <Image
                          src={product.image}
                          alt={product.name}
                          width={80}
                          height={80}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="space-y-1">
                        <p className="font-vazir text-[14px] sm:text-[15px] font-bold text-gray-900">
                          {product.name}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 font-vazir text-[13px] text-gray-500">
                          <span>تعداد: {formatPrice(product.quantity)} عدد</span>
                          {product.selectedSize && (
                            <span className="rounded-md bg-gray-100 px-2 py-0.5 text-[11px] font-semibold text-gray-700">
                              سایز: {product.selectedSize}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {product.price > 0 && (
                      <p className="font-vazir text-[14px] font-bold text-gray-800">
                        {formatPrice(product.price)}{" "}
                        <span className="text-[12px] font-normal text-gray-500">
                          تومان
                        </span>
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <OrderInvoiceModal
        order={selectedInvoiceOrder}
        onClose={() => setSelectedInvoiceOrder(null)}
      />

      <ConfirmModal
        open={Boolean(confirmCancelOrderId)}
        title="لغو سفارش"
        description={
          confirmCancelOrderId
            ? `آیا از لغو سفارش شماره ${confirmCancelOrderId} اطمینان دارید؟ پس از لغو، موجودی کالاها به انبار بازگردانده می‌شود.`
            : ""
        }
        confirmLabel="تایید لغو سفارش"
        loading={Boolean(cancellingId)}
        onConfirm={handleConfirmCancelOrder}
        onCancel={() => setConfirmCancelOrderId(null)}
      />
    </div>
  );
};

export default Orders;
