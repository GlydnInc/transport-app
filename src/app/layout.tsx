import { useServiceWorker } from '@/lib/map/use-service-worker';
import type { Metadata } from "next";
import "./globals.css";
// Line 4: Import the optimized Next.js script loader
import Script from "next/script";

export const metadata: Metadata = {
  title: "GLYDN | Premium Ride",
  description: "High-efficiency crisp transportation technologies network.",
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
        {/* Safe initial state setup pipeline thread calls */}
        <ServiceWorkerMount />
        {children}
      </body>
    </html>
  );
}

// Client engine wrapper preventing layouts from throwing compilation trace drops
function ServiceWorkerMount() {
  if (typeof window !== 'undefined') {
    useServiceWorker();
  }
  return null;
}