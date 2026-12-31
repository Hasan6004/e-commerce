import type { Metadata } from "next";
import { FileText, Scale, ShieldAlert, UserCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "قوانین و مقررات",
  description: "قوانین و مقررات استفاده از خدمات فروشگاه اینترنتی زودبای.",
  alternates: { canonical: "/rules" },
};

const rulesList = [
  {
    icon: UserCheck,
    title: "صحت اطلاعات کاربری",
    desc: "اطلاعات کاربری و نشانی تحویل سفارش باید به‌صورت صحیح و کامل وارد شود تا ارسال بدون تاخیر انجام شود.",
  },
  {
    icon: Scale,
    title: "حفظ حقوق مصرف‌کننده",
    desc: "رعایت کامل حقوق مشتریان، شفافیت قیمت و تضمین اصالت کالا در اولویت فروشگاه زودبای قرار دارد.",
  },
  {
    icon: ShieldAlert,
    title: "امنیت و استفاده مجاز",
    desc: "هرگونه سوءاستفاده از بستر فروشگاه یا دسترسی غیرمجاز به بخش‌های سیستمی پیگرد قانونی خواهد داشت.",
  },
];

export default function RulesPage() {
  return (
    <div className="mx-auto max-w-4xl px-5 sm:px-10 py-8 pb-20 font-vazir" dir="rtl">
      <div className="mb-8 flex items-center gap-3 rounded-3xl border border-gray-200/80 bg-gradient-to-l from-gray-50 via-white to-gray-100 p-6 sm:p-8 shadow-xs">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-black text-white">
          <FileText className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-[22px] sm:text-[26px] font-bold text-gray-900">
            قوانین و مقررات
          </h1>
          <p className="text-[13px] text-gray-500">
            استفاده از فروشگاه اینترنتی زودبای به معنای پذیرفتن قوانین زیر است
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {rulesList.map((rule, idx) => (
          <div
            key={idx}
            className="rounded-2xl border border-gray-200/80 bg-white p-6 shadow-xs flex items-start gap-4"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-900">
              <rule.icon className="h-5 w-5" />
            </div>
            <div className="space-y-1">
              <h2 className="text-[16px] font-bold text-gray-900">
                {rule.title}
              </h2>
              <p className="text-[14px] leading-relaxed text-gray-600">
                {rule.desc}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
