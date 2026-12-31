import type { Metadata } from "next";
import CategoriesSection from "@/components/ui/categories/Categories";

export const metadata: Metadata = {
  title: "دسته‌بندی کالاها",
  description:
    "مرور سریع دسته‌بندی‌های کتاب، لوازم تحریر، لپ‌تاپ، موبایل، لوازم دیجیتال، پوشاک، کفش و لوازم خانگی در زودبای.",
  alternates: {
    canonical: "/categories",
  },
};

const CategoriesPage = () => {
  return (
    <div className="pb-20">
      <CategoriesSection headingLevel="h1" />
    </div>
  );
};

export default CategoriesPage;
