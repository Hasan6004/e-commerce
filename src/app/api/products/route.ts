import { getCurrentUser } from "@/lib/auth/jwt";
import { getProducts, productMapper, DbProductRow } from "@/lib/products/queries";
import { supabaseServer } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isSafeImageSrc(src: unknown): src is string {
  if (typeof src !== "string") return false;
  const trimmed = src.trim();
  return (
    (trimmed.startsWith("/") && !trimmed.startsWith("//")) ||
    trimmed.startsWith("https://")
  );
}

function sanitizeSpecs(raw: unknown): Record<string, string> | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw)) {
    const key = k.trim();
    if (!key || key === "__reviews") continue;
    if (typeof v === "string" && v.trim()) {
      out[key] = v.trim();
    }
  }
  return Object.keys(out).length > 0 ? out : null;
}

function sanitizeSizeStock(
  raw: unknown,
): { sizeStock: Record<string, number> | null; error?: string } {
  if (raw === undefined || raw === null) return { sizeStock: null };
  if (typeof raw !== "object" || Array.isArray(raw)) {
    return { sizeStock: null, error: "فرمت موجودی سایزها نامعتبر است" };
  }
  const out: Record<string, number> = {};
  for (const [rawSize, rawQty] of Object.entries(raw)) {
    const size = rawSize.trim();
    if (!size) continue;
    const qty = Number(rawQty);
    if (!Number.isInteger(qty) || qty < 0) {
      return {
        sizeStock: null,
        error: `موجودی سایز «${size}» باید عدد صحیح غیرمنفی باشد`,
      };
    }
    out[size] = qty;
  }
  return { sizeStock: Object.keys(out).length > 0 ? out : null };
}

