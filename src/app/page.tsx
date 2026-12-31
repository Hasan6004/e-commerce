import type { Metadata } from "next";
import MyHome from "./(front)/home/page";

export const metadata: Metadata = {
  title: "ZoodBuy | فروشگاه اینترنتی زودبای",
  description:
    "خرید آنلاین کالاهای دیجیتال، موبایل، لپ‌تاپ، پوشاک، کفش و لوازم خانگی با ضمانت اصالت و ارسال سریع در زودبای.",
  alternates: {
    canonical: "/",
  },
};

export const dynamic = "force-dynamic";

export default function Home() {
  return <MyHome />;
}
