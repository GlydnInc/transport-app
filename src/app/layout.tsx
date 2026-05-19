import type { Metadata } from "next";
import "./globals.css";
// Line 4: Import the optimized Next.js script loader
import Script from "next/script";

export const metadata: Metadata = {
  title: "GLYDN | Premium Mobility",
  description: "High-efficiency premium transportation technology infrastructure.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark h-full scroll-smooth">
      <head>
        {/* Lines 16-20: Inject the corrected Korapay secure gateway script */}
        <Script 
          src="https://korapay.com/initialize.js" 
          strategy="beforeInteractive" 
        />
      </head>
      <body className="h-full bg-glydn-obsidian-950 text-slate-100 antialiased font-sans selection:bg-slate-800 selection:text-white">
        {children}
      </body>
    </html>
  );
}