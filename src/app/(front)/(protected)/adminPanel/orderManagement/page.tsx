"use client";

import Pagination from "@/components/ui/pagination/Pagination";
import formatPrice from "@/lib/utils/formatPrice";
import formatPersianDate from "@/lib/utils/formatPersianDate";
import { handleError } from "@/lib/utils/handleError";
import { Order, OrderStatus } from "@/types/order";
import { useCallback, useEffect, useState } from "react";
import DatePicker, { DateObject } from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import Icon from "react-multi-date-picker/components/icon";
import removeSlash from "@/lib/utils/removeSlash";
import OrderInvoiceModal from "@/components/ui/invoice/OrderInvoiceModal";
import CustomSelect from "@/components/ui/select/CustomSelect";
import { TableSkeleton } from "@/components/ui/skeleton/Skeletons";
import { ClipboardList, FileText, Search, X } from "lucide-react";
import axios from "axios";
import toast from "react-hot-toast";

type orderTypes = "all" | "shipped" | "processing" | "cancelled" | "delivered";

const filterEqv: Record<orderTypes, string> = {
  all: "همه",
  shipped: "حمل شده",
  processing: "در حال پردازش",
  cancelled: "لغو شده",
  delivered: "تحویل داده شده",
};

const statusOptions: OrderStatus[] = [
  "در حال پردازش",
  "حمل شده",
  "تحویل داده شده",
  "لغو شده",
];

