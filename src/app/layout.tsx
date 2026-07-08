import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import CompareBar from "@/components/CompareBar";
import ChatWidget from "@/components/ChatWidget";
import Providers from "./providers";

const inter = Inter({
  subsets: ["latin", "vietnamese"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "TechShop - Cửa hàng công nghệ",
  description: "Website bán sản phẩm công nghệ: laptop, điện thoại, phụ kiện",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={`h-full antialiased ${inter.variable}`}>
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900 font-sans">
        <Providers>
          <Navbar />
          <main className="flex-1">{children}</main>
          <footer className="border-t border-slate-200 bg-white py-8 text-center text-sm text-slate-400">
            © 2026 TechShop. Demo project.
          </footer>
          <CompareBar />
          <ChatWidget />
        </Providers>
      </body>
    </html>
  );
}
