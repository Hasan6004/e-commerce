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
    trimmed.startsWith("/") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://")
  );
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
        { error: "خطا در دریافت محصولات" },
        { status: 500 },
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
    const numericStock = Number(inStock) || 0;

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

    const baseSlug = name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9\u0600-\u06FF]+/g, "-")
      .replace(/^-|-$/g, "");
    const slug = `${baseSlug || "product"}-${Date.now().toString(36)}`;

    const { data, error } = await supabaseServer
      .from("products")
      .insert({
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
        specs: specs ?? null,
        is_active: Boolean(isActive),
      })
      .select()
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: "خطا در ایجاد محصول جدید" },
        { status: 500 },
      );
    }

    return NextResponse.json(
      { product: productMapper(data as DbProductRow) },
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
      color,
      imageSrc,
      description,
      isActive,
    } = body;

    if (!id || typeof id !== "string" || !UUID_REGEX.test(id)) {
      return NextResponse.json(
        { error: "شناسه محصول نامعتبر است" },
        { status: 400 },
      );
    }

    if (
      (price !== undefined && (Number.isNaN(Number(price)) || Number(price) < 0)) ||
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

    const { data, error } = await supabaseServer
      .from("products")
      .update({
        ...(name !== undefined && { name }),
        ...(brand !== undefined && { brand: brand || null }),
        ...(category !== undefined && { category }),
        ...(price !== undefined && { price: Number(price) }),
        ...(discountPercent !== undefined && {
          discount_percent: Number(discountPercent),
        }),
        ...(inStock !== undefined && { in_stock: Number(inStock) }),
        ...(color !== undefined && { color: color || null }),
        ...(imageSrc !== undefined && { image_src: imageSrc }),
        ...(description !== undefined && { description }),
        ...(isActive !== undefined && { is_active: Boolean(isActive) }),
      })
      .eq("id", id)
      .select()
      .single();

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
