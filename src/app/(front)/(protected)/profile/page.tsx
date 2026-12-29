"use client";

import { useFormChanged } from "@/lib/hooks/useFormChanged";
import { updateUser } from "@/lib/redux/slices/userSlice";
import { AppDispatch, RootState } from "@/lib/redux/store";
import { handleError } from "@/lib/utils/handleError";
import { Save, User as UserIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";

const Profile = () => {
  const { user, loading } = useSelector((state: RootState) => state.user);

  const [firstName, setFirstName] = useState<string>(user?.firstName || "");
  const [lastName, setLastName] = useState<string>(user?.lastName || "");
  const [email, setEmail] = useState<string>(user?.email || "");
  const [password, setPassword] = useState<string>("");
  const [phone, setPhone] = useState<string>(user?.phone || "");

  useEffect(() => {
    if (user) {
      setFirstName(user.firstName || "");
      setLastName(user.lastName || "");
      setEmail(user.email || "");
      setPhone(user.phone || "");
    }
  }, [user]);

  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await dispatch(
        updateUser({
          firstName,
          lastName,
          email,
          phone,
          ...(password.trim() ? { password } : {}),
        }),
      ).unwrap();
      toast.success("اطلاعات با موفقیت به‌روزرسانی شد", {
        className: "font-vazir text-[14px] mt-10",
      });
      router.push("/home");
    } catch (error) {
      handleError(error);
    }
  };

  const initialValues = {
    firstName: user?.firstName || "",
    lastName: user?.lastName || "",
    email: user?.email || "",
    password: "",
    phone: user?.phone || "",
  };

  const currentValues = { firstName, lastName, email, password, phone };
  const isChanged = useFormChanged(initialValues, currentValues);

  return (
    <div className="mx-auto max-w-3xl px-5 sm:px-10 py-8 pb-24" dir="rtl">
      {/* Header */}
      <div className="mb-8 flex items-center gap-3 rounded-3xl border border-gray-200/80 bg-gradient-to-l from-gray-50 via-white to-gray-100 p-6 sm:p-8 shadow-xs">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-black text-white">
          <UserIcon className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-vazir text-[22px] sm:text-[26px] font-bold text-gray-900">
            مشخصات حساب کاربری
          </h1>
          <p className="font-vazir text-[13px] text-gray-500">
            اطلاعات فردی و امنیتی حساب خود را مدیریت کنید
          </p>
        </div>
      </div>

      {/* Form Card */}
      <form
        onSubmit={handleUpdate}
        className="rounded-3xl border border-gray-200/80 bg-white p-6 sm:p-8 shadow-xs font-vazir"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="firstname"
              className="text-[13px] font-semibold text-gray-700"
            >
              نام
            </label>
            <input
              type="text"
              id="firstname"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-[14px] text-gray-900 focus:border-black focus:bg-white focus:outline-none transition"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="lastname"
              className="text-[13px] font-semibold text-gray-700"
            >
              نام خانوادگی
            </label>
            <input
              type="text"
              id="lastname"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-[14px] text-gray-900 focus:border-black focus:bg-white focus:outline-none transition"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="email"
              className="text-[13px] font-semibold text-gray-700"
            >
              ایمیل
            </label>
            <input
              type="email"
              id="email"
              dir="ltr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-left text-[14px] text-gray-900 focus:border-black focus:bg-white focus:outline-none transition"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="phone"
              className="text-[13px] font-semibold text-gray-700"
            >
              شماره موبایل
            </label>
            <input
              type="text"
              id="phone"
              dir="ltr"
              placeholder="09123456789"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-left text-[14px] text-gray-900 focus:border-black focus:bg-white focus:outline-none transition"
            />
          </div>

          <div className="sm:col-span-2 flex flex-col gap-1.5">
            <label
              htmlFor="password"
              className="text-[13px] font-semibold text-gray-700"
            >
              رمز عبور جدید (اختیاری)
            </label>
            <input
              type="password"
              id="password"
              dir="ltr"
              value={password}
              placeholder="در صورت نیاز به تغییر رمز، رمز جدید را وارد کنید"
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-left text-[14px] text-gray-900 focus:border-black focus:bg-white focus:outline-none transition"
            />
          </div>
        </div>

        <div className="mt-6 flex justify-end border-t border-gray-100 pt-5">
          <button
            type="submit"
            disabled={!isChanged || loading}
            className="inline-flex items-center gap-2 rounded-xl bg-black px-6 py-3 font-vazir text-[14px] font-bold text-white shadow-sm transition hover:bg-neutral-800 disabled:opacity-40 cursor-pointer"
          >
            <Save className="h-4 w-4" />
            <span>{loading ? "در حال ذخیره..." : "ذخیره تغییرات"}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default Profile;
