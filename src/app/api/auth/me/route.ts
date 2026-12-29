import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { supabaseServer } from "@/lib/supabase/server";

interface DecodedToken {
  id: string;
  role: string;
}

export async function GET() {
  try {
    const token = (await cookies()).get("token")?.value;
    if (!token || !process.env.TOKEN_SECRET) {
      return NextResponse.json({ user: null });
    }

    const decodedToken = jwt.verify(
      token,
      process.env.TOKEN_SECRET,
    ) as DecodedToken;

    const { data: user, error } = await supabaseServer
      .from("users")
      .select("id, first_name, last_name, email, role, phone")
      .eq("id", decodedToken.id)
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
