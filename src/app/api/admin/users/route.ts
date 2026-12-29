import { getCurrentUser } from "@/lib/auth/jwt";
import { supabaseServer } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function GET() {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== "admin") {
      return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 403 });
    }

    const { data, error } = await supabaseServer
      .from("users")
      .select("id, first_name, last_name, email, role, phone")
      .order("id", { ascending: true });

    if (error) {
      return NextResponse.json(
        { error: "خطا در دریافت کاربران" },
        { status: 500 },
      );
    }

    const users = (data ?? []).map((u) => ({
      id: String(u.id),
      firstName: u.first_name,
      lastName: u.last_name,
      email: u.email,
      role: u.role,
      phone: u.phone ?? "",
    }));

    return NextResponse.json({ users });
  } catch {
    return NextResponse.json(
      { error: "خطا در دریافت کاربران" },
      { status: 500 },
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== "admin") {
      return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 403 });
    }

    const UUID_REGEX =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    const { userId, role } = await req.json();
    if (
      !userId ||
      typeof userId !== "string" ||
      !UUID_REGEX.test(userId) ||
      (role !== "admin" && role !== "customer")
    ) {
      return NextResponse.json(
        { error: "اطلاعات نامعتبر است" },
        { status: 400 },
      );
    }

    if (String(userId) === String(currentUser.id)) {
      return NextResponse.json(
        { error: "امکان تغییر نقش حساب فعلی وجود ندارد" },
        { status: 400 },
      );
    }

    const { data, error } = await supabaseServer
      .from("users")
      .update({ role })
      .eq("id", userId)
      .select("id, first_name, last_name, email, role, phone")
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: "خطا در تغییر نقش کاربر" },
        { status: 500 },
      );
    }

    return NextResponse.json({
      user: {
        id: String(data.id),
        firstName: data.first_name,
        lastName: data.last_name,
        email: data.email,
        role: data.role,
        phone: data.phone ?? "",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "خطا در تغییر نقش کاربر" },
      { status: 500 },
    );
  }
}
