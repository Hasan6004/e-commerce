import { getCurrentUser } from "@/lib/auth/jwt";
import { supabaseServer } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

const PERSIAN_MONTHS = [
  "فروردین",
  "اردیبهشت",
  "خرداد",
  "تیر",
  "مرداد",
  "شهریور",
  "مهر",
  "آبان",
  "آذر",
  "دی",
  "بهمن",
  "اسفند",
];

function toLatinDigits(str: string): string {
  return str.replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 1776));
}

function getPersianMonthIndex(
  orderDate?: string | null,
  createdAt?: string | null,
): number | null {
  if (orderDate) {
    const latin = toLatinDigits(orderDate).replaceAll("/", "-");
    const parts = latin.split("-");
    if (parts.length >= 2) {
      const m = Number(parts[1]);
      if (Number.isInteger(m) && m >= 1 && m <= 12) {
        return m - 1;
      }
    }
  }
  if (createdAt) {
    const d = new Date(createdAt);
    if (!Number.isNaN(d.getTime())) {
      const formatted = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
        month: "numeric",
      }).format(d);
      const m = Number(toLatinDigits(formatted));
      if (Number.isInteger(m) && m >= 1 && m <= 12) {
        return m - 1;
      }
    }
  }
  return null;
}

export async function GET() {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== "admin") {
      return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 403 });
    }

    const [ordersRes, productsRes, lowStockRes, recentOrdersRes] =
      await Promise.all([
        supabaseServer
          .from("orders")
          .select("total_price, status, order_date, created_at"),
        supabaseServer.from("products").select("in_stock, is_active"),
        supabaseServer
          .from("products")
          .select("id, slug, name, image_src, in_stock")
          .order("in_stock", { ascending: true })
          .limit(3),
        supabaseServer
          .from("orders")
          .select(
            "id, order_number, order_date, total_price, status, user:users(first_name, last_name)",
          )
          .order("created_at", { ascending: false })
          .limit(6),
      ]);

    const orders = ordersRes.data ?? [];
    const products = productsRes.data ?? [];

    const activeOrders = orders.filter((o) => o.status !== "لغو شده");
    const totalSales = activeOrders.reduce(
      (acc, o) => acc + Number(o.total_price || 0),
      0,
    );
    const totalOrders = orders.length;
    const totalStock = products.reduce(
      (acc, p) => acc + Number(p.in_stock || 0),
      0,
    );
    const averageOrder =
      activeOrders.length > 0
        ? Math.round(totalSales / activeOrders.length)
        : 0;

    // Build 12-month Persian sales series from real orders
    const monthlySales = PERSIAN_MONTHS.map((month) => ({
      month,
      فروش: 0,
      سفارشات: 0,
    }));

    for (const o of orders) {
      const idx = getPersianMonthIndex(o.order_date, o.created_at);
      if (idx !== null && monthlySales[idx]) {
        monthlySales[idx].سفارشات += 1;
        if (o.status !== "لغو شده") {
          monthlySales[idx].فروش += Number(o.total_price || 0);
        }
      }
    }

    const activeOrderRate =
      totalOrders > 0
        ? Math.round((activeOrders.length / totalOrders) * 100)
        : 0;
    const inStockProductRate =
      products.length > 0
        ? Math.round(
            (products.filter((p) => Number(p.in_stock) > 0).length /
              products.length) *
              100,
          )
        : 0;
    const deliveredRate =
      totalOrders > 0
        ? Math.round(
            (orders.filter((o) => o.status === "تحویل داده شده").length /
              totalOrders) *
              100,
          )
        : 0;

    return NextResponse.json({
      kpis: {
        totalSales,
        totalOrders,
        totalStock,
        averageOrder,
        salesChange: activeOrderRate,
        ordersChange: deliveredRate,
        stockChange: inStockProductRate,
        avgChange: activeOrderRate,
      },
      monthlySales,
      lowStock: (lowStockRes.data ?? []).map((p) => ({
        id: String(p.id),
        slug: p.slug,
        name: p.name,
        imageSrc: p.image_src,
        inStock: p.in_stock,
      })),
      recentOrders: (recentOrdersRes.data ?? []).map((o) => {
        const userObj = Array.isArray(o.user) ? o.user[0] : o.user;
        return {
          id: String(o.order_number),
          customer: userObj
            ? `${userObj.first_name ?? ""} ${userObj.last_name ?? ""}`.trim()
            : "کاربر",
          date: o.order_date,
          amount: Number(o.total_price),
          status: o.status,
        };
      }),
    });
  } catch {
    return NextResponse.json(
      { error: "خطا در دریافت اطلاعات داشبورد" },
      { status: 500 },
    );
  }
}
