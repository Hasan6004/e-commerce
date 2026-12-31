import type { Metadata } from "next";
import { getProduct } from "@/lib/products/queries";
import Link from "next/link";
import ProductDetailsPage from "./ProductDetails";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const response = await getProduct(slug);

  if (!response.product) {
    return {
      title: "محصول یافت نشد",
      description: "کالای موردنظر در فروشگاه زودبای یافت نشد.",
      robots: { index: false, follow: false },
    };
  }

  const product = response.product;
  const description =
    product.description?.slice(0, 155) ||
    `خرید اینترنتی ${product.name} با ضمانت اصالت و ارسال سریع از فروشگاه زودبای`;
  const canonicalPath = `/products/${encodeURIComponent(product.slug)}`;

  return {
    title: product.name,
    description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title: `${product.name} | زودبای`,
      description,
      url: canonicalPath,
      images: product.imageSrc ? [{ url: product.imageSrc, alt: product.name }] : [],
    },
  };
}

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

  const product = response.product;
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://zoodbuy.vercel.app";
  const finalPrice = Math.round(
    Math.max(
      0,
      Number(product.price) -
        (Number(product.price) * Number(product.discountPercent || 0)) / 100,
    ),
  );

  const productJsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: product.imageSrc.startsWith("http")
      ? product.imageSrc
      : `${siteUrl}${product.imageSrc}`,
    description: product.description,
    sku: product.id,
    ...(product.brand
      ? { brand: { "@type": "Brand", name: product.brand } }
      : {}),
    offers: {
      "@type": "Offer",
      url: `${siteUrl}/products/${encodeURIComponent(product.slug)}`,
      priceCurrency: "IRR",
      price: finalPrice * 10,
      availability:
        product.inStock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
    },
    ...((product.reviewCount ?? 0) > 0 && product.rating
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: product.rating,
            reviewCount: product.reviewCount,
          },
        }
      : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <ProductDetailsPage
        product={product}
        isFavorite={response.isFavorite}
      />
    </>
  );
}
