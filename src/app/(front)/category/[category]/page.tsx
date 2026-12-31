import type { Metadata } from "next";
import { categories } from "@/lib/constants/categories";
import { getProducts } from "@/lib/products/queries";
import ProductsUI from "../../products/ProductsUI";

type Props = {
  params: Promise<{ category: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  const matched = categories.find((item) => item.enCategory === category);
  if (!matched) {
    return { title: "دسته‌بندی یافت نشد" };
  }
  return {
    title: `خرید ${matched.category}`,
    description: `مشاهده و مقایسه جدیدترین محصولات دسته ${matched.category} در فروشگاه اینترنتی زودبای.`,
    alternates: {
      canonical: `/category/${encodeURIComponent(category)}`,
    },
  };
}

const CategoryPage = async ({ params }: Props) => {
  const { category } = await params;

  const persianNameCategory = categories.find(
    (item) => item.enCategory === category,
  );

  if (!persianNameCategory) {
    return (
      <p className="text-center font-vazir text-[16px] mt-10">
        دسته‌بندی موردنظر یافت نشد
      </p>
    );
  }

  const response = await getProducts({
    category: persianNameCategory.category,
  });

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
      enCategory={category}
      pageTitle={`دسته‌بندی: ${persianNameCategory.category}`}
      pageSubtitle={`مشاهده و فیلتر تخصصی محصولات دسته ${persianNameCategory.category}`}
    />
  );
};

export default CategoryPage;
