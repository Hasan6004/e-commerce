import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { jwtVerify } from "jose";
import { supabaseServer } from "@/lib/supabase/server";

export async function GET() {
  try {
    const token = (await cookies()).get("token")?.value;
    if (!token || !process.env.TOKEN_SECRET) {
      return NextResponse.json({ user: null });
    }

    const secret = new TextEncoder().encode(process.env.TOKEN_SECRET);
    const { payload } = await jwtVerify(token, secret);
    const userId = typeof payload.id === "string" ? payload.id : "";
    if (!userId) {
      return NextResponse.json({ user: null });
    }

    const { data: user, error } = await supabaseServer
      .from("users")
      .select("id, first_name, last_name, email, role, phone")
      .eq("id", userId)
      .single();

    if (error || !user) {
      return NextResponse.json({ user: null });
    }

    return NextResponse.json({
      user: {
        id: String(user.id),
        firstName: user.first_name,
        lastName: user.last_name,
        email: user.email,
        role: user.role,
        phone: user.phone ?? "",
      },
    });
  } catch {
    return NextResponse.json({ user: null });
  }
}
