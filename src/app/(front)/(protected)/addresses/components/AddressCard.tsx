import { Address } from "@/types/address";
import { MapPin, Pencil, Trash2 } from "lucide-react";

interface AddressCardProps {
  addressItem: Address;
  onEdit: (
    addressId: string,
    province: string,
    city: string,
    postalCode: string,
    address: string,
  ) => void;
  onDelete: (addressId: string) => void;
}

const AddressCard = ({ addressItem, onEdit, onDelete }: AddressCardProps) => {
  return (
    <div
      className="flex flex-col justify-between gap-4 rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs transition hover:border-gray-300 hover:shadow-md"
      dir="rtl"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-800">
            <MapPin className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-vazir text-[15px] sm:text-[16px] font-bold text-gray-900">
              {addressItem.province}، {addressItem.city}
            </h3>
            <p className="font-vazir text-[12px] text-gray-500">
              کد پستی: <span className="font-medium text-gray-700">{addressItem.postalCode}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-label="ویرایش آدرس"
            title="ویرایش آدرس"
            onClick={() =>
              onEdit(
                addressItem.addressId,
                addressItem.province,
                addressItem.city,
                addressItem.postalCode,
                addressItem.fullAddress,
              )
            }
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-700 transition hover:bg-gray-100 hover:text-black cursor-pointer"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            aria-label="حذف آدرس"
            title="حذف آدرس"
            onClick={() => onDelete(addressItem.addressId)}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-600 transition hover:bg-red-600 hover:text-white cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <p className="font-vazir text-[13px] sm:text-[14px] leading-relaxed text-gray-600 border-t border-gray-100 pt-3">
        {addressItem.fullAddress}
      </p>
    </div>
  );
};

export default AddressCard;
