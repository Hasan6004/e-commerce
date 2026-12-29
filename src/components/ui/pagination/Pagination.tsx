import React from "react";

interface PaginationProps {
  page: number;
  setPage: React.Dispatch<React.SetStateAction<number>>;
  totalPages: number;
}

const Pagination = ({ page, setPage, totalPages }: PaginationProps) => {
  if (totalPages <= 1) return null;

  return (
    <div className="flex flex-wrap gap-2 justify-center mt-6 font-vazir" dir="rtl">
      <button
        type="button"
        className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-[13px] font-medium text-gray-700 transition hover:bg-gray-100 disabled:opacity-40 cursor-pointer"
        disabled={page === 1}
        onClick={() => setPage((p) => p - 1)}
      >
        قبلی
      </button>

      {Array.from({ length: totalPages }).map((_, i) => (
        <button
          type="button"
          key={i}
          className={`rounded-xl px-4 py-2 text-[13px] transition cursor-pointer ${
            page === i + 1
              ? "bg-black text-white font-bold shadow-xs"
              : "border border-gray-200 bg-white text-gray-700 hover:bg-gray-100"
          }`}
          onClick={() => setPage(i + 1)}
        >
          {i + 1}
        </button>
      ))}

      <button
        type="button"
        className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-[13px] font-medium text-gray-700 transition hover:bg-gray-100 disabled:opacity-40 cursor-pointer"
        disabled={page === totalPages}
        onClick={() => setPage((p) => p + 1)}
      >
        بعدی
      </button>
    </div>
  );
};

export default Pagination;
