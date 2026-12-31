import type { Metadata } from "next";
import { getProducts } from "@/lib/products/queries";
import ProductsUI from "../ProductsUI";

export const metadata: Metadata = {
  title: "تخفیف‌های ویژه و شگفت‌انگیز",
  description:
    "بهترین محصولات فروشگاه زودبای با تخفیف ویژه، قیمت مناسب و ارسال سریع.",
  alternates: {
    canonical: "/products/off",
  },
};

export const dynamic = "force-dynamic";

export default async function Products() {
  const response = await getProducts({ list: "discounted" });

  if (response.error) {
    return (
      <p className="text-center font-vazir text-[16px] mt-10">
        {response.error}
      </p>
    );
  }

  return (
    <ProductsUI
      products={response.products ?? []}
      pageTitle="پیشنهادهای شگفت‌انگیز و تخفیف‌دارها"
      pageSubtitle="بهترین محصولات زودبای با تخفیف ویژه و ارسال سریع"
    />
  );
}
