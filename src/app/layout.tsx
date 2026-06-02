import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { ServiceWorkerMount } from '@/components/ServiceWorkerMount';
import '@/app/globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'GLYDN',
  description: 'Premium pre-booking transport ecosystem',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${inter.className} bg-[#090d16] text-slate-300 antialiased`}
      >
        {/*
          ServiceWorkerMount is a 'use client' component.
          Rendering it here registers the SW without polluting
          the Server Component root layout with hook calls.
        */}
        <ServiceWorkerMount />
        {children}
      </body>
    </html>
  );
}