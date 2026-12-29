<div align="center">

# ZoodBuy — فروشگاه اینترنتی زودبای

**Full-Stack RTL E-Commerce Platform & Admin Panel built with Next.js 15, TypeScript, Redux Toolkit, Tailwind CSS v4, and Supabase**

[English](#-english) • [فارسی](#-فارسی)

</div>

---

## 🇬🇧 English

### Overview

**ZoodBuy (زودبای)** is a modern, full-stack Persian (`RTL`) e-commerce web application built with **Next.js 15 (App Router)** and **Supabase (PostgreSQL)**. It includes a complete customer storefront, authentication and role-based access control, server-validated checkout with discount coupons and stock management, user reviews, printable invoices, light/dark navy theme switching, and a comprehensive admin dashboard.

---

### Key Features

#### Storefront & Customer Experience
- **Modern RTL UI & Deep Navy Dark Mode**: Responsive design tailored for Persian (`Vazir` font) with persistent light/dark theme toggle and mobile bottom navigation.
- **Product Discovery & Filtering**: Search bar, category pages (`موبایل`, `لپ تاپ`, `کتاب`, `لوازم دیجیتال`, `پوشاک`, `کفش`, `لوازم خانگی`, `لوازم تحریر`), brand/price/availability/attribute filters, and sorting (most expensive, cheapest, highest discount).
- **Product Details, Favorites & Reviews**: Tabbed specifications, wishlist management (`/favorites`), and authenticated 1–5 star product ratings & reviews persisted in Supabase.
- **Per-User Cart, Coupons & Checkout**:
  - User-scoped persistent cart synchronized with authentication state.
  - Coupon validation (`POST /api/coupons/validate`) and server-side discount/price calculation.
  - Saved shipping addresses CRUD (`/addresses`) and order confirmation page with one-click tracking code copy (`/paymentConfirm`).
- **Order History & Printable Invoices**: Tabbed order tracking (`/orders`) with Jalali date formatting and print-ready invoices (`@media print`).
- **Skeleton Loaders**: Route-specific loading skeletons for product grids, single-product pages, tables, and the admin dashboard.

#### Admin Panel (`/adminPanel`)
- **Live Analytics Dashboard**: Real-time KPI cards (total sales, order count, total stock, average order value) and 12-month Jalali sales & order chart powered by Supabase orders (`Recharts`).
- **Order Management**: Pagination, status filtering, Persian/Latin order number search, Jalali date picker filtering, printable order invoices, and **automatic inventory restoration** when an order is cancelled (`لغو شده`).
- **Product Management**: Multi-step modal for creating, editing, activating/deactivating, and deleting products with input validation.
- **User Management**: Searchable user directory with admin/customer role toggling (self-demotion protection included).

#### Security & Architecture
- **HTTP-Only JWT Authentication**: Signed tokens stored in `httpOnly`, `sameSite: "lax"` cookies (`secure` in production), verified on Edge Middleware (`jose`) and server routes (`jsonwebtoken` + `bcrypt`).
- **Server-Side Authority**: Order totals, product discounts, coupon discounts, and inventory checks/updates are computed strictly on the server—client prices are never trusted.
- **Input Validation & Hardening**: Zod validation on auth/profile/review endpoints, UUID format checks, safe image URL checks, user-enumeration protection on login, open-redirect prevention on `?redirect=`, and HTTP security headers in `next.config.ts`.

---

### Tech Stack

| Layer | Technologies |
|---|---|
| **Framework** | Next.js `15.4.11` (App Router), React `19.1.10`, TypeScript `5` |
| **Styling & UI** | Tailwind CSS `v4`, Framer Motion, Lucide React, React Icons, React Hot Toast |
| **State Management** | Redux Toolkit `2.9.0`, React Redux `9.2.0` |
| **Database & Backend** | Supabase (`@supabase/supabase-js`), Next.js Route Handlers |
| **Validation & Forms** | Zod `v4`, React Hook Form, `@hookform/resolvers` |
| **Auth & Security** | `bcrypt`, `jsonwebtoken`, `jose` |
| **Charts & Dates** | `recharts`, `react-multi-date-picker`, `moment-jalaali` |

---

### Demo Accounts & Test Coupons

The login page (`/auth/login`) provides one-click **Demo Login** buttons, or you can sign in manually:

| Role | Email | Password |
|---|---|---|
| **Admin** | `admin@test.com` | `123456` |
| **Customer** | `user@test.com` | `123456` |

**Test Coupon Codes** (Cart / Checkout):
- `ZOOD10` — 10% off (up to 1,500,000 Toman)
- `WELCOME20` — 20% off (up to 2,000,000 Toman, min order 500,000 Toman)
- `VIP500` — 500,000 Toman off (min order 3,000,000 Toman)

---

### Project Structure

```text
src/
├── middleware.ts                  # Edge route protection & role checks
├── app/
│   ├── (front)/                   # Storefront, auth, cart & protected routes
│   │   ├── (protected)/           # Account, addresses, orders, checkout, adminPanel
│   │   ├── auth/                  # Login & multi-step signup
│   │   ├── products/              # Product catalog, filters, details & discounts
│   │   └── ...                    # Home, categories, info & support pages
│   └── api/                       # REST API endpoints (auth, products, orders, reviews, coupons, admin)
├── components/                    # Reusable UI (Navbar, Footer, Hero, Carousel, Invoice, Skeletons, Theme)
├── lib/                           # Supabase clients, auth helpers, queries/mutations, Redux store & utils
└── types/                         # TypeScript interfaces & filter schemas
```

---

### Getting Started

#### 1. Clone & Install
```bash
git clone <your-repo-url>
cd e-commerce
npm install
```

#### 2. Environment Variables
Create a `.env` (or `.env.local`) file in the project root:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
TOKEN_SECRET=your_strong_random_jwt_secret
```

#### 3. Run Locally
```bash
npm run dev      # Start development server (http://localhost:3000)
npm run build    # Create production build
npm run start    # Start production server
npm run lint     # Run ESLint
```

---

### Deployment (Vercel + Supabase)
1. Push the repository to GitHub (ensure `.env` is ignored).
2. Import the repository into **Vercel** and add the 4 environment variables above.
3. Enable **Row Level Security (RLS)** on your Supabase tables (`users`, `products`, `orders`, `order_items`, `addresses`, `favorites`) so public `ANON_KEY` access stays restricted while server API routes operate via `SUPABASE_SERVICE_ROLE_KEY`.

---

## 🇮🇷 فارسی

<div dir="rtl">

### معرفی پروژه

**زودبای (ZoodBuy)** یک فروشگاه اینترنتی فول‌استک و راست‌به‌چپ (`RTL`) است که با **Next.js 15 (App Router)**، **TypeScript**، **Redux Toolkit**، **Tailwind CSS v4** و **Supabase (PostgreSQL)** پیاده‌سازی شده است. این پروژه شامل بخش کامل فروشگاهی، احراز هویت و کنترل دسترسی مبتنی بر نقش، سبد خرید و تسویه‌حساب با کد تخفیف و محاسبه امن قیمت در سرور، ثبت دیدگاه و امتیاز، فاکتور قابل چاپ، تم تیره سرمه‌ای (Dark Mode) و پنل مدیریت پیشرفته است.

---

### امکانات کلیدی

#### بخش فروشگاه و تجربه کاربری
- **طراحی مدرن RTL و تم سرمه‌ای تیره (Dark Mode)**: رابط کاربری واکنش‌گرا با فونت `Vazir`، دکمه تغییر تم روشن/تیره و نوار ناوبری پایین صفحه در موبایل.
- **جست‌وجو و فیلتر پیشرفته محصولات**: جست‌وجوی لحظه‌ای در هدر، صفحات دسته‌بندی، فیلتر بر اساس برند، بازه قیمت، موجودی و ویژگی‌های تخصصی هر دسته و مرتب‌سازی (گران‌ترین، ارزان‌ترین، بیشترین تخفیف).
- **صفحه محصول، علاقه‌مندی‌ها و نظرات کاربران**: نمایش مشخصات فنی، افزودن به علاقه‌مندی‌ها (`/favorites`) و ثبت امتیاز ۱ تا ۵ ستاره و دیدگاه برای کاربران لاگین‌شده.
- **سبد خرید اختصاصی هر کاربر، کد تخفیف و تسویه‌حساب**:
  - همگام‌سازی سبد خرید با وضعیت احراز هویت کاربر.
  - اعتبارسنجی کد تخفیف (`POST /api/coupons/validate`) و اعمال تخفیف سمت سرور.
  - مدیریت کامل آدرس‌ها (`/addresses`) و صفحه تایید سفارش همراه با دکمه کپی کد پیگیری (`/paymentConfirm`).
- **تاریخچه سفارش‌ها و فاکتور قابل چاپ**: دسته‌بندی وضعیت سفارش‌ها (`/orders`) با نمایش صحیح تاریخ شمسی و پنجره فاکتور با قابلیت چاپ (`@media print`).
- **اسکلتون لودینگ (Skeleton Loaders)**: اسکلتون متناسب برای لیست محصولات، صفحه تک‌محصول، جداول و داشبورد ادمین.

#### پنل مدیریت (`/adminPanel`)
- **داشبورد تحلیلی زنده**: نمایش شاخص‌های کلیدی (مجموع فروش، تعداد سفارش‌ها، موجودی کل، میانگین سفارش) و نمودار ۱۲ ماهه فروش و سفارش‌ها از داده‌های واقعی دیتابیس (`Recharts`).
- **مدیریت سفارش‌ها**: صفحه‌بندی، فیلتر وضعیت، جست‌وجوی شماره سفارش (اعداد فارسی و انگلیسی)، فیلتر تاریخ با تقویم شمسی، مشاهده فاکتور و **بازگشت خودکار موجودی انبار** هنگام لغو سفارش.
- **مدیریت محصولات**: افزودن، ویرایش، فعال/غیرفعال‌سازی و حذف کالاها همراه با اعتبارسنجی ورودی‌ها.
- **مدیریت کاربران**: جست‌وجوی کاربران و تغییر نقش (`admin` / `customer`) با جلوگیری از تغییر نقش حساب ادمین فعلی.

#### امنیت و معماری
- **احراز هویت امن با کوکی `httpOnly`**: صدور توکن امضاشده با `httpOnly` و `sameSite: "lax"` (و `secure` در محیط پروداکشن) و بررسی دسترسی در Middleware (`jose`) و مسیرهای API.
- **محاسبه امن در سمت سرور**: قیمت نهایی کالاها، تخفیف‌ها، کد تخفیف و بررسی/کسر موجودی انبار مستقیماً سمت سرور محاسبه می‌شوند و به مقادیر ارسالی کلاینت اعتماد نمی‌شود.
- **اعتبارسنجی و سخت‌سازی امنیتی**: اعتبارسنجی Zod، بررسی فرمت UUID و آدرس تصاویر، جلوگیری از User Enumeration در ورود، جلوگیری از Open Redirect در ریدایرکت ورود و تنظیم هدرهای امنیتی HTTP در `next.config.ts`.

---

### تکنولوژی‌های استفاده‌شده

- **فریم‌ورک:** Next.js `15.4.11`، React `19.1.10`، TypeScript `5`
- **استایل و رابط کاربری:** Tailwind CSS `v4`، Framer Motion، Lucide React، React Icons، React Hot Toast
- **مدیریت وضعیت:** Redux Toolkit `2.9.0`، React Redux `9.2.0`
- **پایگاه داده و بک‌اند:** Supabase (`@supabase/supabase-js`)، Next.js Route Handlers
- **اعتبارسنجی و فرم‌ها:** Zod `v4`، React Hook Form
- **امنیت:** `bcrypt`، `jsonwebtoken`، `jose`
- **نمودار و تاریخ شمسی:** `recharts`، `react-multi-date-picker`، `moment-jalaali`

---

### حساب‌های آزمایشی و کدهای تخفیف تست

در صفحه ورود (`/auth/login`) دکمه‌های **ورود سریع** قرار داده شده است، یا می‌توانید مشخصات زیر را وارد کنید:

| نقش | ایمیل | رمز عبور |
|---|---|---|
| **ادمین** | `admin@test.com` | `123456` |
| **مشتری عادی** | `user@test.com` | `123456` |

**کدهای تخفیف قابل تست در سبد خرید:**
- `ZOOD10`: ۱۰٪ تخفیف (تا سقف ۱٬۵۰۰٬۰۰۰ تومان)
- `WELCOME20`: ۲۰٪ تخفیف (تا سقف ۲٬۰۰۰٬۰۰۰ تومان، حداقل خرید ۵۰۰ هزار تومان)
- `VIP500`: ۵۰۰٬۰۰۰ تومان تخفیف (حداقل خرید ۳ میلیون تومان)

---

### راه‌اندازی و اجرا روی سیستم

#### ۱. نصب وابستگی‌ها
<div dir="ltr">

```bash
git clone <your-repo-url>
cd e-commerce
npm install
```

</div>

#### ۲. تنظیم متغیرهای محیطی
یک فایل `.env` یا `.env.local` در ریشه پروژه بسازید:

<div dir="ltr">

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
TOKEN_SECRET=your_strong_random_jwt_secret
```

</div>

#### ۳. دستورات اجرا
<div dir="ltr">

```bash
npm run dev      # اجرای محیط توسعه (http://localhost:3000)
npm run build    # ساخت نسخه نهایی پروداکشن
npm run start    # اجرای سرور پروداکشن
npm run lint     # بررسی کد با ESLint
```

</div>

---

### راهنمای استقرار آنلاین (Vercel + Supabase)
1. پروژه را روی GitHub آپلود کنید (فایل `.env` در `.gitignore` قرار دارد).
2. در پنل **Vercel** پروژه را ایمپورت کرده و ۴ متغیر محیطی بالا را در بخش Environment Variables وارد کنید.
3. در پنل **Supabase** قابلیت **Row Level Security (RLS)** را برای جداول فعال کنید تا دسترسی مستقیم از طریق `ANON_KEY` محدود بماند و عملیات از طریق APIهای سمت سرور انجام شود.

</div>
