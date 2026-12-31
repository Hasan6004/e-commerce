import {
  addNewAddress,
  editAddress,
  removeAddress,
} from "@/lib/addresses/mutations";
import { fetchAddresses } from "@/lib/addresses/queries";
import { getCurrentUser } from "@/lib/auth/jwt";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

function normalizeDigits(val: unknown): string {
  return String(val ?? "")
    .trim()
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 1776))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632))
    .replace(/[\s-]/g, "");
}

const addressSchema = z.object({
  province: z.string().trim().min(2, "نام استان را وارد کنید").max(60),
  city: z.string().trim().min(2, "نام شهر را وارد کنید").max(60),
  postalCode: z
    .string()
    .transform((v) => normalizeDigits(v))
    .refine((v) => /^\d{10}$/.test(v), "کد پستی باید دقیقاً ۱۰ رقم باشد"),
  address: z.string().trim().min(5, "نشانی کامل را وارد کنید").max(500),
});

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "لطفا ابتدا وارد شوید" },
        { status: 401 },
      );
    }

    const { addresses, error } = await fetchAddresses();
    if (error) {
      return NextResponse.json({ error }, { status: 500 });
    }

    return NextResponse.json({ addresses });
  } catch {
    return NextResponse.json(
      { error: "خطا در دریافت آدرس‌ها" },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "لطفا ابتدا وارد شوید" },
        { status: 401 },
      );
    }

    const reqBody = await req.json();
    const parsed = addressSchema.safeParse(reqBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "لطفا تمام فیلدهای آدرس را تکمیل کنید" },
        { status: 400 },
      );
    }

    const { province, city, postalCode, address } = parsed.data;

    const { addedAddress, error } = await addNewAddress({
      province,
      city,
      postalCode,
      address,
    });

    if (error) {
      return NextResponse.json(
        { error: "خطا در افزودن آدرس جدید" },
        { status: 500 },
      );
    }

    return NextResponse.json({ addedAddress });
  } catch {
    return NextResponse.json(
      { error: "خطا در افزودن آدرس جدید" },
      { status: 500 },
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "لطفا ابتدا وارد شوید" },
        { status: 401 },
      );
    }

    const reqBody = await req.json();
    const { addressId } = reqBody;

    const UUID_REGEX =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!addressId || typeof addressId !== "string" || !UUID_REGEX.test(addressId)) {
      return NextResponse.json(
        { error: "شناسه آدرس نامعتبر است" },
        { status: 400 },
      );
    }

    const parsed = addressSchema.safeParse(reqBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "لطفا تمام فیلدهای آدرس را به‌درستی تکمیل کنید" },
        { status: 400 },
      );
    }

    const { province, city, postalCode, address } = parsed.data;

    const { updatedAddress, error } = await editAddress({
      addressId,
      province,
      city,
      postalCode,
      address,
    });

    if (error) {
      return NextResponse.json(
        { error: "خطا در بروزرسانی آدرس" },
        { status: 500 },
      );
    }

    return NextResponse.json({ updatedAddress });
  } catch {
    return NextResponse.json(
      { error: "خطا در بروزرسانی آدرس" },
      { status: 500 },
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "لطفا ابتدا وارد شوید" },
        { status: 401 },
      );
    }

    const reqBody = await req.json();
    const { addressId } = reqBody;

    const UUID_REGEX =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!addressId || typeof addressId !== "string" || !UUID_REGEX.test(addressId)) {
      return NextResponse.json(
        { error: "شناسه آدرس نامعتبر است" },
        { status: 400 },
      );
    }

    const { removedAddress, error } = await removeAddress(String(addressId));

    if (error) {
      return NextResponse.json({ error: "خطا در حذف آدرس" }, { status: 500 });
    }

    return NextResponse.json({ removedAddress });
  } catch {
    return NextResponse.json({ error: "خطا در حذف آدرس" }, { status: 500 });
  }
}
