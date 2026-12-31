"use client";

import { MapPin, X } from "lucide-react";
import React, { useEffect } from "react";

interface formInterface {
  province: string;
  city: string;
  postalCode: string;
  address: string;
}

interface AddressModalProps {
  setToggleAddressOverlay: React.Dispatch<React.SetStateAction<boolean>>;
  onAddressSave: () => Promise<void>;
  form: formInterface;
  setForm: React.Dispatch<React.SetStateAction<formInterface>>;
  onCancel?: () => void;
  title?: string;
  saving?: boolean;
}

const AddressModal = ({
  setToggleAddressOverlay,
  onAddressSave,
  form,
  setForm,
  onCancel,
  title = "افزودن آدرس جدید",
  saving = false,
}: AddressModalProps) => {
  const handleCancelModal = React.useCallback(() => {
    if (onCancel) {
      onCancel();
    } else {
      setForm({ province: "", city: "", address: "", postalCode: "" });
      setToggleAddressOverlay(false);
    }
  }, [onCancel, setForm, setToggleAddressOverlay]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !saving) {
        handleCancelModal();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleCancelModal, saving]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs p-4"
      onClick={handleCancelModal}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="address-modal-title"
        className="w-full max-w-[440px] rounded-3xl border border-gray-200 bg-white p-6 sm:p-7 shadow-2xl"
        dir="rtl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-5">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gray-100 text-gray-800">
              <MapPin className="h-4 w-4" />
            </div>
            <h3
              id="address-modal-title"
              className="font-vazir text-[17px] font-bold text-gray-900"
            >
              {title}
            </h3>
          </div>
          <button
            type="button"
            aria-label="بستن"
            onClick={handleCancelModal}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-600 transition hover:bg-gray-100 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form Fields */}
        <div className="flex flex-col gap-4 font-vazir">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="province"
                className="text-[13px] font-semibold text-gray-700"
              >
                استان
              </label>
              <input
                type="text"
                id="province"
                placeholder="مثلاً تهران"
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-[14px] text-gray-900 focus:border-black focus:bg-white focus:outline-none transition"
                value={form.province}
                onChange={(e) => setForm({ ...form, province: e.target.value })}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="city"
                className="text-[13px] font-semibold text-gray-700"
              >
                شهر
              </label>
              <input
                type="text"
                id="city"
                placeholder="مثلاً تهران"
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-[14px] text-gray-900 focus:border-black focus:bg-white focus:outline-none transition"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="postalCode"
              className="text-[13px] font-semibold text-gray-700"
            >
              کد پستی
            </label>
            <input
              type="text"
              id="postalCode"
              placeholder="مثلاً 1234567890"
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-[14px] text-gray-900 focus:border-black focus:bg-white focus:outline-none transition"
              value={form.postalCode}
              onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="address"
              className="text-[13px] font-semibold text-gray-700"
            >
              نشانی کامل
            </label>
            <textarea
              id="address"
              rows={3}
              placeholder="خیابان، کوچه، پلاک، واحد..."
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-[14px] text-gray-900 focus:border-black focus:bg-white focus:outline-none transition resize-none"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 flex items-center justify-end gap-3 border-t border-gray-100 pt-4">
          <button
            type="button"
            className="rounded-xl border border-gray-300 bg-white px-5 py-2.5 font-vazir text-[14px] font-medium text-gray-700 transition hover:bg-gray-100 cursor-pointer"
            onClick={handleCancelModal}
          >
            لغو
          </button>
          <button
            type="button"
            disabled={saving}
            className="rounded-xl bg-black px-6 py-2.5 font-vazir text-[14px] font-bold text-white shadow-sm transition hover:bg-neutral-800 disabled:opacity-50 cursor-pointer"
            onClick={onAddressSave}
          >
            {saving ? "در حال ذخیره..." : "ذخیره آدرس"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddressModal;
