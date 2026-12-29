import { Address } from "@/types/address";
import { getCurrentUser } from "../auth/jwt";
import { supabaseServer } from "../supabase/server";

interface AddressInput {
  addressId?: string;
  province: string;
  city: string;
  postalCode: string;
  address: string;
}

interface DbAddressRow {
  id: string | number;
  user_id: string | number;
  province: string;
  city: string;
  postal_code: string;
  address: string;
}

export async function addNewAddress(newAddress: AddressInput) {
  const user = await getCurrentUser();
  if (!user) {
    return { addedAddress: null, error: "لطفا ابتدا وارد شوید" };
  }

  const { data, error } = await supabaseServer
    .from("addresses")
    .insert({
      user_id: user.id,
      province: newAddress.province,
      city: newAddress.city,
      postal_code: newAddress.postalCode,
      address: newAddress.address,
    })
    .select()
    .single();

  if (error || !data) {
    return { addedAddress: null, error: "خطا در افزودن آدرس جدید" };
  }

  const addedAddress = formatAddress(data as DbAddressRow);
  return { addedAddress, error: null };
}

export async function editAddress(newAddress: AddressInput) {
  const user = await getCurrentUser();
  if (!user) {
    return { updatedAddress: null, error: "لطفا ابتدا وارد شوید" };
  }

  if (!newAddress.addressId) {
    return { updatedAddress: null, error: "شناسه آدرس نامعتبر است" };
  }

  const { data, error } = await supabaseServer
    .from("addresses")
    .update({
      province: newAddress.province,
      city: newAddress.city,
      postal_code: newAddress.postalCode,
      address: newAddress.address,
    })
    .eq("id", newAddress.addressId)
    .eq("user_id", user.id)
    .select()
    .single();

  if (error || !data) {
    return { updatedAddress: null, error: "خطا در بروزرسانی آدرس" };
  }

  const updatedAddress = formatAddress(data as DbAddressRow);
  return { updatedAddress, error: null };
}

export async function removeAddress(addressId: string) {
  const user = await getCurrentUser();
  if (!user) {
    return { removedAddress: null, error: "لطفا ابتدا وارد شوید" };
  }

  const { data, error } = await supabaseServer
    .from("addresses")
    .delete()
    .eq("user_id", user.id)
    .eq("id", addressId)
    .select()
    .single();

  if (error || !data) {
    return { removedAddress: null, error: "خطا در حذف آدرس" };
  }

  const removedAddress = formatAddress(data as DbAddressRow);
  return { removedAddress, error: null };
}

function formatAddress(item: DbAddressRow): Address {
  return {
    userId: String(item.user_id),
    addressId: String(item.id),
    province: item.province,
    city: item.city,
    postalCode: item.postal_code,
    fullAddress: item.address,
  };
}
