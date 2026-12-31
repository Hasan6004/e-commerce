import { ProductReview } from "@/types/poductType";

export function summarizeReviews(reviews: ProductReview[]) {
  const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
  const rating =
    reviews.length > 0 ? Math.round((sum / reviews.length) * 10) / 10 : 0;

  return {
    reviews,
    rating,
    reviewCount: reviews.length,
  };
}

export function extractSpecsAndReviews(
  rawSpecs: Record<string, unknown> | null | undefined,
): {
  cleanSpecs: Record<string, string> | undefined;
  reviews: ProductReview[];
  rating: number;
  reviewCount: number;
} {
  const cleanSpecs: Record<string, string> = {};
  let storedReviews: ProductReview[] = [];

  if (rawSpecs && typeof rawSpecs === "object") {
    for (const [key, val] of Object.entries(rawSpecs)) {
      if (key === "__reviews" && Array.isArray(val)) {
        storedReviews = val.filter(
          (item): item is ProductReview =>
            typeof item === "object" &&
            item !== null &&
            !String((item as ProductReview).id ?? "").startsWith("init-") &&
            typeof (item as ProductReview).rating === "number" &&
            typeof (item as ProductReview).comment === "string",
        );
      } else if (typeof val === "string") {
        cleanSpecs[key] = val;
      }
    }
  }

  const summary = summarizeReviews(storedReviews);
  return {
    cleanSpecs: Object.keys(cleanSpecs).length > 0 ? cleanSpecs : undefined,
    ...summary,
  };
}
