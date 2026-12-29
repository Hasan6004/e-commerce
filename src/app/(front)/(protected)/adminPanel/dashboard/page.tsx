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
import { LayoutDashboard } from "lucide-react";
import { useEffect, useState } from "react";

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

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const res = await axios.get<DashboardResponse>("/api/admin/dashboard", {
          withCredentials: true,
        });
        setData(res.data);
      } catch {
        // Keep defaults if request fails
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, []);

  if (loading && !data) {
    return <DashboardSkeleton />;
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
