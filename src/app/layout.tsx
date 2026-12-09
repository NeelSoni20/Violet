import type { Metadata } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import Footer from "@/components/store/Footer";
import Navbar from "@/components/store/Navbar";
import { StoreShell } from "@/components/store/StoreShell";

const jakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const frauncesDisplay = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const defaultStoreName =
  process.env.NEXT_PUBLIC_STORE_NAME || process.env.STORE_NAME || "Violet";

export const metadata: Metadata = {
  title: `${defaultStoreName} — Curated Objects & Living`,
  description:
    "Curated electronics, mechanical peripherals, warm lighting, and everyday essentials.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const storeName =
    process.env.NEXT_PUBLIC_STORE_NAME || process.env.STORE_NAME || "Violet";

  return (
    <html
      lang="en"
      className={`${jakartaSans.variable} ${frauncesDisplay.variable}`}
    >
      <body className="min-h-screen bg-[#f5f0e8] text-[#141210] antialiased selection:bg-orange-200 selection:text-[#141210]">
        <StoreShell
          header={<Navbar storeName={storeName} />}
          footer={<Footer storeName={storeName} />}
        >
          {children}
        </StoreShell>
      </body>
    </html>
  );
}
