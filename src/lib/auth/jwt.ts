import { jwtVerify } from "jose";
import { cookies } from "next/headers";
import { supabaseServer } from "../supabase/server";

export async function getCurrentUser() {
  const token = (await cookies()).get("token")?.value;

  if (!token || !process.env.TOKEN_SECRET) {
    return null;
  }

  try {
    const secret = new TextEncoder().encode(process.env.TOKEN_SECRET);
    const { payload } = await jwtVerify(token, secret);

    const { data, error } = await supabaseServer
      .from("users")
      .select("id, first_name, last_name, email, role, phone")
      .eq("id", payload.id)
      .single();

    if (error || !data) {
      return null;
    }

    return data;
  } catch {
    return null;
  }
}
