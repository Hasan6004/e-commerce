"use client";

import { Eye, EyeOff } from "lucide-react";
import React, { useState } from "react";
import { FieldError } from "react-hook-form";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: FieldError;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ id, type = "text", error, className = "", ...rest }, ref) => {
    const [showPassword, setShowPassword] = useState(false);
    const isPassword = type === "password";
    const resolvedType = isPassword ? (showPassword ? "text" : "password") : type;

    return (
      <div className="flex flex-col gap-1.5 w-full">
        <div className="relative w-full">
          <input
            ref={ref}
            type={resolvedType}
            id={id}
            className={`w-full rounded-xl border bg-gray-50 px-3.5 py-2.5 text-right font-vazir text-[14px] text-gray-900 transition focus:bg-white focus:outline-none ${
              isPassword ? "pr-10" : ""
            } ${
              error
                ? "border-red-500 focus:border-red-500"
                : "border-gray-200 focus:border-black"
            } ${className}`}
            {...rest}
          />
          {isPassword && (
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "مخفی کردن رمز عبور" : "نمایش رمز عبور"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 cursor-pointer"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          )}
        </div>
        {error && (
          <span className="text-[12px] text-red-500 font-vazir text-right">
            {error.message}
          </span>
        )}
      </div>
    );
  },
);

Input.displayName = "Input";

export default Input;
