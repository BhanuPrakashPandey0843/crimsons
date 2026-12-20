import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, Poppins } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { SplashScreen } from "@/components/splash/splash-screen";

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

export default function RootLayout({ children }: LayoutProps<"/">) {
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
      </body>
    </html>
  );
}