const OrderManagementPage = () => {
  const [selectedFilter, setSelectedFilter] = useState<orderTypes>("all");
  const [orders, setOrders] = useState<Order[]>([]);
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [statusCounts, setStatusCounts] = useState({
    total: 0,
    processing: 0,
    shipped: 0,
  });
  const [limit] = useState<number>(8);
  const [searchInput, setSearchInput] = useState<string>("");
  const [selectedDate, setSelectedDate] = useState<DateObject | null>(null);
  const [loadingOrders, setLoadingOrders] = useState<boolean>(true);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const [invoiceOrder, setInvoiceOrder] = useState<Order | null>(null);

  const fetchOrders = useCallback(async () => {
    setLoadingOrders(true);
    try {
      const params = new URLSearchParams({
        scope: "all",
        _page: String(page),
        _limit: String(limit),
      });

      if (selectedFilter !== "all") {
        params.set("status", filterEqv[selectedFilter]);
      }
      if (searchInput.trim()) {
        params.set("search", searchInput.trim());
      }
      if (selectedDate) {
        params.set("date", removeSlash(selectedDate.format()));
      }

      const response = await axios.get<{
        orders: Order[];
        totalCount: number;
        statusCounts?: { total: number; processing: number; shipped: number };
      }>(`/api/orders?${params.toString()}`, { withCredentials: true });

      setOrders(response.data.orders ?? []);
      setTotalPages(Math.ceil((response.data.totalCount ?? 0) / limit));
      if (response.data.statusCounts) {
        setStatusCounts(response.data.statusCounts);
      }
    } catch (error) {
      handleError(error);
    } finally {
      setLoadingOrders(false);
    }
  }, [page, limit, selectedFilter, searchInput, selectedDate]);

  const handleStatusChange = async (orderId: string, status: OrderStatus) => {
    const prevOrder = orders.find((o) => o.orderId === orderId);
    if (!prevOrder || prevOrder.status === status || updatingOrderId === orderId) return;

    setUpdatingOrderId(orderId);
    try {
      await axios.patch(
        "/api/orders",
        { orderId, status },
        { withCredentials: true },
      );
      setOrders((prev) =>
        prev.map((o) => (o.orderId === orderId ? { ...o, status } : o)),
      );
      setStatusCounts((prev) => {
        let processing = prev.processing;
        let shipped = prev.shipped;
        if (prevOrder.status === "در حال پردازش") processing = Math.max(0, processing - 1);
        if (prevOrder.status === "حمل شده") shipped = Math.max(0, shipped - 1);
        if (status === "در حال پردازش") processing += 1;
        if (status === "حمل شده") shipped += 1;
        return { ...prev, processing, shipped };
      });
      toast.success("وضعیت سفارش بروزرسانی شد", {
        className: "font-vazir text-[14px] mt-10",
      });
    } catch (error) {
      handleError(error);
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const handleFilterChange = (filter: orderTypes) => {
    setSelectedFilter(filter);
    setPage(1);
  };

  const handleSearch = (value: string) => {
    setSearchInput(value);
    setPage(1);
  };

  const handleDateSearch = (date: DateObject | null) => {
    setSelectedDate(date);
    setPage(1);
  };

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const filterChips: { key: orderTypes; label: string }[] = [
    { key: "all", label: "همه سفارش‌ها" },
    { key: "processing", label: "در حال پردازش" },
    { key: "shipped", label: "حمل شده‌ها" },
    { key: "delivered", label: "تحویل شده‌ها" },
    { key: "cancelled", label: "لغو شده‌ها" },
  ];

  return (
    <div className="space-y-6 pb-20" dir="rtl">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 rounded-3xl border border-gray-200/80 bg-gradient-to-l from-gray-50 via-white to-gray-100 p-6 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-black text-white">
            <ClipboardList className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-vazir text-[20px] sm:text-[24px] font-bold text-gray-900">
              مدیریت سفارش‌ها
            </h1>
            <div className="mt-1 flex flex-wrap items-center gap-2 font-vazir text-[12px] sm:text-[13px] text-gray-600">
              <span>
                کل: <strong className="text-black">{formatPrice(statusCounts.total) || "۰"}</strong>
              </span>
              <span className="text-gray-300">|</span>
              <span>
                در حال پردازش:{" "}
                <strong className="text-amber-700">{formatPrice(statusCounts.processing) || "۰"}</strong>
              </span>
              <span className="text-gray-300">|</span>
              <span>
                حمل شده:{" "}
                <strong className="text-blue-700">{formatPrice(statusCounts.shipped) || "۰"}</strong>
              </span>
            </div>
          </div>
        </div>

        {/* Search & Date */}
        <div className="flex items-center gap-2">
          <div className="relative w-full sm:w-[280px]">
            <input
              type="text"
              className="w-full rounded-xl border border-gray-200 bg-white pl-10 pr-9 py-2.5 text-right font-vazir text-[13px] sm:text-[14px] text-gray-900 focus:border-black focus:outline-none transition"
              placeholder="شماره سفارش..."
              value={searchInput}
              onChange={(e) => handleSearch(e.target.value)}
            />
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <div className="absolute left-2.5 top-1/2 -translate-y-1/2 z-[5] cursor-pointer">
              <DatePicker
                value={selectedDate}
                onChange={(date) => handleDateSearch(date as DateObject | null)}
                render={<Icon />}
                calendar={persian}
                locale={persian_fa}
                maxDate={new DateObject({ calendar: persian })}
                onOpenPickNewDate={false}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {filterChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={() => handleFilterChange(chip.key)}
              className={`rounded-xl px-4 py-2 font-vazir text-[12px] sm:text-[13px] transition cursor-pointer ${
                selectedFilter === chip.key
                  ? "bg-black text-white font-bold shadow-xs"
                  : "border border-gray-200 bg-white text-gray-700 hover:bg-gray-100"
              }`}
            >
              {chip.label}
            </button>
          ))}
        </div>

        {selectedDate !== null && (
          <div className="inline-flex items-center gap-2 rounded-full border border-gray-300 bg-white px-3 py-1.5 font-vazir text-[13px]">
            <span>تاریخ: {removeSlash(selectedDate.format())}</span>
            <button
              type="button"
              onClick={() => handleDateSearch(null)}
              className="text-gray-500 hover:text-black cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Orders Table */}
      <div className="rounded-3xl border border-gray-200/80 bg-white p-4 sm:p-6 shadow-xs">
        {loadingOrders ? (
          <TableSkeleton rows={6} />
        ) : orders.length === 0 ? (
          <p className="font-vazir text-[14px] sm:text-[16px] text-center text-gray-500 py-10">
            هیچ سفارشی وجود ندارد
          </p>
        ) : (
          <div className="overflow-x-auto lg:overflow-visible w-full rounded-2xl border border-gray-100">
            <table className="w-full">
              <thead className="bg-gray-50 font-vazir text-[13px] sm:text-[14px] text-gray-600 text-center border-b border-gray-200">
                <tr>
                  <th className="font-semibold px-4 py-3 whitespace-nowrap">
                    شماره سفارش
                  </th>
                  <th className="font-semibold px-4 py-3 whitespace-nowrap">
                    تاریخ
                  </th>
                  <th className="font-semibold px-4 py-3 whitespace-nowrap">
                    وضعیت
                  </th>
                  <th className="font-semibold px-4 py-3 whitespace-nowrap">
                    مبلغ
                  </th>
                  <th className="font-semibold px-4 py-3 whitespace-nowrap">
                    فاکتور
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {orders.map((order: Order) => (
                  <tr
                    key={order.orderId}
                    className="hover:bg-gray-50/70 transition text-center font-vazir text-[13px] sm:text-[14px] text-gray-800"
                  >
                    <td className="px-4 py-3.5 font-bold whitespace-nowrap">
                      {order.orderId}
                    </td>
                    <td className="px-4 py-3.5 text-gray-500 whitespace-nowrap">
                      <span dir="ltr" className="inline-block">
                        {formatPersianDate(order.date)}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <div className="inline-block min-w-[165px]">
                        <CustomSelect
                          value={order.status}
                          onChange={(val) =>
                            handleStatusChange(
                              order.orderId,
                              val as OrderStatus,
                            )
                          }
                          options={statusOptions.map((st) => ({
                            value: st,
                            label:
                              updatingOrderId === order.orderId && st === order.status
                                ? `${st}...`
                                : st,
                          }))}
                          className={`min-w-[165px] ${
                            updatingOrderId === order.orderId
                              ? "opacity-60 pointer-events-none"
                              : ""
                          }`}
                        />
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-semibold whitespace-nowrap">
                      {formatPrice(order.totalPrice)} تومان
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setInvoiceOrder(order)}
                        className="inline-flex items-center gap-1 rounded-xl border border-gray-200 bg-gray-50 px-3 py-1.5 text-[12px] font-semibold text-gray-700 hover:bg-gray-100 transition cursor-pointer"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        <span>مشاهده</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {orders.length > 0 && totalPages > 1 && (
          <Pagination page={page} setPage={setPage} totalPages={totalPages} />
        )}
      </div>

      <OrderInvoiceModal
        order={invoiceOrder}
        onClose={() => setInvoiceOrder(null)}
      />
    </div>
  );
};

export default OrderManagementPage;
