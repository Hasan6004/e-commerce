import formatPrice from "@/lib/utils/formatPrice";
import Image from "next/image";
import React from "react";

interface KpiCardProps {
  title: string;
  value: string;
  change: number;
  iconSrc: string;
}

const KpiCard = ({ title, value, change, iconSrc }: KpiCardProps) => {
  const isPositive = change > 0;
  return (
    <div
      className="w-full rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md"
      dir="rtl"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gray-100 p-2">
          <Image
            width={28}
            height={28}
            src={iconSrc}
            alt={title}
            className="h-full w-full object-contain"
          />
        </div>

        <span
          className={`rounded-full px-2.5 py-0.5 font-vazir text-[12px] font-bold ${
            isPositive
              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
              : "bg-red-50 text-red-600 border border-red-200"
          }`}
        >
          {isPositive ? `+${change}%` : `${change}%`}
        </span>
      </div>

      <div className="mt-4 space-y-1">
        <h3 className="font-vazir text-[13px] font-medium text-gray-500">
          {title}
        </h3>
        <p className="font-vazir text-[20px] sm:text-[22px] font-bold text-gray-900">
          {formatPrice(value) || "۰"}
        </p>
      </div>
    </div>
  );
};

export default KpiCard;
