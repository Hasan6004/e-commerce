import formatPrice from "@/lib/utils/formatPrice";
import { productType } from "@/types/poductType";
import { Pencil, Trash2 } from "lucide-react";
import Image from "next/image";

interface ProductsTableProps {
  products: productType[];
  onEdit: (product: productType) => void;
  onDelete: (id: string) => void;
}

const ProductsTable = ({
  products,
  onEdit,
  onDelete,
}: ProductsTableProps) => {
  return (
    <div className="rounded-3xl border border-gray-200/80 bg-white p-4 sm:p-6 shadow-xs">
      <div className="overflow-x-auto rounded-2xl border border-gray-100">
        <table className="w-full border-collapse">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr className="text-center font-semibold text-gray-600 font-vazir text-[13px] sm:text-[14px]">
              <th className="p-3.5">تصویر</th>
              <th className="p-3.5">محصول</th>
              <th className="p-3.5">دسته‌بندی</th>
              <th className="p-3.5">قیمت</th>
              <th className="p-3.5">تخفیف</th>
              <th className="p-3.5">موجودی</th>
              <th className="p-3.5">وضعیت</th>
              <th className="p-3.5">عملیات</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {products.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  className="p-8 text-center font-vazir text-gray-500"
                >
                  محصولی یافت نشد
                </td>
              </tr>
            ) : (
              products.map((product) => (
                <tr
                  key={product.id}
                  className="font-vazir text-gray-800 text-center text-[13px] sm:text-[14px] hover:bg-gray-50/70 transition"
                >
                  <td className="p-3.5">
                    <div className="h-12 w-12 rounded-xl border border-gray-200 bg-gray-50 mx-auto overflow-hidden">
                      <Image
                        width={48}
                        height={48}
                        alt={product.name}
                        src={product.imageSrc}
                        className="aspect-square w-full object-cover"
                      />
                    </div>
                  </td>
                  <td className="p-3.5">
                    <div>
                      <p className="font-bold text-gray-900">{product.name}</p>
                      <p className="text-[12px] text-gray-500">
                        {product.brand || "-"}
                      </p>
                    </div>
                  </td>
                  <td className="p-3.5">{product.category}</td>
                  <td className="p-3.5">
                    {product.discountPercent !== 0 ? (
                      <div className="flex flex-col items-center gap-0.5">
                        <p className="text-gray-400 text-[12px] line-through">
                          {formatPrice(product.price)}
                        </p>
                        <p className="font-bold text-gray-900">
                          {formatPrice(
                            product.price -
                              (product.price * product.discountPercent) / 100,
                          )}
                        </p>
                      </div>
                    ) : (
                      <p className="font-bold">{formatPrice(product.price)}</p>
                    )}
                  </td>
                  <td className="p-3.5">
                    {product.discountPercent ? (
                      <span className="rounded-full bg-black px-2.5 py-0.5 text-[11px] font-bold text-white">
                        {product.discountPercent}%
                      </span>
                    ) : (
                      "-"
                    )}
                  </td>
                  <td className="p-3.5 font-semibold">
                    {formatPrice(product.inStock) || "۰"}
                  </td>
                  <td className="p-3.5">
                    <span
                      className={`rounded-full px-3 py-1 text-[12px] font-medium ${
                        product.isActive
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-gray-100 text-gray-600 border border-gray-200"
                      }`}
                    >
                      {product.isActive ? "فعال" : "غیرفعال"}
                    </span>
                  </td>
                  <td className="p-3.5">
                    <div className="flex flex-row justify-center items-center gap-2">
                      <button
                        type="button"
                        aria-label={`ویرایش ${product.name}`}
                        title="ویرایش محصول"
                        onClick={() => onEdit(product)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-700 hover:bg-gray-100 hover:text-black cursor-pointer transition"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={`حذف ${product.name}`}
                        title="حذف محصول"
                        onClick={() => onDelete(product.id)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white cursor-pointer transition"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ProductsTable;
