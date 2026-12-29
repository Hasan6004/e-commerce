import { productType } from "@/types/poductType";
import staticProducts from "@/lib/constants/products";
import { extractSpecsAndReviews } from "@/lib/reviews/helpers";
import { isFavorite } from "../favorites.ts/queries";
import { supabaseServer } from "../supabase/server";

type ProductFilters = {
  list?: "all" | "discounted";
  limit?: number;
  category?: string;
  includeInactive?: boolean;
};

export interface DbProductRow {
  id: string | number;
  slug: string;
  brand: string | null;
  name: string;
  price: number;
  discount_percent: number;
  in_stock: number;
  color?: string;
  category: string;
  href: string;
  image_src: string;
  description: string;
  specs?: Record<string, string>;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

function isConnectionError(error: { message?: string; code?: string } | null) {
  if (!error) return false;
  const msg = (error.message ?? "").toLowerCase();
  return (
    !error.code ||
    msg.includes("fetch failed") ||
    msg.includes("enotfound") ||
    msg.includes("econnrefused") ||
    msg.includes("etimedout")
  );
}

function filterStaticProducts(options: ProductFilters): productType[] {
  const { list, category, limit = 0, includeInactive = false } = options;
  let result = [...staticProducts];

  if (!includeInactive) {
    result = result.filter((p) => p.isActive);
  }

  if (list === "discounted") {
    result = result.filter((p) => p.discountPercent > 0);
  }

  if (category) {
    result = result.filter((p) => {
      if (p.category === category) return true;
      if (category === "کفش") {
        return p.category === "لباس" && p.name.includes("کفش");
      }
      if (category === "پوشاک") {
        return p.category === "لباس" && !p.name.includes("کفش");
      }
      return false;
    });
  }

  if (list === "discounted" && limit > 0) {
    result = result.slice(0, limit);
  }

  return result.map((p) => {
    const summary = extractSpecsAndReviews(
      p.specs as Record<string, unknown> | undefined,
      String(p.id),
    );
    return {
      ...p,
      specs: summary.cleanSpecs,
      rating: summary.rating,
      reviewCount: summary.reviewCount,
      reviews: summary.reviews,
    };
  });
}

export async function getProducts(options: ProductFilters = {}) {
  const { list, category, limit = 0, includeInactive = false } = options;

  try {
    let query = supabaseServer.from("products").select("*");

    if (!includeInactive) {
      query = query.eq("is_active", true);
    }

    if (list === "discounted") {
      query = query.gt("discount_percent", 0);
    }

    if (list === "discounted" && limit > 0) {
      query = query.limit(limit);
    }

    if (category) {
      if (category === "کفش" || category === "پوشاک") {
        query = query.in("category", [category, "لباس"]);
      } else {
        query = query.eq("category", category);
      }
    }

    const { data, error } = await query;

    if (error) {
      if (isConnectionError(error)) {
        console.warn(
          "[Supabase Fallback] Using local catalog because DB is unreachable:",
          error.message,
        );
        return {
          products: filterStaticProducts(options),
          error: null,
          fromFallback: true,
        };
      }
      return { products: null, error: "خطا در دریافت محصولات" };
    }

    let mappedData = ((data as DbProductRow[]) ?? []).map((product) =>
      productMapper(product),
    );

    if (category === "کفش") {
      mappedData = mappedData.filter(
        (p) =>
          p.category === "کفش" ||
          (p.category === "لباس" && p.name.includes("کفش")),
      );
    } else if (category === "پوشاک") {
      mappedData = mappedData.filter(
        (p) =>
          p.category === "پوشاک" ||
          (p.category === "لباس" && !p.name.includes("کفش")),
      );
    }

    return { products: mappedData, error: null };
  } catch (err) {
    console.warn(
      "[Supabase Fallback] Exception connecting to DB, using local catalog:",
      err instanceof Error ? err.message : err,
    );
    return {
      products: filterStaticProducts(options),
      error: null,
      fromFallback: true,
    };
  }
}

export async function getProduct(slug: string) {
  try {
    const { data, error } = await supabaseServer
      .from("products")
      .select("*")
      .eq("slug", slug)
      .single();

    if (error || !data) {
      if (isConnectionError(error)) {
        console.warn(
          "[Supabase Fallback] Using local product because DB is unreachable:",
          error?.message,
        );
        const fallbackProduct = staticProducts.find((p) => p.slug === slug);
        if (!fallbackProduct) {
          return { product: null, isFavorite: false, error: "محصول یافت نشد" };
        }
        return {
          product: fallbackProduct,
          isFavorite: false,
          error: null,
        };
      }
      return { product: null, isFavorite: false, error: "خطا در دریافت محصول" };
    }

    const isFavoriteResult = await isFavorite(String(data.id));

    return {
      product: productMapper(data as DbProductRow),
      isFavorite: isFavoriteResult,
      error: null,
    };
  } catch {
    const fallbackProduct = staticProducts.find((p) => p.slug === slug);
    if (!fallbackProduct) {
      return { product: null, isFavorite: false, error: "خطا در دریافت محصول" };
    }
    return {
      product: fallbackProduct,
      isFavorite: false,
      error: null,
    };
  }
}

export function productMapper(product: DbProductRow): productType {
  const summary = extractSpecsAndReviews(
    product.specs as Record<string, unknown> | undefined,
    String(product.id),
  );
  return {
    id: String(product.id),
    slug: product.slug,
    brand: product.brand,
    name: product.name,
    price: Number(product.price),
    discountPercent: product.discount_percent,
    inStock: product.in_stock,
    color: product.color,
    category: product.category,
    href: product.href,
    imageSrc: product.image_src,
    description: product.description,
    specs: summary.cleanSpecs,
    rating: summary.rating,
    reviewCount: summary.reviewCount,
    reviews: summary.reviews,
    isActive: product.is_active,
    createdAt: product.created_at,
    updatedAt: product.updated_at,
  };
}
