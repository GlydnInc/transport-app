import type { Metadata, Viewport } from "next";
import { Inter, DM_Sans } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Glydn — Smart Transport for Modern Africa",
    template: "%s | Glydn",
  },
  description:
    "Book BUS and CAR rides across Nigeria and West Africa. Shared or Charter. Linear or Curvy routes. Loyalty rewards built in.",
  metadataBase: new URL("https://glydn.live"),
  openGraph: {
    type: "website",
    locale: "en_NG",
    url: "https://glydn.live",
    siteName: "Glydn",
    title: "Glydn — Smart Transport for Modern Africa",
    description:
      "Book BUS and CAR rides across Nigeria and West Africa. Loyalty rewards built in.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Glydn Transport Platform",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Glydn — Smart Transport for Modern Africa",
    description:
      "Book BUS and CAR rides across Nigeria and West Africa. Loyalty rewards built in.",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon-16x16.png",
    apple: "/apple-touch-icon.png",
  },
  manifest: "/site.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#7c3aed",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${dmSans.variable}`}
      suppressHydrationWarning
    >
      <head>
        <link rel="preconnect" href="https://api.korapay.com" />
        <link rel="dns-prefetch" href="https://api.korapay.com" />
      </head>
      <body
        className={dmSans.className}
        style={{
          margin: 0,
          padding: 0,
          minHeight: "100vh",
          WebkitFontSmoothing: "antialiased",
          MozOsxFontSmoothing: "grayscale",
          overscrollBehavior: "none",
        }}
        suppressHydrationWarning
      >
        {/*
         * CRITICAL FIX: Strategy changed from 'beforeInteractive' to 'afterInteractive'.
         *
         * 'beforeInteractive' injected the Korapay script into the <head> before
         * Next.js hydration could complete, blocking the React event delegation
         * setup and rendering all buttons unresponsive on glydn.live.
         *
         * 'afterInteractive' defers the script until after hydration finishes,
         * so React attaches its synthetic event listeners first. Korapay loads
         * in the background immediately after — no UX impact on payment flows.
         */}
        <Script
          id="korapay-inline"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              window.__KORAPAY_INITIALIZED__ = false;
              window.__KORAPAY_READY_CALLBACKS__ = [];
              window.onKorapayReady = function(cb) {
                if (window.__KORAPAY_INITIALIZED__) {
                  cb();
                } else {
                  window.__KORAPAY_READY_CALLBACKS__.push(cb);
                }
              };
            `,
          }}
        />

        <Script
          src="https://korablobstorage.blob.core.windows.net/modal-bucket/korapay-collections.min.js"
          id="korapay-sdk"
          strategy="afterInteractive"
          onLoad={() => {
            // Flush any queued callbacks registered before the SDK loaded
          }}
          onError={() => {
            if (typeof window !== "undefined") {
              console.warn(
                "[Glydn] Korapay SDK failed to load. Payment flows will degrade gracefully."
              );
            }
          }}
        />

        <Script
          id="korapay-init"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                function initKorapay() {
                  if (typeof window.KoraPay !== 'undefined' || typeof window.Korapay !== 'undefined') {
                    window.__KORAPAY_INITIALIZED__ = true;
                    var callbacks = window.__KORAPAY_READY_CALLBACKS__ || [];
                    for (var i = 0; i < callbacks.length; i++) {
                      try { callbacks[i](); } catch(e) {}
                    }
                    window.__KORAPAY_READY_CALLBACKS__ = [];
                  }
                }
                document.addEventListener('DOMContentLoaded', initKorapay);
                window.addEventListener('load', initKorapay);
              })();
            `,
          }}
        />

        {children}
      </body>
    </html>
  );
}