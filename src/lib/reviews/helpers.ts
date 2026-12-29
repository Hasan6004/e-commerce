import { ProductReview } from "@/types/poductType";

export function extractSpecsAndReviews(
  rawSpecs: Record<string, unknown> | null | undefined,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _productKey?: string,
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
            typeof (item as ProductReview).rating === "number" &&
            typeof (item as ProductReview).comment === "string",
        );
      } else if (typeof val === "string") {
        cleanSpecs[key] = val;
      }
    }
  }

  const sum = storedReviews.reduce((acc, r) => acc + r.rating, 0);
  const rating =
    storedReviews.length > 0
      ? Math.round((sum / storedReviews.length) * 10) / 10
      : 0;

  return {
    cleanSpecs: Object.keys(cleanSpecs).length > 0 ? cleanSpecs : undefined,
    reviews: storedReviews,
    rating,
    reviewCount: storedReviews.length,
  };
}
