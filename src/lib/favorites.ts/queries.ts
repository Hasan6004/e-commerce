import { productType } from "@/types/poductType";
import { getCurrentUser } from "../auth/jwt";
import { DbProductRow, productMapper } from "../products/queries";
import { supabaseServer } from "../supabase/server";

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
  const favorites: productType[] = rows
    .filter((item) => item.product !== null)
    .map((item) => productMapper(item.product!));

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
