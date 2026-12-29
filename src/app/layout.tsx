import type { Metadata } from "next";
import "@/app/globals.css";
import Navbar from "@/components/ui/navbar/Navbar";
import Footer from "@/components/ui/footer/Footer";
import { Providers } from "./Providers";
import { Toaster } from "react-hot-toast";
import AuthInitializer from "./AuthInitializes";

export const metadata: Metadata = {
  title: "ZoodBuy",
  description: "فروشگاه اینترنتی زودبای",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa">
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
