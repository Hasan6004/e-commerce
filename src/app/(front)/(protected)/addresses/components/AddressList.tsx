import { Address } from "@/types/address";
import { MapPin, Plus } from "lucide-react";
import { Fragment } from "react";
import AddressCard from "./AddressCard";

interface AddressListProps {
  addresses: Address[];
  onEdit: (
    addressId: string,
    province: string,
    city: string,
    postalCode: string,
    address: string,
  ) => void;
  onDelete: (addressId: string) => void;
  onAddNew?: () => void;
}

const AddressList = ({
  addresses,
  onEdit,
  onDelete,
  onAddNew,
}: AddressListProps) => {
  if (!addresses || addresses.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 rounded-3xl border border-dashed border-gray-300 bg-gray-50/50 py-16 px-6 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white border border-gray-200 text-gray-500 shadow-xs">
          <MapPin className="h-7 w-7" />
        </div>
        <div className="space-y-1">
          <p className="font-vazir text-[16px] sm:text-[18px] font-bold text-gray-900">
            هنوز آدرسی ثبت نشده است
          </p>
          <p className="font-vazir text-[13px] text-gray-500">
            با ثبت آدرس جدید، هنگام خرید سریع‌تر سفارش خود را تکمیل کنید.
          </p>
        </div>
        {onAddNew && (
          <button
            type="button"
            onClick={onAddNew}
            className="inline-flex items-center gap-2 rounded-xl bg-black px-5 py-2.5 font-vazir text-[14px] font-bold text-white transition hover:bg-neutral-800 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>ثبت اولین آدرس</span>
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      {addresses.map((item) => (
        <Fragment key={item.addressId}>
          <AddressCard
            addressItem={item}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        </Fragment>
      ))}
    </div>
  );
};

export default AddressList;
