"use client";

import { accountLinks } from "@/lib/constants/accountLinks";
import { AppDispatch, RootState } from "@/lib/redux/store";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import { Fragment } from "react";
import { logout } from "@/lib/redux/slices/userSlice";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { ChevronLeft, Pencil, User as UserIcon } from "lucide-react";

const Account = () => {
  const { user } = useSelector((state: RootState) => state.user);
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await dispatch(logout()).unwrap();
      router.push("/home");
    } catch {
      toast.error("خطا در خروج از حساب", {
        className: "font-vazir text-[14px] mt-10",
      });
    }
  };

  return (
    <div className="mx-auto max-w-lg px-5 py-8 pb-24 flex flex-col gap-5" dir="rtl">
      {/* Profile Summary Card */}
      <div className="flex flex-col items-center gap-3 rounded-3xl border border-gray-200/80 bg-gradient-to-b from-gray-50 to-white p-6 shadow-xs text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-black text-white shadow-sm">
          <UserIcon className="h-7 w-7" />
        </div>

        <div className="space-y-1">
          <h1 className="font-vazir font-bold text-[18px] text-gray-900">
            {user?.firstName} {user?.lastName}
          </h1>
          <p className="font-vazir text-[13px] text-gray-500">{user?.email}</p>
        </div>

        <Link
          href="/profile"
          className="mt-1 inline-flex items-center gap-1.5 rounded-xl border border-gray-300 bg-white px-4 py-2 font-vazir text-[13px] font-medium text-gray-800 transition hover:bg-gray-100"
        >
          <Pencil className="h-3.5 w-3.5" />
          <span>ویرایش اطلاعات کاربری</span>
        </Link>
      </div>

      {/* Navigation Links Card */}
      <div className="overflow-hidden rounded-3xl border border-gray-200/80 bg-white shadow-xs">
        {accountLinks.map((item, index) => {
          const isLogout = item.name === "logout";
          const rowContent = (
            <div
              className={`flex items-center justify-between gap-3 px-5 py-4 transition cursor-pointer ${
                isLogout
                  ? "text-red-600 hover:bg-red-50"
                  : "text-gray-800 hover:bg-gray-50"
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                    isLogout ? "bg-red-50 text-red-600" : "bg-gray-100 text-gray-800"
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                </div>
                <span className="font-vazir text-[15px] font-bold">
                  {item.text}
                </span>
              </div>
              <ChevronLeft className="h-4 w-4 text-gray-400" />
            </div>
          );

          return (
            <Fragment key={item.name}>
              {isLogout ? (
                <button type="button" onClick={handleLogout} className="w-full text-right">
                  {rowContent}
                </button>
              ) : (
                <Link href={item.href!}>{rowContent}</Link>
              )}
              {index !== accountLinks.length - 1 && (
                <div className="h-[1px] w-[92%] bg-gray-100 mx-auto" />
              )}
            </Fragment>
          );
        })}
      </div>
    </div>
  );
};

export default Account;
