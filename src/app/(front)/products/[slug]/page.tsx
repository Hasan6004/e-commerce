import { getProduct } from "@/lib/products/queries";
import Link from "next/link";
import ProductDetailsPage from "./ProductDetails";

type Props = {
  params: Promise<{ slug: string }>;
};

export default async function Page({ params }: Props) {
  const { slug } = await params;

  const response = await getProduct(slug);

  if (!response.product) {
    return (
      <div
        className="mx-auto max-w-xl px-5 py-20 text-center font-vazir"
        dir="rtl"
      >
        <div className="rounded-3xl border border-gray-200 bg-gray-50/70 p-10 space-y-4">
          <p className="text-[18px] font-bold text-gray-900">
            {response.error || "محصول موردنظر یافت نشد"}
          </p>
          <Link
            href="/products"
            className="inline-flex rounded-xl bg-black px-5 py-2.5 text-[14px] font-bold text-white hover:bg-neutral-800 transition"
          >
            بازگشت به لیست محصولات
          </Link>
        </div>
      </div>
    );
  }

  return (
    <ProductDetailsPage
      product={response.product}
      isFavorite={response.isFavorite}
    />
  );
}
