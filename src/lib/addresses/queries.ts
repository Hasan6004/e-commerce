import { supabaseServer } from "../supabase/server";
import { getCurrentUser } from "../auth/jwt";
import { Address } from "@/types/address";

interface DbAddressRow {
  id: string | number;
  user_id: string | number;
  province: string;
  city: string;
  postal_code: string;
  address: string;
}

export async function fetchAddresses() {
  const user = await getCurrentUser();
  if (!user) {
    return { addresses: null, error: "لطفا ابتدا وارد شوید" };
  }

  const { data, error } = await supabaseServer
    .from("addresses")
    .select("*")
    .eq("user_id", user.id);

  if (error) {
    return { addresses: null, error: "خطا در دریافت آدرس‌ها" };
  }

  const addresses = (data as DbAddressRow[])?.map((item) =>
    addressMapper(item),
  );

  return { addresses: addresses ?? [], error: null };
}

function addressMapper(data: DbAddressRow): Address {
  return {
    addressId: String(data.id),
    userId: String(data.user_id),
    province: data.province,
    city: data.city,
    postalCode: data.postal_code,
    fullAddress: data.address,
  };
}
