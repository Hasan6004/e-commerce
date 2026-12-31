import type { Metadata } from "next";
import { Box, CheckCircle2, RotateCcw } from "lucide-react";

export const metadata: Metadata = {
  title: "شرایط بازگشت کالا",
  description: "ضمانت ۷ روزه بازگشت کالا و شرایط مرجوعی سفارش‌ها در زودبای.",
  alternates: { canonical: "/return" },
};

export default function ReturnPage() {
  return (
    <div className="mx-auto max-w-4xl px-5 sm:px-10 py-8 pb-20 font-vazir" dir="rtl">
      <div className="mb-8 flex items-center gap-3 rounded-3xl border border-gray-200/80 bg-gradient-to-l from-gray-50 via-white to-gray-100 p-6 sm:p-8 shadow-xs">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-black text-white">
          <RotateCcw className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-[22px] sm:text-[26px] font-bold text-gray-900">
            شرایط بازگشت کالا
          </h1>
          <p className="text-[13px] text-gray-500">
            ضمانت ۷ روزه بازگشت کالا در صورت وجود مشکل یا مغایرت
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="rounded-2xl border border-gray-200/80 bg-white p-6 shadow-xs space-y-2">
          <RotateCcw className="h-6 w-6 text-gray-900 mb-2" />
          <h2 className="text-[16px] font-bold text-gray-900">مهلت ۷ روزه</h2>
          <p className="text-[13px] leading-relaxed text-gray-600">
            تا ۷ روز کاری پس از تحویل کالا امکان ثبت درخواست بازگشت وجود دارد.
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200/80 bg-white p-6 shadow-xs space-y-2">
          <Box className="h-6 w-6 text-gray-900 mb-2" />
          <h2 className="text-[16px] font-bold text-gray-900">سلامت بسته‌بندی</h2>
          <p className="text-[13px] leading-relaxed text-gray-600">
            کالا باید در بسته‌بندی اولیه، همراه با متعلقات و بدون آسیب فیزیکی باشد.
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200/80 bg-white p-6 shadow-xs space-y-2">
          <CheckCircle2 className="h-6 w-6 text-gray-900 mb-2" />
          <h2 className="text-[16px] font-bold text-gray-900">هزینه بازگشت</h2>
          <p className="text-[13px] leading-relaxed text-gray-600">
            در صورت تایید نقص یا مغایرت فنی، هزینه ارسال بازگشت بر عهده زودبای است.
          </p>
        </div>
      </div>
    </div>
  );
}
