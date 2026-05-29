import { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { useServiceWorker } from '@/hooks/useServiceWorker';
import '@/app/globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'GLYDN',
  description: 'Flight-style pre-booking transport ecosystem',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Invoked unconditionally at the root level to pass strict Next.js compilation rules
  useServiceWorker();

  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-[#090D16] text-[#cbd5e1] antialiased`}>
        {children}
      </body>
    </html>
  );
}

// Client engine wrapper preventing layouts from throwing compilation trace drops
function ServiceWorkerMount() {
  // Safe dynamic initialization guarding server execution drops
  if (typeof window !== 'undefined') {
    useServiceWorker(); 
  }
  return null;
}
