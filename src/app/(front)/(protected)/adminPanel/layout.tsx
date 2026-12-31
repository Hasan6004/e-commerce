"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useEffect, useState } from "react";
import { ClipboardList, Package } from "lucide-react";
import { MdOutlineDashboard, MdOutlineHome } from "react-icons/md";
import { TbUsersGroup } from "react-icons/tb";

type panelOptions =
  | "داشبورد"
  | "مدیریت سفارش‌ها"
  | "مدیریت محصولات"
  | "مدیریت کاربران"
  | "خانه";

const AdminLayout = ({ children }: { children: React.ReactNode }) => {
  const [showNames, setShowNames] = useState<boolean>(false);
  const pathname = usePathname();
  const [activeOption, setActiveOption] = useState<panelOptions>("داشبورد");

  useEffect(() => {
    if (pathname?.startsWith("/adminPanel/dashboard")) {
      setActiveOption("داشبورد");
    } else if (pathname?.startsWith("/adminPanel/orderManagement")) {
      setActiveOption("مدیریت سفارش‌ها");
    } else if (pathname?.startsWith("/adminPanel/productManagement")) {
      setActiveOption("مدیریت محصولات");
    } else if (pathname?.startsWith("/adminPanel/userManagement")) {
      setActiveOption("مدیریت کاربران");
    }
  }, [pathname]);

  const navItems: {
    href: string;
    label: panelOptions;
    icon: React.ReactNode;
  }[] = [
    {
      href: "/adminPanel/dashboard",
      label: "داشبورد",
      icon: <MdOutlineDashboard className="w-[22px] h-[22px] shrink-0" />,
    },
    {
      href: "/adminPanel/orderManagement",
      label: "مدیریت سفارش‌ها",
      icon: <ClipboardList className="w-[21px] h-[21px] shrink-0" />,
    },
    {
      href: "/adminPanel/productManagement",
      label: "مدیریت محصولات",
      icon: <Package className="w-[21px] h-[21px] shrink-0" />,
    },
    {
      href: "/adminPanel/userManagement",
      label: "مدیریت کاربران",
      icon: <TbUsersGroup className="w-[22px] h-[22px] shrink-0" />,
    },
  ];

  return (
    <div
      className="mx-auto max-w-7xl flex flex-row justify-between px-4 sm:px-8 py-6 gap-6 w-full"
      dir="rtl"
    >
      {/* Desktop Sidebar (Right in RTL) */}
      <aside
        onMouseEnter={() => setShowNames(true)}
        onMouseLeave={() => setShowNames(false)}
        className="hidden md:flex flex-col items-start shrink-0"
      >
        <nav
          aria-label="منوی پنل ادمین"
          className="sticky top-24 flex flex-col gap-2 rounded-3xl border border-gray-200/80 bg-white p-2.5 shadow-xs"
        >
          {navItems.map((item) => {
            const isActive = activeOption === item.label;
            return (
              <Link
                key={item.href}
                href={item.href}
                title={item.label}
                aria-label={item.label}
                onClick={() => setActiveOption(item.label)}
              >
                <div
                  className={`flex flex-row items-center justify-start px-3 py-2.5 rounded-2xl transition-all ${
                    showNames ? "xl:gap-3" : "gap-0"
                  } ${
                    isActive
                      ? "bg-black text-white shadow-xs"
                      : "text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  <div>{item.icon}</div>
                  <p
                    className={`font-vazir text-[14px] font-medium whitespace-nowrap transition-all duration-300 overflow-hidden hidden xl:block ${
                      showNames
                        ? "xl:opacity-100 xl:max-w-[150px] xl:mr-1"
                        : "xl:opacity-0 xl:max-w-0 xl:mr-0"
                    }`}
                  >
                    {item.label}
                  </p>
                </div>
              </Link>
            );
          })}
        </nav>
      </aside>

      <main className="flex-1 min-w-0 mb-16 md:mb-5">{children}</main>

      {/* Mobile Bottom Nav */}
      <div
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-gray-200 bg-white/95 backdrop-blur-md py-2 px-2 shadow-lg"
        dir="rtl"
      >
        <nav className="flex flex-row justify-evenly items-center gap-1 w-full">
          {navItems.slice(0, 2).map((item) => {
            const isActive = activeOption === item.label;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setActiveOption(item.label)}
                className={`p-2.5 rounded-xl transition ${
                  isActive
                    ? "bg-black text-white"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                {item.icon}
              </Link>
            );
          })}

          <Link
            href="/home"
            onClick={() => setActiveOption("خانه")}
            className="p-2.5 rounded-xl text-gray-600 hover:bg-gray-100 transition"
          >
            <MdOutlineHome className="w-[24px] h-[24px]" />
          </Link>

          {navItems.slice(2).map((item) => {
            const isActive = activeOption === item.label;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setActiveOption(item.label)}
                className={`p-2.5 rounded-xl transition ${
                  isActive
                    ? "bg-black text-white"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                {item.icon}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
};

export default AdminLayout;
