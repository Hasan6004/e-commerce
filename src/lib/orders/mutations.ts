import { Order, OrderItem, OrderStatus, ShippingAddressSnapshot } from "@/types/order";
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
  size_stock?: Record<string, number> | null;
  image_src: string;
  is_active: boolean;
}

interface CreateOrderInput {
  orderId: string;
  userId: string;
  addressId: string;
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

function isMissingColumnOrRpc(error: { code?: string; message?: string } | null) {
  if (!error) return false;
  return (
    error.code === "PGRST202" ||
    error.code === "42883" ||
    error.code === "42703" ||
    error.code === "PGRST204"
  );
}

export async function createNewOrder(input: CreateOrderInput) {
  // 1) Verify address ownership server-side
  const { data: addrRow, error: addrErr } = await supabaseServer
    .from("addresses")
    .select("id, province, city, postal_code, address")
    .eq("id", input.addressId)
    .eq("user_id", input.userId)
    .maybeSingle();

  if (addrErr || !addrRow) {
    return {
      order: null,
      error: "آدرس انتخاب‌شده معتبر نیست یا متعلق به شما نیست",
      statusCode: 400,
    };
  }

  const shippingAddress: ShippingAddressSnapshot = {
    addressId: String(addrRow.id),
    province: addrRow.province,
    city: addrRow.city,
    postalCode: addrRow.postal_code,
    fullAddress: addrRow.address,
  };

  // 2) Load authoritative product records from DB
  let productsRes = await supabaseServer
    .from("products")
    .select("id, slug, name, price, discount_percent, in_stock, size_stock, image_src, is_active");

  if (productsRes.error && isMissingColumnOrRpc(productsRes.error)) {
    productsRes = (await supabaseServer
      .from("products")
      .select("id, slug, name, price, discount_percent, in_stock, image_src, is_active")) as typeof productsRes;
  }

  if (productsRes.error || !productsRes.data) {
    return {
      order: null,
      error: "خطا در بررسی اطلاعات محصولات",
      statusCode: 503,
    };
  }

  const { productByKey, legacyIdByUuid } = buildProductLookupMaps(
    productsRes.data as DbProductForOrder[],
  );

  // Aggregate items by (product.id, selectedSize)
  const aggregated = new Map<
    string,
    { product: DbProductForOrder; qty: number; selectedSize?: string }
  >();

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

    const selectedSize = item.selectedSize?.trim() || undefined;
    const aggKey = `${dbProduct.id}::${selectedSize ?? ""}`;
    const existing = aggregated.get(aggKey);
    if (existing) {
      existing.qty += qty;
    } else {
      aggregated.set(aggKey, {
        product: dbProduct,
        qty,
        selectedSize,
      });
    }
  }

  const rpcItems = Array.from(aggregated.values()).map(
    ({ product, qty, selectedSize }) => ({
      product_uuid: product.id,
      legacy_id: legacyIdByUuid.get(String(product.id)) ?? null,
      quantity: qty,
      selected_size: selectedSize ?? null,
    }),
  );

  const numericOrderNumber = Number(input.orderId);

  // 3) Execute atomic PostgreSQL transaction with row locks (FOR UPDATE)
  const { data: rpcOrder, error: rpcError } = await supabaseServer.rpc(
    "create_order_atomic",
    {
      p_user_id: input.userId,
      p_address_id: input.addressId,
      p_order_number: numericOrderNumber,
      p_order_date: input.date,
      p_items: rpcItems,
      p_coupon_code: input.couponCode?.trim() || null,
      p_payment_status: "paid",
    },
  );

  if (!rpcError && rpcOrder) {
    const snapshotProducts: OrderItem[] = Array.from(aggregated.values()).map(
      ({ product, qty, selectedSize }) => {
        const unitPrice = Math.round(
          Math.max(
            0,
            Number(product.price) -
              (Number(product.price) * Number(product.discount_percent || 0)) /
                100,
          ),
        );
        return {
          productId: String(product.id),
          quantity: qty,
          selectedSize,
          name: product.name,
          image: product.image_src,
          price: unitPrice,
        };
      },
    );

    return {
      order: {
        ...(rpcOrder as Order),
        products: snapshotProducts,
      },
      error: null,
      statusCode: 201,
    };
  }

