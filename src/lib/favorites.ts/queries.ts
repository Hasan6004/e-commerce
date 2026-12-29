import { productType } from "@/types/poductType";
import { getCurrentUser } from "../auth/jwt";
import { supabaseServer } from "../supabase/server";

interface DbProductRow {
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

interface FavoriteJoinRow {
  product: DbProductRow | null;
}

export async function fetchFavorites() {
  const user = await getCurrentUser();
  if (!user) {
    return { favorites: null, error: "لطفا ابتدا وارد شوید" };
  }

  const { data, error } = await supabaseServer
    .from("favorites")
    .select(
      `
      product:products (*)
    `,
    )
    .eq("user_id", user.id);

  if (error) {
    return { favorites: null, error: "خطا در دریافت محصولات موردعلاقه" };
  }

  const rows = (data as unknown as FavoriteJoinRow[]) ?? [];
  const favorites = rows
    .filter((item) => item.product !== null)
    .map((item) => favoritesMapper(item.product!));

  return { favorites, error: null };
}

export async function isFavorite(productId: string) {
  const user = await getCurrentUser();

  if (!user) {
    return false;
  }

  const { data, error } = await supabaseServer
    .from("favorites")
    .select("id")
    .eq("user_id", user.id)
    .eq("product_id", productId);

  if (error) {
    return false;
  }

  return !!data?.length;
}

function favoritesMapper(product: DbProductRow): productType {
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
    specs: product.specs,
    isActive: product.is_active,
    createdAt: product.created_at,
    updatedAt: product.updated_at,
  };
}
