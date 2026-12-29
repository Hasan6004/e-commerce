import { Order, OrderItem, OrderStatus } from "@/types/order";
import staticProducts from "@/lib/constants/products";
import { calculateCouponDiscount } from "@/lib/constants/coupons";
import { supabaseServer } from "../supabase/server";

interface DbProductForOrder {
  id: string;
  slug: string;
  name: string;
  price: number;
  discount_percent: number;
  in_stock: number;
  is_active: boolean;
}

interface CreateOrderInput {
  orderId: string;
  userId: string;
  products: OrderItem[];
  status: OrderStatus;
  date: string;
  couponCode?: string;
}

function buildProductLookupMaps(allProducts: DbProductForOrder[]) {
  const staticIdBySlug = new Map(
    staticProducts.map((sp) => [sp.slug, Number(sp.id)]),
  );
  const productByKey = new Map<string, DbProductForOrder>();
  const legacyIdByUuid = new Map<string, number>();

  for (const p of allProducts) {
    productByKey.set(String(p.id), p);
    const legacyId = staticIdBySlug.get(p.slug);
    if (legacyId !== undefined && !Number.isNaN(legacyId)) {
      productByKey.set(String(legacyId), p);
      legacyIdByUuid.set(String(p.id), legacyId);
    }
  }

  return { productByKey, legacyIdByUuid };
}

export async function createNewOrder(input: CreateOrderInput) {
  const { data: allProducts, error: productsError } = await supabaseServer
    .from("products")
    .select("id, slug, name, price, discount_percent, in_stock, is_active");

  if (productsError || !allProducts) {
    return {
      order: null,
      error: "خطا در بررسی اطلاعات محصولات",
      statusCode: 500,
    };
  }

  const { productByKey, legacyIdByUuid } = buildProductLookupMaps(
    allProducts as DbProductForOrder[],
  );

  const qtyByDbId = new Map<string, { product: DbProductForOrder; qty: number }>();

  for (const item of input.products) {
    const qty = Number(item.quantity);
    if (!Number.isInteger(qty) || qty <= 0) {
      return {
        order: null,
        error: "تعداد محصول نامعتبر است",
        statusCode: 400,
      };
    }

    const dbProduct = productByKey.get(String(item.productId));
    if (!dbProduct || !dbProduct.is_active) {
      return {
        order: null,
        error: "یک یا چند محصول انتخاب‌شده موجود یا فعال نیست",
        statusCode: 400,
      };
    }

    const existing = qtyByDbId.get(String(dbProduct.id));
    if (existing) {
      existing.qty += qty;
    } else {
      qtyByDbId.set(String(dbProduct.id), { product: dbProduct, qty });
    }
  }

  let authoritativeTotal = 0;
  for (const { product, qty } of qtyByDbId.values()) {
    if (Number(product.in_stock) < qty) {
      return {
        order: null,
        error: `موجودی کالای «${product.name}» کافی نیست`,
        statusCode: 400,
      };
    }

    const unitPrice = Number(product.price);
    const discount = Number(product.discount_percent || 0);
    const discountedUnit = Math.max(0, unitPrice - (unitPrice * discount) / 100);
    authoritativeTotal += discountedUnit * qty;
  }

  authoritativeTotal = Math.round(authoritativeTotal);

  if (input.couponCode && input.couponCode.trim().length > 0) {
    const couponResult = calculateCouponDiscount(
      input.couponCode,
      authoritativeTotal,
    );
    if (!couponResult.valid) {
      return {
        order: null,
        error: couponResult.error || "کد تخفیف نامعتبر است",
        statusCode: 400,
      };
    }
    authoritativeTotal = Math.max(
      0,
      authoritativeTotal - couponResult.discountAmount,
    );
  }

  const numericOrderNumber = Number(input.orderId);
  const { data: orderData, error: orderError } = await supabaseServer
    .from("orders")
    .insert({
      order_number: Number.isNaN(numericOrderNumber)
        ? input.orderId
        : numericOrderNumber,
      user_id: input.userId,
      status: input.status || "در حال پردازش",
      order_date: input.date,
      total_price: authoritativeTotal,
    })
    .select()
    .single();

  if (orderError || !orderData) {
    return { order: null, error: "خطا در ثبت سفارش", statusCode: 500 };
  }

  if (input.products.length > 0) {
    const itemsToInsert = Array.from(qtyByDbId.values()).map(
      ({ product, qty }) => ({
        order_id: orderData.id,
        product_id: legacyIdByUuid.get(String(product.id)) ?? product.id,
        quantity: qty,
      }),
    );

    const { error: itemsError } = await supabaseServer
      .from("order_items")
      .insert(itemsToInsert);

    if (itemsError) {
      await supabaseServer.from("orders").delete().eq("id", orderData.id);
      return { order: null, error: "خطا در ثبت اقلام سفارش", statusCode: 500 };
    }

    await Promise.all(
      Array.from(qtyByDbId.values()).map(({ product, qty }) =>
        supabaseServer
          .from("products")
          .update({ in_stock: Math.max(0, Number(product.in_stock) - qty) })
          .eq("id", product.id),
      ),
    );
  }

  const createdOrder: Order = {
    orderId: String(orderData.order_number),
    userId: String(orderData.user_id),
    status: orderData.status,
    date: orderData.order_date,
    totalPrice: Number(orderData.total_price),
    products: input.products,
  };

  return { order: createdOrder, error: null, statusCode: 201 };
}

