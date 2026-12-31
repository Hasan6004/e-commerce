"use client";

import { useTheme } from "@/components/ui/theme/ThemeProvider";
import formatPrice from "@/lib/utils/formatPrice";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

export interface MonthlySalesPoint {
  month: string;
  فروش: number;
  سفارشات: number;
}

export default function MonthlySalesChart({
  data = [],
}: {
  data?: MonthlySalesPoint[];
}) {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  return (
    <div
      className="w-full rounded-3xl border border-gray-200/80 bg-white p-6 shadow-xs min-h-[360px]"
      dir="rtl"
    >
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="font-vazir text-[17px] sm:text-[18px] font-bold text-gray-900">
            روند فروش ماهانه
          </h2>
          <p className="font-vazir text-[12px] text-gray-500">
            آمار واقعی فروش و تعداد سفارش‌های ثبت‌شده در ماه‌های سال
          </p>
        </div>
      </div>

      <div className="w-full h-[280px]" dir="ltr">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke={isDark ? "#273854" : "#f1f5f9"}
            />
            <XAxis
              dataKey="month"
              tick={{ fontSize: 12, fill: isDark ? "#cbd5e1" : "#475569" }}
            />
            <YAxis
              yAxisId="sales"
              tickFormatter={(val) =>
                typeof val === "number" ? formatPrice(val) : String(val)
              }
              tick={{ fontSize: 11, fill: isDark ? "#cbd5e1" : "#475569" }}
              width={75}
            />
            <YAxis
              yAxisId="orders"
              orientation="right"
              allowDecimals={false}
              tickFormatter={(val) =>
                typeof val === "number" ? formatPrice(val) : String(val)
              }
              tick={{ fontSize: 11, fill: "#10b981" }}
              width={40}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: isDark ? "#0f172a" : "#ffffff",
                borderColor: isDark ? "#273854" : "#e2e8f0",
                color: isDark ? "#f8fafc" : "#0f172a",
                borderRadius: "12px",
              }}
              formatter={(value) =>
                typeof value === "number" ? formatPrice(value) : String(value)
              }
            />
            <Legend />
            <Line
              yAxisId="sales"
              type="monotone"
              dataKey="فروش"
              stroke={isDark ? "#38bdf8" : "#111827"}
              strokeWidth={3}
              dot={false}
            />
            <Line
              yAxisId="orders"
              type="monotone"
              dataKey="سفارشات"
              stroke="#10b981"
              strokeWidth={3}
              dot={{ r: 3 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