export async function GET(req: NextRequest) {
  try {
    const wantsInactive =
      req.nextUrl.searchParams.get("includeInactive") === "true";
    const user = wantsInactive ? await getCurrentUser() : null;
    const includeInactive = wantsInactive && user?.role === "admin";

    const response = await getProducts({ includeInactive });

    if (response.error) {
      return NextResponse.json(
        { error: response.error },
        { status: response.statusCode || 503 },
      );
    }

    return NextResponse.json({ products: response.products });
  } catch {
    return NextResponse.json(
      { error: "خطا در دریافت محصولات" },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 403 });
    }

    const body = await req.json();
    const {
      name,
      brand,
      category,
      price,
      discountPercent = 0,
      inStock = 0,
      sizeStock,
      color,
      imageSrc,
      description,
      specs,
      isActive = true,
    } = body;

    if (!name || !category || price === undefined) {
      return NextResponse.json(
        { error: "نام، دسته‌بندی و قیمت محصول الزامی است" },
        { status: 400 },
      );
    }

    const numericPrice = Number(price);
    const numericDiscount = Number(discountPercent) || 0;
    const { sizeStock: parsedSizeStock, error: sizeError } =
      sanitizeSizeStock(sizeStock);

    if (sizeError) {
      return NextResponse.json({ error: sizeError }, { status: 400 });
    }

    const numericStock = parsedSizeStock
      ? Object.values(parsedSizeStock).reduce((acc, q) => acc + q, 0)
      : Number(inStock) || 0;

    if (
      Number.isNaN(numericPrice) ||
      numericPrice < 0 ||
      Number.isNaN(numericDiscount) ||
      numericDiscount < 0 ||
      numericDiscount > 100 ||
      Number.isNaN(numericStock) ||
      numericStock < 0
    ) {
      return NextResponse.json(
        { error: "مقادیر قیمت، تخفیف یا موجودی نامعتبر است" },
        { status: 400 },
      );
    }

    if (imageSrc && !isSafeImageSrc(imageSrc)) {
      return NextResponse.json(
        { error: "آدرس تصویر نامعتبر است" },
        { status: 400 },
      );
    }

    const cleanSpecs = sanitizeSpecs(specs);
    const baseSlug = name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9\u0600-\u06FF]+/g, "-")
      .replace(/^-|-$/g, "");
    const slug = `${baseSlug || "product"}-${Date.now().toString(36)}`;

    const payload: Record<string, unknown> = {
      slug,
      name: name.trim(),
      brand: brand || null,
      category,
      price: numericPrice,
      discount_percent: numericDiscount,
      in_stock: numericStock,
      color: color || null,
      href: "#",
      image_src: imageSrc || "/images/zoodbuy_logo.png",
      description: description || "",
      specs: cleanSpecs,
      is_active: Boolean(isActive),
      ...(parsedSizeStock ? { size_stock: parsedSizeStock } : {}),
    };

    let { data, error } = await supabaseServer
      .from("products")
      .insert(payload)
      .select()
      .single();

    // Compatibility if size_stock column has not been migrated yet
    if (error && (error.code === "42703" || error.code === "PGRST204")) {
      delete payload.size_stock;
      const retry = await supabaseServer
        .from("products")
        .insert(payload)
        .select()
        .single();
      data = retry.data;
      error = retry.error;
    }

    if (error || !data) {
      return NextResponse.json(
        { error: "خطا در ایجاد محصول جدید" },
        { status: 500 },
      );
    }

    return NextResponse.json(
      { product: productMapper(data as DbProductRow, []) },
      { status: 201 },
    );
  } catch {
    return NextResponse.json(
      { error: "خطا در ایجاد محصول جدید" },
      { status: 500 },
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 403 });
    }

    const body = await req.json();
    const {
      id,
      name,
      brand,
      category,
      price,
      discountPercent,
      inStock,
      sizeStock,
      color,
      imageSrc,
      description,
      specs,
      isActive,
    } = body;

    if (!id || typeof id !== "string" || !UUID_REGEX.test(id)) {
      return NextResponse.json(
        { error: "شناسه محصول نامعتبر است" },
        { status: 400 },
      );
    }

    const { sizeStock: parsedSizeStock, error: sizeError } =
      sanitizeSizeStock(sizeStock);
    if (sizeError) {
      return NextResponse.json({ error: sizeError }, { status: 400 });
    }

    if (
      (price !== undefined &&
        (Number.isNaN(Number(price)) || Number(price) < 0)) ||
      (discountPercent !== undefined &&
        (Number.isNaN(Number(discountPercent)) ||
          Number(discountPercent) < 0 ||
          Number(discountPercent) > 100)) ||
      (inStock !== undefined &&
        (Number.isNaN(Number(inStock)) || Number(inStock) < 0))
    ) {
      return NextResponse.json(
        { error: "مقادیر قیمت، تخفیف یا موجودی نامعتبر است" },
        { status: 400 },
      );
    }

    if (imageSrc !== undefined && imageSrc !== "" && !isSafeImageSrc(imageSrc)) {
      return NextResponse.json(
        { error: "آدرس تصویر نامعتبر است" },
        { status: 400 },
      );
    }

    const effectiveStock = parsedSizeStock
      ? Object.values(parsedSizeStock).reduce((acc, q) => acc + q, 0)
      : inStock !== undefined
        ? Number(inStock)
        : undefined;

    const updates: Record<string, unknown> = {
      ...(name !== undefined && { name: String(name).trim() }),
      ...(brand !== undefined && { brand: brand || null }),
      ...(category !== undefined && { category }),
      ...(price !== undefined && { price: Number(price) }),
      ...(discountPercent !== undefined && {
        discount_percent: Number(discountPercent),
      }),
      ...(effectiveStock !== undefined && { in_stock: effectiveStock }),
      ...(sizeStock !== undefined && { size_stock: parsedSizeStock }),
      ...(color !== undefined && { color: color || null }),
      ...(imageSrc !== undefined && { image_src: imageSrc }),
      ...(description !== undefined && { description }),
      ...(specs !== undefined && { specs: sanitizeSpecs(specs) }),
      ...(isActive !== undefined && { is_active: Boolean(isActive) }),
      updated_at: new Date().toISOString(),
    };

    let { data, error } = await supabaseServer
      .from("products")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error && (error.code === "42703" || error.code === "PGRST204")) {
      delete updates.size_stock;
      const retry = await supabaseServer
        .from("products")
        .update(updates)
        .eq("id", id)
        .select()
        .single();
      data = retry.data;
      error = retry.error;
    }

    if (error || !data) {
      return NextResponse.json(
        { error: "خطا در ویرایش محصول" },
        { status: 500 },
      );
    }

    return NextResponse.json({ product: productMapper(data as DbProductRow) });
  } catch {
    return NextResponse.json(
      { error: "خطا در ویرایش محصول" },
      { status: 500 },
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 403 });
    }

    const { id } = await req.json();
    if (!id || typeof id !== "string" || !UUID_REGEX.test(id)) {
      return NextResponse.json(
        { error: "شناسه محصول نامعتبر است" },
        { status: 400 },
      );
    }

    const { error } = await supabaseServer
      .from("products")
      .delete()
      .eq("id", id);

    if (error) {
      return NextResponse.json(
        { error: "خطا در حذف محصول" },
        { status: 500 },
      );
    }

    return NextResponse.json({ success: true, id: String(id) });
  } catch {
    return NextResponse.json({ error: "خطا در حذف محصول" }, { status: 500 });
  }
}
