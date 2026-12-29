import { getProducts } from "@/lib/products/queries";
import ProductManagementUI from "./ProductManagementUI";

export const dynamic = "force-dynamic";

const ProductManagementPage = async () => {
  const { products, error } = await getProducts({ includeInactive: true });
  if (error) {
    return (
      <p className="text-center font-vazir text-[16px] mt-10">{error}</p>
    );
  }
  return <ProductManagementUI products={products ?? []} />;
};

export default ProductManagementPage;
