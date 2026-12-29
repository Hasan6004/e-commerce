import { supabaseServer } from "../supabase/server";

export async function userLogin(email: string) {
  const normalizedEmail = email.trim().toLowerCase();
  const { data, error } = await supabaseServer
    .from("users")
    .select("id, password_hash, role, first_name, last_name, phone, email")
    .ilike("email", normalizedEmail)
    .maybeSingle();

  return { data, error };
}
