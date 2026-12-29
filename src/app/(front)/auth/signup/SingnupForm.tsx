"use client";

import Input from "@/components/ui/input/Input";
import Label from "@/components/ui/label/Label";
import Link from "next/link";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { FormData, schema } from "./validation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import StepIndicator from "./StepIndicator";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
import { ArrowLeft, ArrowRight, UserPlus } from "lucide-react";
import axios from "axios";

const SingnupForm = () => {
  const [step, setStep] = useState<1 | 2>(1);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    trigger,
    formState: { errors, isSubmitting, isSubmitted },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    mode: "onTouched",
  });

  const nextStep = async () => {
    const valid = await trigger(["firstname", "lastname"]);
    if (valid) {
      setStep(2);
    }
  };

  const handleSignupSubmit = async (data: FormData) => {
    const newUser = {
      firstName: data.firstname,
      lastName: data.lastname,
      email: data.email,
      password: data.password,
    };
    try {
      const res = await axios.post("/api/auth/signup", newUser);

      if (res.data.success) {
        toast.success("ثبت نام با موفقیت انجام شد", {
          className: "font-vazir text-[14px] mt-10",
        });
      }
      router.push("/auth/login");
    } catch (error: unknown) {
      const message = axios.isAxiosError(error)
        ? error.response?.data?.error || "خطا در ثبت نام"
        : "خطا در ثبت نام";
      toast.error(message, {
        className: "font-vazir text-[14px] mt-10",
      });
    }
  };

  return (
    <form
      onSubmit={handleSubmit(handleSignupSubmit)}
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

      <StepIndicator step={step} isSubmitted={isSubmitted} />

      <div className="text-center space-y-1">
        <h1 className="font-vazir text-[24px] font-bold text-gray-900">
          ایجاد حساب کاربری
        </h1>
        <p className="font-vazir text-[13px] text-gray-500">
          {step === 1
            ? "مرحله ۱ از ۲: مشخصات فردی"
            : "مرحله ۲ از ۲: اطلاعات ورود"}
        </p>
      </div>

      <AnimatePresence mode="wait">
        {step === 1 ? (
          <motion.div
            key="step1"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.25 }}
            className="flex flex-col gap-4"
          >
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="name" content="نام" />
              <Input
                type="text"
                id="name"
                placeholder="نام خود را وارد کنید"
                {...register("firstname")}
                error={errors.firstname}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="lastname" content="نام خانوادگی" />
              <Input
                type="text"
                id="lastname"
                placeholder="نام خانوادگی خود را وارد کنید"
                {...register("lastname")}
                error={errors.lastname}
              />
            </div>

            <button
              type="button"
              onClick={nextStep}
              className="mt-2 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-black py-3 font-vazir text-[15px] font-bold text-white shadow-sm transition hover:bg-neutral-800 cursor-pointer"
            >
              <span>ادامه</span>
              <ArrowLeft className="h-4 w-4" />
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="step2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.25 }}
            className="flex flex-col gap-4"
          >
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
                placeholder="حداقل ۶ کاراکتر"
                className="text-left"
                {...register("password")}
                error={errors.password}
              />
            </div>

            <div className="mt-2 flex items-center gap-3">
              <button
                type="button"
                className="rounded-xl border border-gray-300 bg-white px-5 py-3 font-vazir text-[14px] font-medium text-gray-700 transition hover:bg-gray-100 cursor-pointer"
                onClick={() => setStep(1)}
              >
                بازگشت
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-black py-3 font-vazir text-[15px] font-bold text-white shadow-sm transition hover:bg-neutral-800 disabled:opacity-50 cursor-pointer"
              >
                <UserPlus className="h-4 w-4" />
                <span>{isSubmitting ? "در حال ثبت‌نام..." : "ثبت‌نام"}</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="border-t border-gray-100 pt-4 text-center">
        <Link
          href="/auth/login"
          className="font-vazir text-[13px] text-gray-600 hover:text-black transition"
        >
          از قبل حساب دارید؟{" "}
          <span className="font-bold text-black underline underline-offset-4">
            وارد شوید
          </span>
        </Link>
      </div>
    </form>
  );
};

export default SingnupForm;
