"use client";

import AddressModal from "@/app/(front)/(protected)/addresses/components/AddressModal";
import ConfirmModal from "@/components/ui/modal/ConfirmModal";
import formatPrice from "@/lib/utils/formatPrice";
import { Address } from "@/types/address";
import { MapPin, Plus } from "lucide-react";
import AddressList from "./components/AddressList";
import { useAddresses } from "./hooks/useAddresses";

const AddressesUI = ({ addresses }: { addresses: Address[] }) => {
  const {
    form,
    setForm,
    editEnabled,
    saving,
    deleting,
    pendingDeleteId,
    setPendingDeleteId,
    handleEdit,
    requestDelete,
    confirmDelete,
    addressesState,
    handleAddressSave,
    toggleAddressOverlay,
    setToggleAddressOverlay,
    resetModalState,
  } = useAddresses(addresses);

  return (
    <div className="mx-auto max-w-5xl px-5 sm:px-10 py-8 pb-24" dir="rtl">
      {/* Page Header */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-3xl border border-gray-200/80 bg-gradient-to-l from-gray-50 via-white to-gray-100 p-6 sm:p-8 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-black text-white">
            <MapPin className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-vazir text-[22px] sm:text-[26px] font-bold text-gray-900">
              آدرس‌های من
            </h1>
            <p className="font-vazir text-[13px] text-gray-500">
              مدیریت نشانی‌ها برای ثبت سریع‌تر سفارش‌ها ({formatPrice(addressesState.length) || "۰"} آدرس)
            </p>
          </div>
        </div>

        <button
          type="button"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-black px-5 py-3 font-vazir text-[14px] font-bold text-white shadow-sm transition hover:bg-neutral-800 cursor-pointer"
          onClick={() => {
            resetModalState();
            setToggleAddressOverlay(true);
          }}
        >
          <Plus className="h-4 w-4" />
          <span>افزودن آدرس جدید</span>
        </button>
      </div>

      {/* Address Grid */}
      <AddressList
        addresses={addressesState}
        onEdit={handleEdit}
        onDelete={requestDelete}
        onAddNew={() => {
          resetModalState();
          setToggleAddressOverlay(true);
        }}
      />

      <ConfirmModal
        open={Boolean(pendingDeleteId)}
        title="حذف آدرس"
        description="آیا از حذف این نشانی اطمینان دارید؟"
        confirmLabel="حذف آدرس"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDeleteId(null)}
      />

      {toggleAddressOverlay && (
        <AddressModal
          form={form}
          setForm={setForm}
          onAddressSave={handleAddressSave}
          setToggleAddressOverlay={setToggleAddressOverlay}
          onCancel={resetModalState}
          title={editEnabled ? "ویرایش آدرس" : "افزودن آدرس جدید"}
          saving={saving}
        />
      )}
    </div>
  );
};

export default AddressesUI;
