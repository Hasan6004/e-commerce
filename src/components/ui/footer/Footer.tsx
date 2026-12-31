"use client";

import React, { useState } from "react";
import Input from "../input/Input";
import { FaInstagram, FaTelegram, FaRegCopyright } from "react-icons/fa6";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import toast from "react-hot-toast";
import axios from "axios";

const Footer = () => {
  const pathname = usePathname();
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const hideFooter =
    pathname?.startsWith("/account") ||
    pathname?.startsWith("/auth") ||
    pathname?.startsWith("/profile") ||
    pathname?.startsWith("/addresses") ||
    pathname?.startsWith("/checkout") ||
    pathname?.startsWith("/orders") ||
    pathname?.startsWith("/paymentConfirm") ||
    pathname?.startsWith("/favorites") ||
    pathname?.startsWith("/adminPanel");

  const handleNewsletterSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newsletterEmail.trim())) {
      toast.error("لطفا یک ایمیل معتبر وارد کنید", {
        className: "font-vazir text-[14px] mt-10",
      });
      return;
    }
    setSubmitting(true);
    try {
      await axios.post("/api/newsletter", { email: newsletterEmail.trim() });
      toast.success("ایمیل شما با موفقیت در خبرنامه ثبت شد", {
        className: "font-vazir text-[14px] mt-10",
      });
      setNewsletterEmail("");
    } catch (error) {
      const msg = axios.isAxiosError(error)
        ? error.response?.data?.error || "خطا در ثبت ایمیل"
        : "خطا در ثبت ایمیل";
      toast.error(msg, {
        className: "font-vazir text-[14px] mt-10",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return hideFooter ? null : (
    <footer className="w-full border-t border-gray-200 bg-gray-50/70 pt-10 pb-8 px-5 sm:px-10 font-vazir">
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 text-center md:text-right" dir="rtl">
          {/* Brand Column */}
          <div className="flex flex-col items-center md:items-start gap-3">
            <Image
              width={64}
              height={64}
              src="/images/zoodbuy_logo.png"
              alt="لوگوی زودبای"
              className="w-[64px] h-[64px] object-contain dark:invert dark:brightness-110 transition"
            />
            <p className="font-bold text-[16px] text-gray-900">
              فروشگاه اینترنتی زودبای
            </p>
            <p className="text-[13px] text-gray-500">
              خرید سریع، امن و مطمئن از بهترین برندها
            </p>
            <div className="flex items-center gap-3 pt-1 text-gray-700">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="اینستاگرام زودبای"
                title="اینستاگرام"
                className="p-1.5 rounded-lg hover:bg-gray-200/70 hover:text-black transition"
              >
                <FaInstagram className="w-5 h-5" />
              </a>
              <a
                href="https://t.me"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="تلگرام زودبای"
                title="تلگرام"
                className="p-1.5 rounded-lg hover:bg-gray-200/70 hover:text-black transition"
              >
                <FaTelegram className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="flex flex-col items-center md:items-start gap-3">
            <h3 className="font-bold text-[16px] text-gray-900">دسترسی سریع</h3>
            <Link href="/FAQ" className="text-[14px] text-gray-600 hover:text-black transition">
              سوالات متداول
            </Link>
            <Link href="/rules" className="text-[14px] text-gray-600 hover:text-black transition">
              قوانین و مقررات
            </Link>
            <Link href="/contact" className="text-[14px] text-gray-600 hover:text-black transition">
              تماس با ما
            </Link>
            <Link href="/about" className="text-[14px] text-gray-600 hover:text-black transition">
              درباره ما
            </Link>
          </div>

          {/* Customer Service */}
          <div className="flex flex-col items-center md:items-start gap-3">
            <h3 className="font-bold text-[16px] text-gray-900">خدمات مشتری</h3>
            <Link href="/tracking" className="text-[14px] text-gray-600 hover:text-black transition">
              پیگیری سفارش
            </Link>
            <Link href="/shipping" className="text-[14px] text-gray-600 hover:text-black transition">
              شرایط ارسال
            </Link>
            <Link href="/return" className="text-[14px] text-gray-600 hover:text-black transition">
              بازگشت کالا
            </Link>
            <Link href="/support" className="text-[14px] text-gray-600 hover:text-black transition">
              پشتیبانی آنلاین
            </Link>
          </div>

          {/* Newsletter */}
          <div className="flex flex-col items-center md:items-start gap-3">
            <h3 className="font-bold text-[16px] text-gray-900">
              عضویت در خبرنامه
            </h3>
            <p className="text-[13px] text-gray-500">
              از تخفیف‌های ویژه و محصولات جدید مطلع شوید
            </p>
            <form
              onSubmit={handleNewsletterSubmit}
              className="flex w-full max-w-[280px] flex-col gap-2.5"
            >
              <label htmlFor="newsletter-email" className="sr-only">
                ایمیل برای عضویت در خبرنامه
              </label>
              <Input
                type="email"
                id="newsletter-email"
                dir="ltr"
                placeholder="example@email.com"
                className="text-left bg-white"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
              />
              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-black py-2.5 text-[14px] font-bold text-white transition hover:bg-neutral-800 disabled:opacity-50 cursor-pointer"
              >
                {submitting ? "در حال ثبت..." : "ثبت ایمیل"}
              </button>
            </form>
          </div>
        </div>

        <div className="border-t border-gray-200 mt-10 pt-6 flex items-center justify-center gap-2 text-[13px] text-gray-500">
          <FaRegCopyright className="w-4 h-4" />
          <p>۲۰۲۵ - زودبای - تمامی حقوق محفوظ است</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
