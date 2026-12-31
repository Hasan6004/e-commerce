import { Order, OrderItem, OrderStatus, ShippingAddressSnapshot } from "@/types/order";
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
  product_id: string | number | null;
  product_uuid?: string | null;
  quantity: number;
  product_name?: string | null;
  unit_price?: number | null;
  product_image?: string | null;
  selected_size?: string | null;
}

interface DbOrderRow {
  id: string | number;
  order_number: string | number;
  user_id: string | number;
  status: OrderStatus;
  order_date: string;
  total_price: number;
  shipping_address?: ShippingAddressSnapshot | null;
  coupon_code?: string | null;
  coupon_discount?: number | null;
  payment_status?: string | null;
  order_items?: DbOrderItemRow[];
}

const ORDER_SELECT_FULL = `
  id,
  order_number,
  user_id,
  status,
  order_date,
  total_price,
  shipping_address,
  coupon_code,
  coupon_discount,
  payment_status,
  order_items (
    product_id,
    product_uuid,
    quantity,
    product_name,
    unit_price,
    product_image,
    selected_size
  )
`;

const ORDER_SELECT_LEGACY = `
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
 * Loads DB product metadata solely for enriching legacy pre-snapshot orders.
 */
async function loadProductLookup(): Promise<Map<string, DbOrderProduct>> {
  const productMap = new Map<string, DbOrderProduct>();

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
  let { data, error } = await supabaseServer
    .from("orders")
    .select(ORDER_SELECT_FULL)
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error && (error.code === "42703" || error.code === "PGRST204")) {
    const retry = await supabaseServer
      .from("orders")
      .select(ORDER_SELECT_LEGACY)
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    data = retry.data as typeof data;
    error = retry.error;
  }

  if (error) {
    return { orders: null, error: "خطا در دریافت سفارش‌ها" };
  }

  const rows = (data as unknown as DbOrderRow[]) ?? [];
  const needsProductFallback = rows.some((row) =>
    (row.order_items ?? []).some(
      (item) => !item.product_name || item.unit_price === undefined || item.unit_price === null,
    ),
  );

  const [{ data: userRow }, productMap] = await Promise.all([
    supabaseServer
      .from("users")
      .select("id, first_name, last_name")
      .eq("id", userId)
      .maybeSingle(),
    needsProductFallback
      ? loadProductLookup()
      : Promise.resolve(new Map<string, DbOrderProduct>()),
  ]);

  const userNameMap = new Map<string, string>();
  if (userRow) {
    const full = `${userRow.first_name ?? ""} ${userRow.last_name ?? ""}`.trim();
    if (full) userNameMap.set(String(userRow.id), full);
  }

  return {
    orders: rows.map((row) => mapOrder(row, productMap, userNameMap)),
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

async function runAdminOrdersQuery(
  selectFields: string,
  filters: AdminOrderFilters,
) {
  const { page = 1, limit = 8, status, search, date } = filters;
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  let query = supabaseServer
    .from("orders")
    .select(selectFields, { count: "exact" })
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

  return query.range(from, to);
}

export async function fetchAllOrders(filters: AdminOrderFilters = {}) {
  let { data, count, error } = await runAdminOrdersQuery(
    ORDER_SELECT_FULL,
    filters,
  );

  if (error && (error.code === "42703" || error.code === "PGRST204")) {
    const retry = await runAdminOrdersQuery(ORDER_SELECT_LEGACY, filters);
    data = retry.data;
    count = retry.count;
    error = retry.error;
  }

  if (error) {
    return { orders: null, totalCount: 0, error: "خطا در دریافت سفارش‌ها" };
  }

  const rows = (data as unknown as DbOrderRow[]) ?? [];
  const uniqueUserIds = Array.from(
    new Set(rows.map((r) => String(r.user_id)).filter(Boolean)),
  );
  const needsProductFallback = rows.some((row) =>
    (row.order_items ?? []).some(
      (item) => !item.product_name || item.unit_price === undefined || item.unit_price === null,
    ),
  );

  const [{ data: allStatuses }, usersRes, productMap] = await Promise.all([
    supabaseServer.from("orders").select("status"),
    uniqueUserIds.length > 0
      ? supabaseServer
          .from("users")
          .select("id, first_name, last_name")
          .in("id", uniqueUserIds)
      : Promise.resolve({ data: [] as { id: string; first_name?: string; last_name?: string }[] }),
    needsProductFallback
      ? loadProductLookup()
      : Promise.resolve(new Map<string, DbOrderProduct>()),
  ]);

  const userNameMap = new Map<string, string>();
  for (const u of (usersRes.data as { id: string; first_name?: string; last_name?: string }[]) ?? []) {
    const full = `${u.first_name ?? ""} ${u.last_name ?? ""}`.trim();
    if (full) userNameMap.set(String(u.id), full);
  }

  const statusCounts = {
    total: allStatuses?.length ?? 0,
    processing:
      allStatuses?.filter((o) => o.status === "در حال پردازش").length ?? 0,
    shipped: allStatuses?.filter((o) => o.status === "حمل شده").length ?? 0,
  };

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
    const lookupKey = String(item.product_uuid ?? item.product_id ?? "");
    const fallbackProduct = productMap.get(lookupKey);
    const snapshotPrice =
      item.unit_price !== undefined && item.unit_price !== null
        ? Number(item.unit_price)
        : undefined;

    return {
      productId: lookupKey,
      quantity: item.quantity,
      ...(item.selected_size ? { selectedSize: item.selected_size } : {}),
      name: item.product_name ?? fallbackProduct?.name,
      image: item.product_image ?? fallbackProduct?.image_src,
      price:
        snapshotPrice ??
        (fallbackProduct?.price ? Number(fallbackProduct.price) : undefined),
    };
  });

  return {
    orderId: String(row.order_number),
    userId: String(row.user_id),
    customerName: userNameMap?.get(String(row.user_id)),
    status: row.status,
    date: row.order_date,
    totalPrice: Number(row.total_price),
    ...(row.shipping_address ? { shippingAddress: row.shipping_address } : {}),
    ...(row.coupon_code ? { couponCode: row.coupon_code } : {}),
    ...(row.coupon_discount ? { couponDiscount: Number(row.coupon_discount) } : {}),
    ...(row.payment_status ? { paymentStatus: row.payment_status } : {}),
    products: items,
  };
}
