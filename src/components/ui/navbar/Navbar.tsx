"use client";

import Link from "next/link";
import { IoPersonOutline, IoSearchOutline } from "react-icons/io5";
import { GrCart } from "react-icons/gr";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/ui/theme/ThemeProvider";
import {
  MdOutlineKeyboardArrowDown,
  MdOutlineKeyboardArrowLeft,
} from "react-icons/md";
import { mobileLinks } from "@/lib/constants/mobileLinks";
import { categories } from "@/lib/constants/categories";
import { Fragment, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { accountLinks } from "@/lib/constants/accountLinks";
import Image from "next/image";
import { AppDispatch, RootState } from "@/lib/redux/store";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "@/lib/redux/slices/userSlice";

const protectedPrefixes = [
  "/adminPanel",
  "/profile",
  "/orders",
  "/checkout",
  "/addresses",
  "/paymentConfirm",
  "/account",
  "/favorites",
];

const Navbar = () => {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();

  const { user, isAuthenticated, authchecked } = useSelector(
    (state: RootState) => state.user,
  );

  const [toggleAccountLinks, setToggleAccountLinks] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const accountLinksRef = useRef<HTMLDivElement>(null);

  const cartItems = useSelector((state: RootState) => state.cart);
  const cartCount = isAuthenticated ? cartItems.length : 0;

  const handleSearch = () => {
    const trimmed = searchQuery.trim();
    if (trimmed) {
      router.push(`/products?search=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/products");
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        accountLinksRef.current &&
        !accountLinksRef.current.contains(event.target as Node)
      ) {
        setToggleAccountLinks(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const pathname = usePathname();
  const showNavbar = !pathname?.startsWith("/auth");
  const navLinkClass = (isActive: boolean) =>
    `transition ${isActive ? "font-bold text-black" : "hover:text-black font-medium"}`;

  const handleLogout = async () => {
    setToggleAccountLinks(false);
    try {
      await dispatch(logout()).unwrap();
      if (protectedPrefixes.some((prefix) => pathname?.startsWith(prefix))) {
        router.replace("/home");
      }
    } catch {
      // Logout failure is stored in Redux error state
    }
  };
  return !showNavbar ? null : (
    <>
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-gray-200/80">
      <nav className="mx-auto max-w-7xl px-4 sm:px-8 py-3.5">
        <div className="flex flex-row justify-between items-center gap-4 relative">
          {/* Left actions (Theme, Cart, Account, Search) */}
          <div className="flex-6 md:flex-[1.7] lg:flex-[2] flex items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "تغییر به حالت روشن" : "تغییر به حالت شب"}
              title={theme === "dark" ? "حالت روشن" : "حالت شب"}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gray-200 bg-gray-50 hover:bg-gray-100 text-gray-800 transition cursor-pointer"
            >
              {theme === "dark" ? (
                <Sun className="h-[18px] w-[18px]" />
              ) : (
                <Moon className="h-[18px] w-[18px]" />
              )}
            </button>

            <Link
              href="/cart"
              className="hidden md:inline-flex relative items-center justify-center h-10 w-10 rounded-xl border border-gray-200 bg-gray-50 hover:bg-gray-100 text-gray-800 transition"
            >
              <GrCart className="w-[18px] h-[18px]" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-black px-1 font-vazir text-[11px] font-bold text-white">
                  {cartCount}
                </span>
              )}
            </Link>

            <div ref={accountLinksRef} className="hidden md:block relative">
              {!authchecked ? null : isAuthenticated ? (
                <>
                  <button
                    type="button"
                    disabled={!authchecked}
                    onClick={() => setToggleAccountLinks(!toggleAccountLinks)}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 bg-gray-50 hover:bg-gray-100 text-gray-800 transition cursor-pointer"
                  >
                    <IoPersonOutline className="w-[18px] h-[18px]" />
                  </button>
                  {toggleAccountLinks && (
                    <div className="absolute top-full left-0 mt-2 bg-white shadow-xl border border-gray-200/90 rounded-2xl min-w-[200px] z-50 overflow-hidden">
                      <ul className="flex flex-col font-vazir text-[14px]">
                        <Link
                          href={"/profile"}
                          onClick={() => setToggleAccountLinks(false)}
                        >
                          <div className="flex flex-row justify-between items-center px-4 py-3 hover:bg-gray-50 border-b border-gray-100">
                            <MdOutlineKeyboardArrowLeft className="text-gray-400" />
                            <p className="font-bold text-gray-900">
                              {user?.firstName} {user?.lastName}
                            </p>
                          </div>
                        </Link>
                        {accountLinks.map((item, index) => {
                          if (item.name === "logout") {
                            return (
                              <Fragment key={item.name}>
                                <div
                                  className="flex flex-row justify-end items-center gap-3 px-4 py-3 cursor-pointer text-red-600 hover:bg-red-50 transition"
                                  onClick={handleLogout}
                                >
                                  <p>{item.text}</p>
                                  <item.icon className="w-[18px] h-[18px]" />
                                </div>
                              </Fragment>
                            );
                          } else {
                            return (
                              <Link href={item.href!} key={item.name}>
                                <div
                                  className="flex flex-row justify-end items-center cursor-pointer gap-3 px-4 py-3 text-gray-700 hover:bg-gray-50 transition"
                                  onClick={() => setToggleAccountLinks(false)}
                                >
                                  <p>{item.text}</p>
                                  <item.icon className="w-[18px] h-[18px]" />
                                </div>
                                {index !== accountLinks.length - 1 && (
                                  <div className="h-[1px] w-[90%] bg-gray-100 mx-auto" />
                                )}
                              </Link>
                            );
                          }
                        })}
                      </ul>
                    </div>
                  )}
                </>
              ) : (
                <Link
                  href="/auth/login"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 bg-gray-50 hover:bg-gray-100 text-gray-800 transition"
                >
                  <IoPersonOutline className="w-[18px] h-[18px]" />
                </Link>
              )}
            </div>

            <div className="relative w-full max-w-[400px] lg:min-w-[260px]">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleSearch();
                  }
                }}
                className="w-full rounded-xl border border-gray-200 bg-gray-50 pl-9 pr-3.5 py-2 text-right font-vazir text-[13px] sm:text-[14px] text-gray-900 placeholder:text-gray-400 focus:border-black focus:bg-white focus:outline-none transition"
                placeholder="جست‌وجوی محصول..."
              />
              <IoSearchOutline
                onClick={handleSearch}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 cursor-pointer hover:text-black w-[18px] h-[18px]"
              />
            </div>
          </div>

          {/* Center Nav Links */}
          <ul className="hidden md:flex flex-row justify-center items-center lg:gap-6 gap-3.5 flex-[2.1] lg:flex-[2] font-vazir text-[15px] text-gray-700">
            {isAuthenticated && user?.role === "customer" && (
              <li className={navLinkClass(Boolean(pathname?.startsWith("/orders")))}>
                <Link href={"/orders"}>سفارشات</Link>
              </li>
            )}

            {!isAuthenticated && (
              <li className={navLinkClass(pathname === "/contact")}>
                <Link href={"/contact"}>تماس با ما</Link>
              </li>
            )}

            <li className={navLinkClass(pathname === "/about")}>
              <Link href={"/about"}>درباره</Link>
            </li>

            {user?.role === "admin" && (
              <li className={navLinkClass(Boolean(pathname?.startsWith("/adminPanel")))}>
                <Link href={"/adminPanel/dashboard"}>پنل ادمین</Link>
              </li>
            )}

            <li className="flex flex-col items-center justify-center cursor-pointer relative group">
              <div
                className={`flex flex-row justify-center items-center gap-0.5 py-1 ${navLinkClass(
                  Boolean(pathname?.startsWith("/category")),
                )}`}
              >
                <MdOutlineKeyboardArrowDown />
                <span>دسته‌بندی</span>
              </div>
              <ul className="absolute right-0 top-full bg-white shadow-xl border border-gray-200/90 rounded-2xl min-w-[190px] z-50 hidden group-hover:block overflow-hidden py-1">
                {categories.map((cat, i) => (
                  <Link
                    key={i}
                    href={`/category/${encodeURIComponent(cat.enCategory)}`}
                  >
                    <li className="px-4 py-2.5 hover:bg-gray-50 text-right text-gray-700 hover:text-black cursor-pointer font-vazir text-[14px] transition">
                      {cat.category}
                    </li>
                  </Link>
                ))}
              </ul>
            </li>

            <li className={navLinkClass(pathname === "/home" || pathname === "/")}>
              <Link href={"/home"}>خانه</Link>
            </li>
          </ul>

          {/* Right Brand Logo */}
          <div className="flex-1 md:flex-[0.6] flex items-center justify-end">
            <Link href="/home" className="flex items-center gap-2">
              <Image
                width={52}
                height={52}
                src="/images/zoodbuy_logo.png"
                alt="ZoodBuy"
                className="w-[46px] h-[46px] lg:w-[54px] lg:h-[54px] object-contain cursor-pointer dark:invert dark:brightness-110 transition"
              />
            </Link>
          </div>
        </div>
      </nav>
    </header>

      {/* Mobile Bottom Nav */}
      {!pathname?.startsWith("/adminPanel") && (
        <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 flex flex-row justify-between items-center bg-white/95 backdrop-blur-md border-t border-gray-200 py-2 px-1 shadow-lg">
          {mobileLinks.map((item) => {
            const isActive =
              isAuthenticated && item.name === "account"
                ? pathname === "/account"
                : pathname === item.href;
            if (item.name === "adminPanel" && user?.role !== "admin")
              return null;
            return (
              <ul key={item.href} className="cursor-pointer flex-1">
                <Link
                  href={
                    item.name === "account" && isAuthenticated
                      ? "/account"
                      : item.href
                  }
                  className={`font-vazir ${
                    isActive ? "font-bold text-black" : "text-gray-500"
                  } text-[12px] flex flex-col items-center justify-center gap-1`}
                >
                  <item.icon className="w-[22px] h-[22px]" />
                  <span>{item.text}</span>
                </Link>
              </ul>
            );
          })}
        </div>
      )}
    </>
  );
};

export default Navbar;
