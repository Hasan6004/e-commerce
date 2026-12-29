import { getCurrentUser } from "@/lib/auth/jwt";
import { supabaseServer } from "@/lib/supabase/server";
import bcrypt from "bcrypt";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const updateProfileSchema = z.object({
  firstName: z.string().trim().min(1, "نام نمی‌تواند خالی باشد").optional(),
  lastName: z.string().trim().min(1, "نام خانوادگی نمی‌تواند خالی باشد").optional(),
  email: z.string().trim().toLowerCase().email("ایمیل نامعتبر است").optional(),
  phone: z.string().trim().max(20, "شماره تماس نامعتبر است").optional(),
  password: z.string().min(6, "طول رمز عبور حداقل ۶ کاراکتر است").optional(),
});

export async function PATCH(req: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json(
        { error: "لطفا ابتدا وارد شوید" },
        { status: 401 },
      );
    }

    const body = await req.json();
    const parsed = updateProfileSchema.safeParse({
      ...body,
      password:
        typeof body?.password === "string" && body.password.trim().length > 0
          ? body.password
          : undefined,
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "اطلاعات نامعتبر است" },
        { status: 400 },
      );
    }

    const { firstName, lastName, email, password, phone } = parsed.data;

    if (email && email !== currentUser.email.toLowerCase()) {
      const { data: existing } = await supabaseServer
        .from("users")
        .select("id")
        .ilike("email", email)
        .neq("id", currentUser.id)
        .maybeSingle();

      if (existing) {
        return NextResponse.json(
          { error: "این ایمیل قبلا ثبت شده است" },
          { status: 409 },
        );
      }
    }

    const updates: Record<string, string | null> = {};
    if (firstName !== undefined) updates.first_name = firstName;
    if (lastName !== undefined) updates.last_name = lastName;
    if (email !== undefined) updates.email = email;
    if (phone !== undefined) updates.phone = phone || null;
    if (password) {
      updates.password_hash = await bcrypt.hash(password, 10);
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { error: "فیلدی برای به‌روزرسانی ارسال نشده است" },
        { status: 400 },
      );
    }

    const { data, error } = await supabaseServer
      .from("users")
      .update(updates)
      .eq("id", currentUser.id)
      .select("id, first_name, last_name, email, role, phone")
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: "خطا در به‌روزرسانی اطلاعات کاربر" },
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
      { error: "خطا در به‌روزرسانی اطلاعات کاربر" },
      { status: 500 },
    );
  }
}
