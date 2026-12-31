import type { Metadata } from "next";
import ProductsUI from "./ProductsUI";
import { getProducts } from "@/lib/products/queries";

export const metadata: Metadata = {
  title: "همه محصولات",
  description:
    "مشاهده، فیلتر و مقایسه تمام کالاهای موجود در فروشگاه اینترنتی زودبای با قیمت شفاف و ارسال سریع.",
  alternates: {
    canonical: "/products",
  },
};

type Props = {
  searchParams: Promise<{ search?: string }>;
};

export default async function Products({ searchParams }: Props) {
  const { search } = await searchParams;
  const response = await getProducts();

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
      initialSearch={search ?? ""}
      pageTitle="همه محصولات"
      pageSubtitle="مشاهده، فیلتر و مقایسه تمام کالاهای موجود در فروشگاه زودبای"
    />
  );
}
