import Hero from "@/components/ui/hero/Hero";
import Categories from "@/components/ui/categories/Categories";
import OffProducts from "@/components/ui/offProducts/OffProducts";
import Banner from "@/components/ui/banner/Banner";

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
