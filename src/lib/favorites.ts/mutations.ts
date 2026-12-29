import { getCurrentUser } from "../auth/jwt";
import { supabaseServer } from "../supabase/server";

export async function addToFavorites(productId: string) {
  const user = await getCurrentUser();
  if (!user) {
    return { favorite: null, error: "لطفا ابتدا وارد شوید" };
  }

  const { data: existing } = await supabaseServer
    .from("favorites")
    .select("*")
    .eq("user_id", user.id)
    .eq("product_id", productId)
    .maybeSingle();

  if (existing) {
    return { favorite: existing, error: null };
  }

  const { data, error } = await supabaseServer
    .from("favorites")
    .insert({
      user_id: user.id,
      product_id: productId,
    })
    .select()
    .single();

  if (error || !data) {
    return { favorite: null, error: "خطا در افزودن به علاقه‌مندی‌ها" };
  }

  return { favorite: data, error: null };
}

export async function removeFromFavorites(productId: string) {
  const user = await getCurrentUser();
  if (!user) {
    return { favorite: null, error: "لطفا ابتدا وارد شوید" };
  }

  const { data, error } = await supabaseServer
    .from("favorites")
    .delete()
    .eq("user_id", user.id)
    .eq("product_id", productId)
    .select()
    .maybeSingle();

  if (error) {
    return { favorite: null, error: "خطا در حذف از علاقه‌مندی‌ها" };
  }

  return { favorite: data, error: null };
}
