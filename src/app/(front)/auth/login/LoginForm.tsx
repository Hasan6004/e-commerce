"use client";

import Input from "@/components/ui/input/Input";
import Label from "@/components/ui/label/Label";
import { useForm } from "react-hook-form";
import { LoginFormData, loginSchema } from "./validation";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import Image from "next/image";
import toast from "react-hot-toast";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, LogIn, ShieldCheck, UserCheck } from "lucide-react";
import { useState } from "react";
import { useDispatch } from "react-redux";
import { fetchUser, loginUser } from "@/lib/redux/slices/userSlice";
import { AppDispatch } from "@/lib/redux/store";

const DEMO_LOGIN_ENABLED =
  process.env.NEXT_PUBLIC_ENABLE_DEMO_LOGIN === "true";

const LoginForm = () => {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const searchParams = useSearchParams();

  const [demoLoading, setDemoLoading] = useState<"admin" | "customer" | null>(
    null,
  );

  const handleDemoLogin = async (role: "admin" | "customer") => {
    const creds =
      role === "admin"
        ? { email: "admin@test.com", password: "123456" }
        : { email: "user@test.com", password: "123456" };

    setDemoLoading(role);
    try {
      await dispatch(loginUser(creds)).unwrap();
      await dispatch(fetchUser()).unwrap();
      toast.success("خوش آمدید", {
        className: "font-vazir text-[14px] mt-10",
      });
      const rawRedirect = searchParams.get("redirect");
      const safeRedirect =
        rawRedirect && rawRedirect.startsWith("/") && !rawRedirect.startsWith("//")
          ? rawRedirect
          : role === "admin"
            ? "/adminPanel/dashboard"
            : "/home";
      router.push(safeRedirect);
    } catch (error: unknown) {
      const message =
        typeof error === "string" ? error : "خطا در ورود به حساب";
      toast.error(message, {
        className: "font-vazir text-[14px] mt-10",
      });
    } finally {
      setDemoLoading(null);
    }
  };

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    mode: "onTouched",
  });

  const onSubmitLogin = async (data: LoginFormData) => {
    try {
      await dispatch(
        loginUser({ email: data.email, password: data.password }),
      ).unwrap();

      await dispatch(fetchUser()).unwrap();

      toast.success("خوش آمدید", {
        className: "font-vazir text-[14px] mt-10",
      });
      const rawRedirect = searchParams.get("redirect");
      const safeRedirect =
        rawRedirect && rawRedirect.startsWith("/") && !rawRedirect.startsWith("//")
          ? rawRedirect
          : "/home";
      router.push(safeRedirect);
    } catch (error: unknown) {
      const message =
        typeof error === "string" ? error : "خطا در ورود به حساب";
      toast.error(message, {
        className: "font-vazir text-[14px] mt-10",
      });
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmitLogin)}
      className="flex flex-col gap-6"
      dir="rtl"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <Link
          href="/home"
          className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-gray-50 px-3 py-1.5 font-vazir text-[12px] font-medium text-gray-700 hover:bg-gray-100 transition"
        >
          <ArrowRight className="h-3.5 w-3.5" />
          <span>بازگشت به خانه</span>
        </Link>
        <Image
          src="/images/zoodbuy_logo.png"
          alt="ZoodBuy"
          width={42}
          height={42}
          className="object-contain dark:invert dark:brightness-110"
        />
      </div>

      {/* Heading */}
      <div className="text-center space-y-1">
        <h1 className="font-vazir text-[24px] font-bold text-gray-900">
          ورود به حساب کاربری
        </h1>
        <p className="font-vazir text-[13px] text-gray-500">
          برای ادامه خرید و مدیریت سفارش‌ها وارد شوید
        </p>
      </div>

      {/* Fields */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="email" content="ایمیل" />
          <Input
            type="email"
            id="email"
            dir="ltr"
            placeholder="example@email.com"
            className="text-left"
            {...register("email")}
            error={errors.email}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="password" content="رمز عبور" />
          <Input
            type="password"
            id="password"
            dir="ltr"
            placeholder="••••••••"
            className="text-left"
            {...register("password")}
            error={errors.password}
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={isSubmitting || demoLoading !== null}
        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-black py-3 font-vazir text-[15px] font-bold text-white shadow-sm transition hover:bg-neutral-800 disabled:opacity-50 cursor-pointer"
      >
        <LogIn className="h-4 w-4" />
        <span>{isSubmitting ? "در حال ورود..." : "ورود"}</span>
      </button>

      {/* Demo Portfolio Accounts (only enabled when NEXT_PUBLIC_ENABLE_DEMO_LOGIN=true) */}
      {DEMO_LOGIN_ENABLED && (
        <div className="rounded-2xl border border-gray-200 bg-gray-50/80 p-3.5 space-y-2.5 font-vazir">
          <p className="text-[12px] font-semibold text-gray-600 text-center">
            ورود سریع با حساب آزمایشی (ویژه محیط تست / نمونه‌کار)
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              disabled={isSubmitting || demoLoading !== null}
              onClick={() => handleDemoLogin("customer")}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2 text-[12px] font-semibold text-gray-800 hover:bg-gray-100 disabled:opacity-50 transition cursor-pointer"
            >
              <UserCheck className="h-3.5 w-3.5 text-emerald-600" />
              <span>
                {demoLoading === "customer" ? "در حال ورود..." : "مشتری نمونه"}
              </span>
            </button>
            <button
              type="button"
              disabled={isSubmitting || demoLoading !== null}
              onClick={() => handleDemoLogin("admin")}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2 text-[12px] font-semibold text-gray-800 hover:bg-gray-100 disabled:opacity-50 transition cursor-pointer"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-blue-600" />
              <span>
                {demoLoading === "admin" ? "در حال ورود..." : "ادمین نمونه"}
              </span>
            </button>
          </div>
        </div>
      )}

      <div className="border-t border-gray-100 pt-4 text-center">
        <Link
          href="/auth/signup"
          className="font-vazir text-[13px] text-gray-600 hover:text-black transition"
        >
          حساب کاربری ندارید؟{" "}
          <span className="font-bold text-black underline underline-offset-4">
            ثبت‌نام کنید
          </span>
        </Link>
      </div>
    </form>
  );
};

export default LoginForm;
