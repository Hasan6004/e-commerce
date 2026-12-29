import { Order, OrderItem, OrderStatus } from "@/types/order";
import staticProducts from "@/lib/constants/products";
import { supabaseServer } from "../supabase/server";

interface DbOrderProduct {
  id: string | number;
  slug?: string;
  name: string;
  image_src: string;
  price: number;
}

interface DbOrderItemRow {
  product_id: string | number;
  quantity: number;
}

interface DbOrderRow {
  id: string | number;
  order_number: string | number;
  user_id: string | number;
  status: OrderStatus;
  order_date: string;
  total_price: number;
  order_items?: DbOrderItemRow[];
}

const ORDER_SELECT = `
  id,
  order_number,
  user_id,
  status,
  order_date,
  total_price,
  order_items (
    product_id,
    quantity
  )
`;

/**
 * Builds a lookup map from both UUID and legacy numeric product IDs to product metadata.
 * `order_items.product_id` stores legacy numeric IDs while `products.id` is a UUID.
 */
async function loadProductLookup(): Promise<Map<string, DbOrderProduct>> {
  const productMap = new Map<string, DbOrderProduct>();

  for (const sp of staticProducts) {
    productMap.set(String(sp.id), {
      id: sp.id,
      slug: sp.slug,
      name: sp.name,
      image_src: sp.imageSrc,
      price: sp.price,
    });
  }

  const { data } = await supabaseServer
    .from("products")
    .select("id, slug, name, image_src, price");

  if (!data) return productMap;

  const staticIdBySlug = new Map(
    staticProducts.map((sp) => [sp.slug, String(sp.id)]),
  );

  for (const row of data as DbOrderProduct[]) {
    productMap.set(String(row.id), row);
    if (row.slug) {
      const legacyId = staticIdBySlug.get(row.slug);
      if (legacyId) {
        productMap.set(legacyId, row);
      }
    }
  }

  return productMap;
}

export async function fetchUserOrders(userId: string) {
  const { data, error } = await supabaseServer
    .from("orders")
    .select(ORDER_SELECT)
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    return { orders: null, error: "خطا در دریافت سفارش‌ها" };
  }

  const productMap = await loadProductLookup();
  const rows = (data as unknown as DbOrderRow[]) ?? [];
  return {
    orders: rows.map((row) => mapOrder(row, productMap)),
    error: null,
  };
}

export interface AdminOrderFilters {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
  date?: string;
}

export async function fetchAllOrders(filters: AdminOrderFilters = {}) {
  const { page = 1, limit = 8, status, search, date } = filters;

  let query = supabaseServer
    .from("orders")
    .select(ORDER_SELECT, { count: "exact" })
    .order("created_at", { ascending: false });

  if (status && status !== "همه") {
    query = query.eq("status", status);
  }

  if (date) {
    query = query.eq("order_date", date);
  }

  if (search) {
    const trimmed = search
      .trim()
      .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 1776));
    if (/^\d+$/.test(trimmed)) {
      query = query.eq("order_number", Number(trimmed));
    }
  }

  const from = (page - 1) * limit;
  const to = from + limit - 1;
  query = query.range(from, to);

  const { data, count, error } = await query;

  if (error) {
    return { orders: null, totalCount: 0, error: "خطا در دریافت سفارش‌ها" };
  }

  const [{ data: allStatuses }, { data: allUsers }, productMap] =
    await Promise.all([
      supabaseServer.from("orders").select("status"),
      supabaseServer.from("users").select("id, first_name, last_name"),
      loadProductLookup(),
    ]);

  const userNameMap = new Map<string, string>();
  for (const u of (allUsers as { id: string; first_name?: string; last_name?: string }[]) ?? []) {
    const full = `${u.first_name ?? ""} ${u.last_name ?? ""}`.trim();
    if (full) userNameMap.set(String(u.id), full);
  }

  const statusCounts = {
    total: allStatuses?.length ?? 0,
    processing:
      allStatuses?.filter((o) => o.status === "در حال پردازش").length ?? 0,
    shipped: allStatuses?.filter((o) => o.status === "حمل شده").length ?? 0,
  };

  const rows = (data as unknown as DbOrderRow[]) ?? [];
  return {
    orders: rows.map((row) => mapOrder(row, productMap, userNameMap)),
    totalCount: count ?? rows.length,
    statusCounts,
    error: null,
  };
}

function mapOrder(
  row: DbOrderRow,
  productMap: Map<string, DbOrderProduct>,
  userNameMap?: Map<string, string>,
): Order {
  const items: OrderItem[] = (row.order_items ?? []).map((item) => {
    const product = productMap.get(String(item.product_id));
    return {
      productId: String(item.product_id),
      quantity: item.quantity,
      name: product?.name,
      image: product?.image_src,
      price: product?.price ? Number(product.price) : undefined,
    };
  });

  return {
    orderId: String(row.order_number),
    userId: String(row.user_id),
    customerName: userNameMap?.get(String(row.user_id)),
    status: row.status,
    date: row.order_date,
    totalPrice: Number(row.total_price),
    products: items,
  };
}
