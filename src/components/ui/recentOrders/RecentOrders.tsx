import formatPrice from "@/lib/utils/formatPrice";
import formatPersianDate from "@/lib/utils/formatPersianDate";
import { ArrowLeft, ShoppingBag } from "lucide-react";
import Link from "next/link";

export interface RecentOrderItem {
  id: string;
  customer: string;
  date: string;
  amount: number;
  status: string;
}

const RecentOrders = ({ orders = [] }: { orders?: RecentOrderItem[] }) => {
  return (
    <div
      className="w-full rounded-3xl border border-gray-200/80 bg-white p-6 shadow-xs overflow-hidden"
      dir="rtl"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gray-100 text-gray-800">
            <ShoppingBag className="h-4 w-4" />
          </div>
          <h2 className="font-vazir text-[17px] sm:text-[18px] font-bold text-gray-900">
            سفارش‌های اخیر
          </h2>
        </div>

        <Link
          href="/adminPanel/orderManagement"
          className="inline-flex items-center gap-1.5 font-vazir text-[13px] font-medium text-gray-700 hover:text-black transition"
        >
          <span>مشاهده همه سفارش‌ها</span>
          <ArrowLeft className="h-4 w-4" />
        </Link>
      </div>

      <div className="overflow-x-auto w-full rounded-2xl border border-gray-100">
        <table className="w-full">
          <thead className="bg-gray-50 font-vazir text-[13px] sm:text-[14px] text-gray-600 text-center border-b border-gray-200">
            <tr>
              <th className="font-semibold px-4 py-3 whitespace-nowrap">
                شماره سفارش
              </th>
              <th className="font-semibold px-4 py-3 whitespace-nowrap">
                نام مشتری
              </th>
              <th className="font-semibold px-4 py-3 whitespace-nowrap">
                تاریخ
              </th>
              <th className="font-semibold px-4 py-3 whitespace-nowrap">
                مبلغ
              </th>
              <th className="font-semibold px-4 py-3 whitespace-nowrap">
                وضعیت
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {orders.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="font-vazir text-[14px] text-gray-500 text-center py-8"
                >
                  سفارشی یافت نشد
                </td>
              </tr>
            ) : (
              orders.map((item) => (
                <tr
                  key={item.id}
                  className="hover:bg-gray-50/70 transition text-center font-vazir text-[13px] sm:text-[14px] text-gray-800"
                >
                  <td className="px-4 py-3.5 font-bold whitespace-nowrap">
                    {item.id}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    {item.customer}
                  </td>
                  <td className="px-4 py-3.5 text-gray-500 whitespace-nowrap">
                    <span dir="ltr" className="inline-block">
                      {formatPersianDate(item.date)}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 font-semibold whitespace-nowrap">
                    {formatPrice(item.amount)} تومان
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span className="rounded-full bg-gray-100 px-3 py-1 text-[12px] font-medium text-gray-800">
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default RecentOrders;
