import React from "react";

export function ProductCardSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-gray-200/80 bg-white p-3.5 shadow-xs">
      <div className="aspect-square w-full rounded-xl bg-gray-200/80" />
      <div className="mt-3.5 flex items-center justify-between">
        <div className="h-3 w-16 rounded bg-gray-200/80" />
        <div className="h-4 w-12 rounded bg-gray-200/80" />
      </div>
      <div className="mt-2.5 h-4 w-4/5 rounded bg-gray-200/80" />
      <div className="mt-1.5 h-4 w-2/3 rounded bg-gray-200/80" />
      <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3">
        <div className="h-5 w-24 rounded bg-gray-200/80" />
        <div className="h-3 w-14 rounded bg-gray-200/80" />
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="mx-auto max-w-7xl px-5 sm:px-10 py-6" dir="rtl">
      <div className="mb-8 h-28 w-full animate-pulse rounded-3xl bg-gray-200/70" />
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: count }).map((_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="animate-pulse space-y-3 py-4">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="flex items-center justify-between gap-4 rounded-2xl border border-gray-100 bg-gray-50/70 p-4"
        >
          <div className="h-4 w-24 rounded bg-gray-200/80" />
          <div className="h-4 w-32 rounded bg-gray-200/80" />
          <div className="h-7 w-24 rounded-xl bg-gray-200/80" />
          <div className="h-4 w-28 rounded bg-gray-200/80" />
        </div>
      ))}
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="w-full space-y-6 pb-20 animate-pulse" dir="rtl">
      <div className="h-24 w-full rounded-3xl bg-gray-200/70" />
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-32 rounded-2xl bg-gray-200/70" />
        ))}
      </div>
      <div className="h-80 w-full rounded-3xl bg-gray-200/70" />
    </div>
  );
}

export function ProductDetailsSkeleton() {
  return (
    <div
      className="mx-auto max-w-7xl px-5 sm:px-10 py-6 sm:py-10 animate-pulse"
      dir="rtl"
    >
      {/* Breadcrumb skeleton */}
      <div className="mb-6 flex items-center gap-2">
        <div className="h-4 w-12 rounded bg-gray-200/80" />
        <div className="h-4 w-4 rounded bg-gray-200/80" />
        <div className="h-4 w-16 rounded bg-gray-200/80" />
        <div className="h-4 w-4 rounded bg-gray-200/80" />
        <div className="h-4 w-32 rounded bg-gray-200/80" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Image gallery skeleton */}
        <div className="lg:col-span-5">
          <div className="rounded-3xl border border-gray-200/80 bg-gray-100 p-4 sm:p-6">
            <div className="aspect-square w-full rounded-2xl bg-gray-200/80" />
          </div>
        </div>

        {/* Details & buy box skeleton */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="flex items-center gap-2">
            <div className="h-7 w-20 rounded-full bg-gray-200/80" />
            <div className="h-7 w-24 rounded-full bg-gray-200/80" />
            <div className="h-7 w-28 rounded-full bg-gray-200/80" />
          </div>

          <div className="space-y-3">
            <div className="h-8 w-3/4 rounded-xl bg-gray-200/80" />
            <div className="h-7 w-28 rounded-full bg-gray-200/80" />
          </div>

          <div className="rounded-2xl border border-gray-200/80 bg-gray-50/70 p-6 space-y-5">
            <div className="h-10 w-44 rounded-xl bg-gray-200/80" />
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="h-12 flex-1 rounded-xl bg-gray-200/80" />
              <div className="h-12 w-full sm:w-44 rounded-xl bg-gray-200/80" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 border-t border-gray-200/80 pt-4">
              <div className="h-4 w-32 rounded bg-gray-200/80" />
              <div className="h-4 w-32 rounded bg-gray-200/80" />
              <div className="h-4 w-32 rounded bg-gray-200/80" />
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200/80 bg-white p-6 space-y-4">
            <div className="h-10 w-72 rounded-xl bg-gray-200/80" />
            <div className="h-4 w-full rounded bg-gray-200/80" />
            <div className="h-4 w-5/6 rounded bg-gray-200/80" />
            <div className="h-4 w-2/3 rounded bg-gray-200/80" />
          </div>
        </div>
      </div>
    </div>
  );
}
