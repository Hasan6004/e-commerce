import {
  addNewAddress,
  editAddress,
  removeAddress,
} from "@/lib/addresses/mutations";
import { fetchAddresses } from "@/lib/addresses/queries";
import { getCurrentUser } from "@/lib/auth/jwt";
import { NextRequest, NextResponse } from "next/server";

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
    const { province, city, postalCode, address } = reqBody;

    if (!province || !city || !postalCode || !address) {
      return NextResponse.json(
        { error: "لطفا تمام فیلدهای آدرس را تکمیل کنید" },
        { status: 400 },
      );
    }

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
    const { addressId, province, city, postalCode, address } = reqBody;

    const UUID_REGEX =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (
      !addressId ||
      typeof addressId !== "string" ||
      !UUID_REGEX.test(addressId) ||
      !province ||
      !city ||
      !postalCode ||
      !address
    ) {
      return NextResponse.json(
        { error: "لطفا تمام فیلدهای آدرس را به‌درستی تکمیل کنید" },
        { status: 400 },
      );
    }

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
