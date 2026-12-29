import React from "react";
import { FieldError } from "react-hook-form";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: FieldError;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ id, type = "text", error, className = "", ...rest }, ref) => {
    return (
      <div className="flex flex-col gap-1.5 w-full">
        <input
          ref={ref}
          type={type}
          id={id}
          className={`w-full rounded-xl border bg-gray-50 px-3.5 py-2.5 text-right font-vazir text-[14px] text-gray-900 transition focus:bg-white focus:outline-none ${
            error
              ? "border-red-500 focus:border-red-500"
              : "border-gray-200 focus:border-black"
          } ${className}`}
          {...rest}
        />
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
