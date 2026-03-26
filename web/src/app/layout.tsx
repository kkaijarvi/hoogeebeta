import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";
import { CartProvider } from "@/components/shop/CartContext";

export const metadata: Metadata = {
  title: "Hoogee - Etusivu",
  description: "Hoogeessa on hyvä olla",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fi" className="h-full">
      <body className="h-full bg-hoogeeBg font-sans text-slate-900 text-[13px] leading-relaxed page-bg min-h-screen flex flex-col">
        <CartProvider>
          <Header />
          {children}
        </CartProvider>
      </body>
    </html>
  );
}
