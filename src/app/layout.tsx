import type { Metadata } from "next";
import "./globals.css";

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
      <body className="h-full bg-glydn-obsidian-950 text-slate-100 antialiased font-sans selection:bg-slate-800 selection:text-white">
        {children}
      </body>
    </html>
  );
}