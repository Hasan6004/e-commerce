import { NextRequest, NextResponse } from "next/server";
import { fetchFavorites } from "@/lib/favorites.ts/queries";
import {
  addToFavorites,
  removeFromFavorites,
} from "@/lib/favorites.ts/mutations";
import { getCurrentUser } from "@/lib/auth/jwt";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "لطفا ابتدا وارد شوید" },
        { status: 401 },
      );
    }

    const { favorites, error } = await fetchFavorites();

    if (error) {
      return NextResponse.json(
        { error: "خطا در دریافت محصولات" },
        { status: 500 },
      );
    }

    return NextResponse.json({ favorites, error: null });
  } catch {
    return NextResponse.json(
      { error: "خطا در دریافت محصولات" },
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
    const { productId } = reqBody;

    if (!productId || typeof productId !== "string" || !UUID_REGEX.test(productId)) {
      return NextResponse.json(
        { error: "شناسه محصول نامعتبر است" },
        { status: 400 },
      );
    }

    const { favorite, error } = await addToFavorites(String(productId));

    if (error) {
      return NextResponse.json(
        { error: "خطا در افزودن به علاقه‌مندی‌ها" },
        { status: 500 },
      );
    }

    return NextResponse.json({ favorite });
  } catch {
    return NextResponse.json(
      { error: "خطا در افزودن به علاقه‌مندی‌ها" },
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
    const { productId } = reqBody;

    if (!productId || typeof productId !== "string" || !UUID_REGEX.test(productId)) {
      return NextResponse.json(
        { error: "شناسه محصول نامعتبر است" },
        { status: 400 },
      );
    }

    const { favorite, error } = await removeFromFavorites(String(productId));

    if (error) {
      return NextResponse.json(
        { error: "خطا در حذف از علاقه‌مندی‌ها" },
        { status: 500 },
      );
    }

    return NextResponse.json({ favorite, productId: String(productId) });
  } catch {
    return NextResponse.json(
      { error: "خطا در حذف از علاقه‌مندی‌ها" },
      { status: 500 },
    );
  }
}
