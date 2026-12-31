import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/jwt";
import { checkRateLimit, getClientIp } from "@/lib/security/rateLimit";
import { supabaseServer } from "@/lib/supabase/server";
import { extractSpecsAndReviews, summarizeReviews } from "@/lib/reviews/helpers";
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

interface DbReviewRow {
  id: string;
  user_id: string;
  user_name: string;
  rating: number;
  comment: string;
  created_at: string;
}

function mapDbReview(row: DbReviewRow): ProductReview {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    userName: row.user_name,
    rating: Number(row.rating),
    comment: row.comment,
    createdAt: new Intl.DateTimeFormat("fa-IR-u-ca-persian").format(
      new Date(row.created_at),
    ),
  };
}

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rate = checkRateLimit(`review:${ip}`, 15, 10 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "تعداد درخواست‌های ثبت دیدگاه بیش از حد مجاز است" },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
      );
    }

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
    const userName =
      `${user.first_name ?? ""} ${user.last_name ?? ""}`.trim() ||
      "کاربر زودبای";

    const { data: product, error: productErr } = await supabaseServer
      .from("products")
      .select("id, specs")
      .eq("id", productId)
      .maybeSingle();

    if (productErr || !product) {
      return NextResponse.json(
        { error: "محصول موردنظر یافت نشد" },
        { status: 404 },
      );
    }

    // Try dedicated `reviews` table first
    const { data: insertedRow, error: insertErr } = await supabaseServer
      .from("reviews")
      .insert({
        product_id: productId,
        user_id: user.id,
        user_name: userName,
        rating,
        comment,
      })
      .select("id, user_id, user_name, rating, comment, created_at")
      .single();

    if (!insertErr && insertedRow) {
      const { data: allRows } = await supabaseServer
        .from("reviews")
        .select("id, user_id, user_name, rating, comment, created_at")
        .eq("product_id", productId)
        .order("created_at", { ascending: false });

      const reviews = ((allRows as DbReviewRow[]) ?? [insertedRow]).map(
        mapDbReview,
      );
      const summary = summarizeReviews(reviews);

      return NextResponse.json(
        {
          review: mapDbReview(insertedRow as DbReviewRow),
          reviews: summary.reviews,
          rating: summary.rating,
          reviewCount: summary.reviewCount,
        },
        { status: 201 },
      );
    }

    if (insertErr?.code === "23505") {
      return NextResponse.json(
        { error: "شما قبلاً برای این محصول دیدگاه ثبت کرده‌اید" },
        { status: 409 },
      );
    }

    // Graceful fallback ONLY if `reviews` table has not been migrated yet
    if (insertErr?.code !== "PGRST205" && insertErr?.code !== "42P01") {
      return NextResponse.json(
        { error: "خطا در ثبت دیدگاه" },
        { status: 500 },
      );
    }

    const rawSpecs =
      (product.specs as Record<string, unknown> | null | undefined) ?? {};
    const existingStored = extractSpecsAndReviews(rawSpecs).reviews;

    if (existingStored.some((r) => r.userId === String(user.id))) {
      return NextResponse.json(
        { error: "شما قبلاً برای این محصول دیدگاه ثبت کرده‌اید" },
        { status: 409 },
      );
    }

    const newReview: ProductReview = {
      id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
      userId: String(user.id),
      userName,
      rating,
      comment,
      createdAt: new Intl.DateTimeFormat("fa-IR-u-ca-persian").format(new Date()),
    };

    const nextSpecs = {
      ...rawSpecs,
      __reviews: [newReview, ...existingStored],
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

    const summary = extractSpecsAndReviews(nextSpecs);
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