export async function updateOrderStatus(
  orderNumber: string,
  status: OrderStatus,
) {
  const numericOrderNumber = Number(orderNumber);
  const matchVal = Number.isNaN(numericOrderNumber)
    ? orderNumber
    : numericOrderNumber;

  const { data: existingOrder, error: fetchError } = await supabaseServer
    .from("orders")
    .select("id, status, order_items(product_id, quantity)")
    .eq("order_number", matchVal)
    .single();

  if (fetchError || !existingOrder) {
    return { order: null, error: "سفارش موردنظر یافت نشد", statusCode: 404 };
  }

  const prevStatus = existingOrder.status as OrderStatus;
  const items =
    (existingOrder.order_items as { product_id: number | string; quantity: number }[]) ??
    [];

  // Adjust product stock when crossing the cancelled boundary
  const becomingCancelled = prevStatus !== "لغو شده" && status === "لغو شده";
  const leavingCancelled = prevStatus === "لغو شده" && status !== "لغو شده";

  if ((becomingCancelled || leavingCancelled) && items.length > 0) {
    const { data: allProducts } = await supabaseServer
      .from("products")
      .select("id, slug, name, price, discount_percent, in_stock, is_active");

    if (allProducts) {
      const { productByKey } = buildProductLookupMaps(
        allProducts as DbProductForOrder[],
      );

      if (leavingCancelled) {
        for (const item of items) {
          const p = productByKey.get(String(item.product_id));
          if (p && Number(p.in_stock) < item.quantity) {
            return {
              order: null,
              error: `موجودی کالای «${p.name}» برای فعال‌سازی مجدد سفارش کافی نیست`,
              statusCode: 400,
            };
          }
        }
      }

      await Promise.all(
        items.map((item) => {
          const p = productByKey.get(String(item.product_id));
          if (!p) return Promise.resolve();
          const delta = becomingCancelled ? item.quantity : -item.quantity;
          const nextStock = Math.max(0, Number(p.in_stock) + delta);
          return supabaseServer
            .from("products")
            .update({ in_stock: nextStock })
            .eq("id", p.id);
        }),
      );
    }
  }

  const { data, error } = await supabaseServer
    .from("orders")
    .update({ status })
    .eq("order_number", matchVal)
    .select()
    .single();

  if (error || !data) {
    return {
      order: null,
      error: "خطا در بروزرسانی وضعیت سفارش",
      statusCode: 500,
    };
  }

  return { order: data, error: null, statusCode: 200 };
}
