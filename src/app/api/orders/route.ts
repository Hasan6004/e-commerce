import { getCurrentUser } from "@/lib/auth/jwt";
import { createNewOrder, updateOrderStatus } from "@/lib/orders/mutations";
import { fetchAllOrders, fetchUserOrders } from "@/lib/orders/queries";
import { OrderStatus } from "@/types/order";
import { NextRequest, NextResponse } from "next/server";

const VALID_ORDER_STATUSES: OrderStatus[] = [
  "در حال پردازش",
  "حمل شده",
  "تحویل داده شده",
  "لغو شده",
];

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "لطفا ابتدا وارد شوید" },
        { status: 401 },
      );
    }

    const scope = req.nextUrl.searchParams.get("scope");

    if (scope === "all") {
      if (user.role !== "admin") {
        return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 403 });
      }

      const rawPage = Number(req.nextUrl.searchParams.get("_page") || "1");
      const rawLimit = Number(req.nextUrl.searchParams.get("_limit") || "8");
      const page =
        Number.isFinite(rawPage) && rawPage >= 1 ? Math.trunc(rawPage) : 1;
      const limit =
        Number.isFinite(rawLimit) && rawLimit >= 1
          ? Math.min(50, Math.trunc(rawLimit))
          : 8;
      const status = req.nextUrl.searchParams.get("status") || undefined;
      const search = req.nextUrl.searchParams.get("search") || undefined;
      const date = req.nextUrl.searchParams.get("date") || undefined;

      const result = await fetchAllOrders({
        page,
        limit,
        status,
        search,
        date,
      });

      if (result.error) {
        return NextResponse.json({ error: result.error }, { status: 500 });
      }

      return NextResponse.json({
        orders: result.orders,
        totalCount: result.totalCount,
        statusCounts: result.statusCounts,
      });
    }

    const { orders, error } = await fetchUserOrders(String(user.id));
    if (error) {
      return NextResponse.json({ error }, { status: 500 });
    }

    return NextResponse.json({ orders });
  } catch {
    return NextResponse.json(
      { error: "خطا در دریافت سفارش‌ها" },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "لطفا ابتدا وارد شوید" },
        { status: 401 },
      );
    }

    const body = await req.json();
    const { products, couponCode } = body;

    if (!products || !Array.isArray(products) || products.length === 0) {
      return NextResponse.json(
        { error: "سبد خرید خالی است" },
        { status: 400 },
      );
    }

    const serverOrderId = String(
      Math.trunc(100000000 + Math.random() * 900000000),
    );
    const serverDate = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    })
      .format(new Date())
      .replaceAll("/", "-");

    const { order, error, statusCode } = await createNewOrder({
      orderId: serverOrderId,
      userId: String(user.id),
      products,
      status: "در حال پردازش",
      date: serverDate,
      couponCode: typeof couponCode === "string" ? couponCode : undefined,
    });

    if (error || !order) {
      return NextResponse.json(
        { error: error || "خطا در ایجاد سفارش" },
        { status: statusCode || 500 },
      );
    }

    return NextResponse.json({ order }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "خطا در ایجاد سفارش" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 403 });
    }

    const { orderId, status } = (await req.json()) as {
      orderId: string;
      status: OrderStatus;
    };

    if (!orderId || !status || !VALID_ORDER_STATUSES.includes(status)) {
      return NextResponse.json(
        { error: "شماره سفارش یا وضعیت نامعتبر است" },
        { status: 400 },
      );
    }

    const { order, error, statusCode } = await updateOrderStatus(orderId, status);
    if (error) {
      return NextResponse.json({ error }, { status: statusCode || 500 });
    }

    return NextResponse.json({ order });
  } catch {
    return NextResponse.json(
      { error: "خطا در بروزرسانی وضعیت سفارش" },
      { status: 500 },
    );
  }
}
