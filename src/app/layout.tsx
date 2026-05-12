// src/app/layout.tsx
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Glydn — Transport & FinTech",
  description: "Book rides and manage payments seamlessly with Glydn.",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL ?? "https://glydn.com"
  ),
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head />
      <body className={inter.className}>
        {/* Kora Pay must be available before any checkout code executes */}
        <Script
          src="https://korablobstorage.blob.core.windows.net/modal-bucket/korapay-collections.min.js"
          strategy="beforeInteractive"
        />
        {children}
      </body>
    </html>
  );
}