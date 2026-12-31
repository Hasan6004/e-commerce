import { ProductReview, productType } from "@/types/poductType";
import { extractSpecsAndReviews, summarizeReviews } from "@/lib/reviews/helpers";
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
  size_stock?: Record<string, unknown> | null;
  color?: string;
  category: string;
  href: string;
  image_src: string;
  description: string;
  specs?: Record<string, unknown>;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

interface DbReviewRow {
  id: string;
  product_id: string;
  user_id: string;
  user_name: string;
  rating: number;
  comment: string;
  created_at: string;
}

function parseSizeStock(
  raw: Record<string, unknown> | null | undefined,
): Record<string, number> | undefined {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const result: Record<string, number> = {};
  for (const [size, count] of Object.entries(raw)) {
    const qty = Number(count);
    if (size.trim() && Number.isFinite(qty) && qty >= 0) {
      result[size.trim()] = Math.trunc(qty);
    }
  }
  return Object.keys(result).length > 0 ? result : undefined;
}

function mapReviewRows(rows: DbReviewRow[]): ProductReview[] {
  return rows.map((r) => ({
    id: String(r.id),
    userId: String(r.user_id),
    userName: r.user_name,
    rating: Number(r.rating),
    comment: r.comment,
    createdAt: new Intl.DateTimeFormat("fa-IR-u-ca-persian").format(
      new Date(r.created_at),
    ),
  }));
}

async function fetchReviewsByProductIds(
  productIds: string[],
): Promise<Map<string, ProductReview[]> | null> {
  if (productIds.length === 0) return new Map();

  const { data, error } = await supabaseServer
    .from("reviews")
    .select("id, product_id, user_id, user_name, rating, comment, created_at")
    .in("product_id", productIds)
    .order("created_at", { ascending: false });

  if (error) {
    // Table not created yet -> signal caller to use specs.__reviews only if any exist
    if (error.code === "PGRST205" || error.code === "42P01") {
      return null;
    }
    return new Map();
  }

  const byProduct = new Map<string, ProductReview[]>();
  const rows = (data as DbReviewRow[]) ?? [];
  const grouped = new Map<string, DbReviewRow[]>();
  for (const row of rows) {
    const pid = String(row.product_id);
    const list = grouped.get(pid) ?? [];
    list.push(row);
    grouped.set(pid, list);
  }
  for (const [pid, list] of grouped.entries()) {
    byProduct.set(pid, mapReviewRows(list));
  }
  return byProduct;
}

const PRODUCT_COLUMNS =
  "id, slug, brand, name, price, discount_percent, in_stock, size_stock, color, category, href, image_src, description, specs, is_active, created_at, updated_at";

export async function getProducts(options: ProductFilters = {}) {
  const { list, category, limit = 0, includeInactive = false } = options;

  try {
    let query = supabaseServer.from("products").select(PRODUCT_COLUMNS);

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
      return {
        products: null,
        error: "خطا در برقراری ارتباط با پایگاه داده",
        statusCode: 503,
      };
    }

    const rows = (data as DbProductRow[]) ?? [];
    const reviewsByProduct = await fetchReviewsByProductIds(
      rows.map((r) => String(r.id)),
    );

    let mappedData = rows.map((product) =>
      productMapper(
        product,
        reviewsByProduct ? (reviewsByProduct.get(String(product.id)) ?? []) : undefined,
      ),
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

    return { products: mappedData, error: null, statusCode: 200 };
  } catch {
    return {
      products: null,
      error: "خطا در برقراری ارتباط با پایگاه داده",
      statusCode: 503,
    };
  }
}

export async function getProduct(slug: string) {
  try {
    const { data, error } = await supabaseServer
      .from("products")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();

    if (error) {
      return {
        product: null,
        isFavorite: false,
        error: "خطا در برقراری ارتباط با پایگاه داده",
        statusCode: 503,
      };
    }

    if (!data) {
      return {
        product: null,
        isFavorite: false,
        error: "محصول موردنظر یافت نشد",
        statusCode: 404,
      };
    }

    const productId = String(data.id);
    const [isFavoriteResult, reviewsByProduct] = await Promise.all([
      isFavorite(productId),
      fetchReviewsByProductIds([productId]),
    ]);

    return {
      product: productMapper(
        data as DbProductRow,
        reviewsByProduct ? (reviewsByProduct.get(productId) ?? []) : undefined,
      ),
      isFavorite: isFavoriteResult,
      error: null,
      statusCode: 200,
    };
  } catch {
    return {
      product: null,
      isFavorite: false,
      error: "خطا در برقراری ارتباط با پایگاه داده",
      statusCode: 503,
    };
  }
}

export function productMapper(
  product: DbProductRow,
  tableReviews?: ProductReview[],
): productType {
  const extracted = extractSpecsAndReviews(product.specs);
  const finalReviews =
    tableReviews !== undefined
      ? summarizeReviews(tableReviews)
      : {
          reviews: extracted.reviews,
          rating: extracted.rating,
          reviewCount: extracted.reviewCount,
        };

  const sizeStock = parseSizeStock(product.size_stock);
  const computedStock = sizeStock
    ? Object.values(sizeStock).reduce((acc, n) => acc + n, 0)
    : product.in_stock;

  const normalizedCategory =
    product.category === "لباس"
      ? product.name.includes("کفش")
        ? "کفش"
        : "پوشاک"
      : product.category;

  return {
    id: String(product.id),
    slug: product.slug,
    brand: product.brand,
    name: product.name,
    price: Number(product.price),
    discountPercent: product.discount_percent,
    inStock: computedStock,
    ...(sizeStock ? { sizeStock } : {}),
    color: product.color,
    category: normalizedCategory,
    href: product.href,
    imageSrc: product.image_src,
    description: product.description,
    specs: extracted.cleanSpecs,
    rating: finalReviews.rating,
    reviewCount: finalReviews.reviewCount,
    reviews: finalReviews.reviews,
    isActive: product.is_active,
    createdAt: product.created_at,
    updatedAt: product.updated_at,
  };
}
