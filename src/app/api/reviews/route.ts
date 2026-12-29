import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/jwt";
import { supabaseServer } from "@/lib/supabase/server";
import { extractSpecsAndReviews } from "@/lib/reviews/helpers";
import { ProductReview } from "@/types/poductType";
import { z } from "zod";

const reviewSchema = z.object({
  productId: z.string().trim().uuid("شناسه محصول نامعتبر است"),
  rating: z.number().int().min(1, "امتیاز باید بین ۱ تا ۵ باشد").max(5),
  comment: z
    .string()
    .trim()
    .min(3, "متن نظر باید حداقل ۳ کاراکتر باشد")
    .max(600, "متن نظر نباید بیشتر از ۶۰۰ کاراکتر باشد"),
});

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "برای ثبت نظر لطفا ابتدا وارد حساب کاربری شوید" },
        { status: 401 },
      );
    }

    const body = await req.json();
    const parsed = reviewSchema.safeParse({
      ...body,
      rating: Number(body?.rating),
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "اطلاعات نظر نامعتبر است" },
        { status: 400 },
      );
    }

    const { productId, rating, comment } = parsed.data;

    const { data: product, error: fetchError } = await supabaseServer
      .from("products")
      .select("id, specs")
      .eq("id", productId)
      .maybeSingle();

    if (fetchError || !product) {
      return NextResponse.json(
        { error: "محصول موردنظر یافت نشد" },
        { status: 404 },
      );
    }

    const rawSpecs =
      (product.specs as Record<string, unknown> | null | undefined) ?? {};
    const existingStored = Array.isArray(rawSpecs.__reviews)
      ? (rawSpecs.__reviews as ProductReview[])
      : [];

    const newReview: ProductReview = {
      id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
      userId: String(user.id),
      userName: `${user.first_name ?? ""} ${user.last_name ?? ""}`.trim() || "کاربر زودبای",
      rating,
      comment,
      createdAt: new Intl.DateTimeFormat("fa-IR").format(new Date()),
    };

    const updatedReviews = [newReview, ...existingStored];
    const nextSpecs = {
      ...rawSpecs,
      __reviews: updatedReviews,
    };

    const { error: updateError } = await supabaseServer
      .from("products")
      .update({ specs: nextSpecs })
      .eq("id", product.id);

    if (updateError) {
      return NextResponse.json(
        { error: "خطا در ثبت دیدگاه" },
        { status: 500 },
      );
    }

    const summary = extractSpecsAndReviews(nextSpecs, String(product.id));

    return NextResponse.json(
      {
        review: newReview,
        reviews: summary.reviews,
        rating: summary.rating,
        reviewCount: summary.reviewCount,
      },
      { status: 201 },
    );
  } catch {
    return NextResponse.json(
      { error: "خطا در ثبت دیدگاه" },
      { status: 500 },
    );
  }
}
