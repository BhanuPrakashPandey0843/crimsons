import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, Poppins } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { SplashScreen } from "@/components/splash/splash-screen";
import { BagDrawer } from "@/components/shop/bag-drawer";
import { getShopSettings } from "@/lib/shop/catalog";

// Primary brand face: Bodoni Moda Regular.
const bodoniModa = Bodoni_Moda({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-heading",
  display: "swap",
});

// Secondary brand face: Poppins SemiBold Italic, used for "by lavanya".
const poppins = Poppins({
  subsets: ["latin"],
  weight: "600",
  style: "italic",
  variable: "--font-accent",
  display: "swap",
});

export const metadata: Metadata = {
  title: "CRIMSON by Lavanya",
  description: "CRIMSON by Lavanya, an aesthetic e-commerce label.",
};

export const viewport: Viewport = {
  themeColor: "#97072b",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const shopSettings = await getShopSettings();

  return (
    <html
      lang="en"
      className={cn(
        "h-full antialiased font-sans",
        bodoniModa.variable,
        poppins.variable,
      )}
    >
      <body className="min-h-full flex flex-col">
        <SplashScreen />
        {children}
        <BagDrawer settings={shopSettings} />
      </body>
    </html>
  );
}
