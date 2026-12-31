import api from "@/lib/api/client";
import { handleError } from "@/lib/utils/handleError";
import { Address } from "@/types/address";
import axios from "axios";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";

interface formInterface {
  province: string;
  city: string;
  postalCode: string;
  address: string;
}

export function useAddresses(addresses: Address[]) {
  const [addressesState, setAddressesState] = useState<Address[]>(addresses);
  const [form, setForm] = useState<formInterface>({
    province: "",
    city: "",
    postalCode: "",
    address: "",
  });
  const [editEnabled, setEditEnabled] = useState<boolean>(false);
  const [editedAddressId, setEditedAddressId] = useState<string>("");
  const [saving, setSaving] = useState<boolean>(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<boolean>(false);

  const router = useRouter();

  const [toggleAddressOverlay, setToggleAddressOverlay] =
    useState<boolean>(false);

  const resetModalState = () => {
    setEditEnabled(false);
    setEditedAddressId("");
    setForm({ province: "", city: "", postalCode: "", address: "" });
    setToggleAddressOverlay(false);
  };

  const requestDelete = (addressId: string) => {
    setPendingDeleteId(addressId);
  };

  const confirmDelete = async () => {
    if (!pendingDeleteId) return;
    const addressId = pendingDeleteId;
    setDeleting(true);
    try {
      await api.delete("/api/addresses", {
        data: { addressId },
      });
      toast.success("آدرس موردنظر با موفقیت حذف شد", {
        className: "font-vazir text-[14px] mt-10",
      });
      setAddressesState((prev) =>
        prev.filter((item) => item.addressId !== addressId),
      );
      setPendingDeleteId(null);
    } catch (error: unknown) {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        toast.error("لطفا ابتدا وارد شوید", {
          className: "font-vazir text-[14px] mt-10",
        });
        router.push(`/auth/login?redirect=/addresses`);
      } else if (axios.isAxiosError(error)) {
        handleError(error.response?.data?.error || "خطا در حذف آدرس");
      } else {
        handleError(error);
      }
    } finally {
      setDeleting(false);
    }
  };

  const handleEdit = (
    addressId: string,
    province: string,
    city: string,
    postalCode: string,
    address: string,
  ) => {
    setEditEnabled(true);
    setEditedAddressId(addressId);
    setForm({ province, city, postalCode, address });
    setToggleAddressOverlay(true);
  };

  const handleAddressSave = async () => {
    const normalizedPostal = form.postalCode
      .trim()
      .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 1776))
      .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632))
      .replace(/[\s-]/g, "");

    if (
      form.province.trim().length < 2 ||
      form.city.trim().length < 2 ||
      !/^\d{10}$/.test(normalizedPostal) ||
      form.address.trim().length < 5
    ) {
      toast.error(
        !/^\d{10}$/.test(normalizedPostal) && form.postalCode.trim() !== ""
          ? "کد پستی باید دقیقاً ۱۰ رقم عددی باشد"
          : "لطفا همه موارد را به‌درستی تکمیل کنید",
        {
          className: "font-vazir text-[14px] mt-10",
        },
      );
      return;
    }

    setSaving(true);
    try {
      if (editEnabled) {
        const payload = {
          addressId: editedAddressId,
          province: form.province.trim(),
          city: form.city.trim(),
          postalCode: normalizedPostal,
          address: form.address.trim(),
        };
        const res = await api.put<{ updatedAddress: Address }>(
          "/api/addresses",
          payload,
        );
        toast.success("آدرس موردنظر با موفقیت بروزرسانی شد", {
          className: "font-vazir text-[14px] mt-10",
        });
        const updated = res.data.updatedAddress;
        setAddressesState((prev) =>
          prev.map((item) =>
            item.addressId === editedAddressId ? updated : item,
          ),
        );
      } else {
        const newAddress = {
          province: form.province.trim(),
          city: form.city.trim(),
          postalCode: normalizedPostal,
          address: form.address.trim(),
        };
        const res = await api.post<{ addedAddress: Address }>(
          "/api/addresses",
          newAddress,
        );
        toast.success("آدرس جدید با موفقیت ذخیره شد", {
          className: "font-vazir text-[14px] mt-10",
        });
        if (res.data?.addedAddress) {
          setAddressesState((prev) => [...prev, res.data.addedAddress]);
        }
      }
      resetModalState();
    } catch (error: unknown) {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        toast.error("لطفا ابتدا وارد شوید", {
          className: "font-vazir text-[14px] mt-10",
        });
        router.push(`/auth/login?redirect=/addresses`);
      } else {
        handleError(error);
      }
      resetModalState();
    } finally {
      setSaving(false);
    }
  };

  return {
    addressesState,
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
    handleAddressSave,
    toggleAddressOverlay,
    setToggleAddressOverlay,
    resetModalState,
  };
}
