import { fetchAddresses } from "@/lib/addresses/queries";
import AddressesUI from "./AddressesUI";

const Addresses = async () => {
  const response = await fetchAddresses();
  if (response.error) {
    return (
      <div className="mx-auto max-w-xl px-5 py-16 text-center" dir="rtl">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 font-vazir text-[15px] text-red-700">
          {response.error}
        </div>
      </div>
    );
  }

  return <AddressesUI addresses={response.addresses ?? []} />;
};

export default Addresses;
