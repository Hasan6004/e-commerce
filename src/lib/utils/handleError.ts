"use client";

import toast from "react-hot-toast";

function isErrorWithMessage(error: unknown): error is { message: string } {
  return (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof (error as { message: unknown }).message === "string"
  );
}

export const handleError = (error: unknown) => {
  if (isErrorWithMessage(error)) {
    toast.error(error.message, {
      className: "font-vazir text-[16px] mt-10",
    });
  } else if (error instanceof Error) {
    toast.error(error.message, {
      className: "font-vazir text-[16px] mt-10",
    });
  } else if (typeof error === "string" && error.trim().length > 0) {
    toast.error(error, {
      className: "font-vazir text-[16px] mt-10",
    });
  } else {
    toast.error("خطای ناشناخته", {
      className: "font-vazir text-[16px] mt-10",
    });
  }
};
