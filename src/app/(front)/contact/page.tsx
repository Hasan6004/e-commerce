"use client";

import axios from "axios";
import { Clock, Mail, MapPin, Phone, Send } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !subject.trim() || !message.trim()) {
      toast.error("لطفا تمامی فیلدها را پر کنید", {
        className: "font-vazir text-[14px] mt-10",
      });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      toast.error("لطفا یک ایمیل معتبر وارد کنید", {
        className: "font-vazir text-[14px] mt-10",
      });
      return;
    }

    setSubmitting(true);
    try {
      await axios.post("/api/contact", {
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim(),
        message: message.trim(),
      });
      toast.success("پیام شما با موفقیت ثبت شد", {
        className: "font-vazir text-[14px] mt-10",
      });
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch (error) {
      const msg = axios.isAxiosError(error)
        ? error.response?.data?.error || "خطا در ارسال پیام"
        : "خطا در ارسال پیام";
      toast.error(msg, { className: "font-vazir text-[14px] mt-10" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-5 sm:px-10 py-8 pb-20 font-vazir" dir="rtl">
      <section className="mb-10 rounded-3xl border border-gray-200/80 bg-gradient-to-l from-gray-50 via-white to-gray-100 p-8 sm:p-10 text-center shadow-xs">
        <h1 className="text-[26px] sm:text-[34px] font-bold text-gray-900 mb-3">
          ارتباط با زودبای
        </h1>
        <p className="max-w-2xl mx-auto text-[14px] sm:text-[16px] text-gray-600 leading-relaxed">
          اگر سوالی دارید، نیاز به راهنمایی دارید یا قصد همکاری با ما را دارید،
          از طریق راه‌های زیر با تیم زودبای در ارتباط باشید.
        </p>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-10">
        {/* Contact Info Cards */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-900">
              <Mail className="h-5 w-5" />
            </div>
            <div className="space-y-1 text-[14px]">
              <h2 className="font-bold text-gray-900">ایمیل‌های رسمی</h2>
              <p className="text-gray-600">پشتیبانی: support@zoodbuy.com</p>
              <p className="text-gray-600">همکاری‌ها: business@zoodbuy.com</p>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-900">
              <Phone className="h-5 w-5" />
            </div>
            <div className="space-y-1 text-[14px]">
              <h2 className="font-bold text-gray-900">تلفن تماس</h2>
              <p className="text-gray-600">۰۲۱-۱۲۳۴۵۶۷۸</p>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-900">
              <MapPin className="h-5 w-5" />
            </div>
            <div className="space-y-1 text-[14px]">
              <h2 className="font-bold text-gray-900">نشانی دفتر مرکزی</h2>
              <p className="text-gray-600">تهران، خیابان نمونه، پلاک ۱۲۳</p>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-900">
              <Clock className="h-5 w-5" />
            </div>
            <div className="space-y-1 text-[14px]">
              <h2 className="font-bold text-gray-900">ساعات پاسخگویی</h2>
              <p className="text-gray-600">تلفنی: شنبه تا پنج‌شنبه، ۹ تا ۱۸</p>
              <p className="text-gray-600">ایمیل: همه‌روزه ۲۴ ساعته</p>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-7 rounded-3xl border border-gray-200/80 bg-white p-6 sm:p-8 shadow-xs">
          <h2 className="text-[20px] font-bold text-gray-900 mb-5">
            فرم تماس سریع
          </h2>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="contact-name" className="sr-only">
                  نام و نام خانوادگی
                </label>
                <input
                  id="contact-name"
                  type="text"
                  placeholder="نام و نام خانوادگی"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-[14px] text-gray-900 placeholder-gray-400 focus:border-black focus:bg-white focus:outline-none transition"
                />
              </div>
              <div>
                <label htmlFor="contact-email" className="sr-only">
                  ایمیل
                </label>
                <input
                  id="contact-email"
                  type="email"
                  placeholder="ایمیل"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-[14px] text-gray-900 placeholder-gray-400 focus:border-black focus:bg-white focus:outline-none transition"
                />
              </div>
            </div>
            <div>
              <label htmlFor="contact-subject" className="sr-only">
                موضوع پیام
              </label>
              <input
                id="contact-subject"
                type="text"
                placeholder="موضوع پیام"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-[14px] text-gray-900 placeholder-gray-400 focus:border-black focus:bg-white focus:outline-none transition"
              />
            </div>
            <div>
              <label htmlFor="contact-message" className="sr-only">
                متن پیام شما
              </label>
              <textarea
                id="contact-message"
                placeholder="متن پیام شما..."
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-[14px] text-gray-900 placeholder-gray-400 focus:border-black focus:bg-white focus:outline-none transition resize-none"
              ></textarea>
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-black py-3 text-[15px] font-bold text-white shadow-sm transition hover:bg-neutral-800 disabled:opacity-50 cursor-pointer"
            >
              <Send className="h-4 w-4" />
              <span>{submitting ? "در حال ارسال..." : "ارسال پیام"}</span>
            </button>
          </form>
        </div>
      </section>

      {/* Map */}
      <section className="rounded-3xl border border-gray-200/80 bg-white p-6 shadow-xs">
        <h2 className="text-[18px] font-bold text-gray-900 mb-4">
          موقعیت ما روی نقشه
        </h2>
        <div className="w-full h-72 rounded-2xl overflow-hidden border border-gray-200">
          <iframe
            title="موقعیت فروشگاه اینترنتی زودبای روی نقشه تهران"
            src="https://maps.google.com/maps?q=Tehran&t=&z=13&ie=UTF8&iwloc=&output=embed"
            width="100%"
            height="100%"
            loading="lazy"
            className="border-0"
          ></iframe>
        </div>
      </section>
    </div>
  );
}
