import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-background px-4 text-center space-y-4">
      <p className="text-6xl font-black text-primary">404</p>
      <h1 className="text-xl font-bold tracking-tight">Page not found</h1>
      <p className="text-sm text-muted-foreground max-w-xs">
        The page you&apos;re looking for doesn&apos;t exist or has been moved.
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
