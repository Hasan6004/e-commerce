import type { Metadata } from "next";
import "@/app/globals.css";
import Navbar from "@/components/ui/navbar/Navbar";
import Footer from "@/components/ui/footer/Footer";
import { Providers } from "./Providers";
import { Toaster } from "react-hot-toast";
import AuthInitializer from "./AuthInitializes";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://zoodbuy.vercel.app",
  ),
  title: {
    default: "ZoodBuy | فروشگاه اینترنتی زودبای",
    template: "%s | زودبای",
  },
  description: "فروشگاه اینترنتی زودبای — خرید آنلاین کالاهای دیجیتال، پوشاک، کفش و لوازم خانگی",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "fa_IR",
    siteName: "زودبای | ZoodBuy",
    title: "ZoodBuy | فروشگاه اینترنتی زودبای",
    description:
      "فروشگاه اینترنتی زودبای — خرید آنلاین کالاهای دیجیتال، پوشاک، کفش و لوازم خانگی",
  },
};

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem('zoodbuy_theme');
    var isDark = saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches);
    if (isDark) document.documentElement.classList.add('dark');
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="antialiased pb-10">
        <Providers>
          <AuthInitializer />
          <Navbar />
          {children}
          <Toaster position="top-center" />
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
