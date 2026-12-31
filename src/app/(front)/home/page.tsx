import type { Metadata } from "next";
import Hero from "@/components/ui/hero/Hero";
import Categories from "@/components/ui/categories/Categories";
import OffProducts from "@/components/ui/offProducts/OffProducts";
import Banner from "@/components/ui/banner/Banner";

export const metadata: Metadata = {
  title: "ZoodBuy | فروشگاه اینترنتی زودبای",
  description:
    "خرید آنلاین کالاهای دیجیتال، موبایل، لپ‌تاپ، پوشاک، کفش و لوازم خانگی با ضمانت اصالت و ارسال سریع در زودبای.",
  alternates: {
    canonical: "/",
  },
};

export const dynamic = "force-dynamic";

const MyHome = () => {
  return (
    <div>
      <Hero />
      <Categories />
      <Banner />
      <OffProducts />
    </div>
  );
};

export default MyHome;
