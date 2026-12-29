"use client";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div
      className="mx-auto max-w-md px-5 py-16 flex flex-col items-center justify-center gap-4 text-center"
      dir="rtl"
    >
      <div className="w-full rounded-3xl border border-red-200 bg-red-50/70 p-8 space-y-4">
        <h2 className="font-vazir text-[18px] font-bold text-red-700">
          مشکلی در بارگذاری رخ داده است
        </h2>

        <button
          type="button"
          className="rounded-xl bg-black px-5 py-2.5 font-vazir text-[14px] font-bold text-white transition hover:bg-neutral-800 cursor-pointer"
          onClick={() => reset()}
        >
          تلاش دوباره
        </button>
      </div>
    </div>
  );
}
