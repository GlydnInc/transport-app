import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#090D16]">
      <h1 className="text-4xl font-bold text-[#cbd5e1]">404</h1>
      <p className="mt-2 text-[#cbd5e1]">
        We couldn&apos;t find the page you&apos;re looking for.
      </p>
      <Link
        href="/"
        className="mt-6 text-sm text-slate-300 underline underline-offset-4"
      >
        Return home
      </Link>
    </main>
  );
}