  // If RPC exists and rejected the order (insufficient stock, invalid coupon, etc.), surface error
  if (rpcError && !isMissingColumnOrRpc(rpcError)) {
    return {
      order: null,
      error: rpcError.message || "خطا در ثبت سفارش",
      statusCode: rpcError.code === "P0001" ? 400 : 500,
    };
  }

  // Fallback compatibility path ONLY if SQL migration RPC has not been applied yet
  let authoritativeTotal = 0;
  for (const { product, qty, selectedSize } of aggregated.values()) {
    if (product.size_stock && typeof product.size_stock === "object") {
      if (!selectedSize || !(selectedSize in product.size_stock)) {
        return {
          order: null,
          error: `لطفا سایز معتبر برای «${product.name}» انتخاب کنید`,
          statusCode: 400,
        };
      }
      if (Number(product.size_stock[selectedSize] ?? 0) < qty) {
        return {
          order: null,
          error: `موجودی سایز ${selectedSize} برای «${product.name}» کافی نیست`,
          statusCode: 400,
        };
      }
    } else if (Number(product.in_stock) < qty) {
      return {
        order: null,
        error: `موجودی کالای «${product.name}» کافی نیست`,
        statusCode: 400,
      };
    }

    const unitPrice = Number(product.price);
    const discount = Number(product.discount_percent || 0);
    const discountedUnit = Math.round(
      Math.max(0, unitPrice - (unitPrice * discount) / 100),
    );
    authoritativeTotal += discountedUnit * qty;
  }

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

  const itemsToInsert = Array.from(aggregated.values()).map(({ product, qty }) => ({
    order_id: orderData.id,
    product_id: legacyIdByUuid.get(String(product.id)) ?? product.id,
    quantity: qty,
  }));

  const { error: itemsError } = await supabaseServer
    .from("order_items")
    .insert(itemsToInsert);

  if (itemsError) {
    await supabaseServer.from("orders").delete().eq("id", orderData.id);
    return { order: null, error: "خطا در ثبت اقلام سفارش", statusCode: 500 };
  }

  await Promise.all(
    Array.from(aggregated.values()).map(({ product, qty }) =>
      supabaseServer
        .from("products")
        .update({ in_stock: Math.max(0, Number(product.in_stock) - qty) })
        .eq("id", product.id),
    ),
  );

  const createdOrder: Order = {
    orderId: String(orderData.order_number),
    userId: String(orderData.user_id),
    status: orderData.status,
    date: orderData.order_date,
    totalPrice: Number(orderData.total_price),
    shippingAddress,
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

  // Try atomic RPC first
  if (!Number.isNaN(numericOrderNumber)) {
    const { data: rpcRes, error: rpcErr } = await supabaseServer.rpc(
      "update_order_status_atomic",
      {
        p_order_number: numericOrderNumber,
        p_new_status: status,
      },
    );

    if (!rpcErr && rpcRes) {
      return { order: rpcRes, error: null, statusCode: 200 };
    }

    if (rpcErr && !isMissingColumnOrRpc(rpcErr)) {
      return {
        order: null,
        error: rpcErr.message || "خطا در بروزرسانی وضعیت سفارش",
        statusCode: rpcErr.code === "P0001" ? 400 : 500,
      };
    }
  }

  // Compatibility fallback if RPC is not applied yet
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

  const becomingCancelled = prevStatus !== "لغو شده" && status === "لغو شده";
  const leavingCancelled = prevStatus === "لغو شده" && status !== "لغو شده";

  if ((becomingCancelled || leavingCancelled) && items.length > 0) {
    const { data: allProducts } = await supabaseServer
      .from("products")
      .select("id, slug, name, price, discount_percent, in_stock, image_src, is_active");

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
