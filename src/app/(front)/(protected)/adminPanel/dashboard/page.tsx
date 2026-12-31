"use client";

import KpiCard from "@/components/ui/kpiCard/KpiCard";
import MonthlySalesChart, {
  MonthlySalesPoint,
} from "@/components/ui/chart/Chart";
import LowStock, { LowStockItem } from "@/components/ui/lowStock/LowStock";
import RecentOrders, {
  RecentOrderItem,
} from "@/components/ui/recentOrders/RecentOrders";
import { DashboardSkeleton } from "@/components/ui/skeleton/Skeletons";
import formatPrice from "@/lib/utils/formatPrice";
import axios from "axios";
import { AlertTriangle, LayoutDashboard, RotateCcw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

interface DashboardResponse {
  kpis: {
    totalSales: number;
    totalOrders: number;
    totalStock: number;
    averageOrder: number;
    salesChange: number;
    ordersChange: number;
    stockChange: number;
    avgChange: number;
  };
  monthlySales: MonthlySalesPoint[];
  lowStock: LowStockItem[];
  recentOrders: RecentOrderItem[];
}

const DashboardPage = () => {
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get<DashboardResponse>("/api/admin/dashboard", {
        withCredentials: true,
      });
      setData(res.data);
    } catch {
      setError("خطا در دریافت اطلاعات داشبورد. لطفا اتصال خود را بررسی کنید.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading && !data) {
    return <DashboardSkeleton />;
  }

  if (error && !data) {
    return (
      <div
        className="flex flex-col items-center justify-center gap-4 rounded-3xl border border-red-200 bg-red-50/60 p-10 text-center font-vazir"
        dir="rtl"
      >
        <AlertTriangle className="h-10 w-10 text-red-600" />
        <p className="text-[15px] font-bold text-gray-900">{error}</p>
        <button
          type="button"
          onClick={loadDashboard}
          className="inline-flex items-center gap-2 rounded-xl bg-black px-5 py-2.5 text-[13px] font-bold text-white hover:bg-neutral-800 cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" />
          <span>تلاش مجدد</span>
        </button>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6 pb-20" dir="rtl">
      <div className="flex items-center gap-3 rounded-3xl border border-gray-200/80 bg-gradient-to-l from-gray-50 via-white to-gray-100 p-6 shadow-xs">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-black text-white">
          <LayoutDashboard className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-vazir text-[20px] sm:text-[24px] font-bold text-gray-900">
            داشبورد مدیریت
          </h1>
          <p className="font-vazir text-[13px] text-gray-500">
            خلاصه وضعیت فروش، سفارش‌ها و موجودی انبار
          </p>
        </div>
      </div>

      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <KpiCard
          title="مجموع فروش (تومان)"
          change={data?.kpis.salesChange ?? 0}
          value={String(data?.kpis.totalSales ?? 0)}
          iconSrc="/images/sale.png"
        />
        <KpiCard
          title="تعداد سفارشات"
          value={formatPrice(data?.kpis.totalOrders ?? 0) || "۰"}
          change={data?.kpis.ordersChange ?? 0}
          iconSrc="/images/order.png"
        />
        <KpiCard
          title="موجودی کالاها"
          value={formatPrice(data?.kpis.totalStock ?? 0) || "۰"}
          change={data?.kpis.stockChange ?? 0}
          iconSrc="/images/products.png"
        />
        <KpiCard
          title="میانگین مبلغ سفارش"
          value={String(data?.kpis.averageOrder ?? 0)}
          change={data?.kpis.avgChange ?? 0}
          iconSrc="/images/average.png"
        />
      </section>

      <MonthlySalesChart data={data?.monthlySales ?? []} />
      <LowStock items={data?.lowStock} />
      <RecentOrders orders={data?.recentOrders} />
    </div>
  );
};

export default DashboardPage;
