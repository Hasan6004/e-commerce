import React from "react";

interface PaginationProps {
  page: number;
  setPage: React.Dispatch<React.SetStateAction<number>>;
  totalPages: number;
}

const Pagination = ({ page, setPage, totalPages }: PaginationProps) => {
  if (totalPages <= 1) return null;

  return (
    <div className="mt-6 flex flex-wrap justify-center gap-2 font-vazir" dir="rtl">
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => setPage((p) => Math.max(1, p - 1))}
        className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-[13px] font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-40 cursor-pointer"
      >
        قبلی
      </button>

      {Array.from({ length: totalPages }).map((_, idx) => {
        const p = idx + 1;
        return (
          <button
            type="button"
            key={p}
            onClick={() => setPage(p)}
            className={`rounded-xl px-4 py-2 text-[13px] cursor-pointer transition ${
              page === p
                ? "bg-black text-white font-bold shadow-xs"
                : "border border-gray-200 bg-white text-gray-700 hover:bg-gray-100"
            }`}
          >
            {p}
          </button>
        );
      })}

      <button
        type="button"
        disabled={page >= totalPages}
        onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
        className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-[13px] font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-40 cursor-pointer"
      >
        بعدی
      </button>
    </div>
  );
};

export default Pagination;
