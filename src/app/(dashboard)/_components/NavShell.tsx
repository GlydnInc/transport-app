'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import { logOut } from '@/lib/auth/actions';

const NAV_LINKS = [
  { href: '/dashboard', label: 'Home' },
  { href: '/bookings', label: 'My Trips' },
  { href: '/bookings/new', label: 'Book a Trip' },
  { href: '/account', label: 'Account' },
];

function Avatar({
  fullName,
  avatarUrl,
}: {
  fullName: string;
  avatarUrl: string | null;
}) {
  const initials = fullName
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  if (avatarUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={avatarUrl}
        alt={fullName}
        className="w-8 h-8 rounded-full object-cover border border-border"
      />
    );
  }

  return (
    <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-xs font-bold border border-border">
      {initials || '?'}
    </div>
  );
}

export default function NavShell({
  email,
  fullName,
  avatarUrl,
}: {
  email: string;
  fullName: string;
  avatarUrl: string | null;
}) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogOut() {
    setLoggingOut(true);
    await logOut();
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
        {/* Logo */}
        <a
          href="/dashboard"
          className="text-lg font-black tracking-tight text-primary"
        >
          Glydn
        </a>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map(({ href, label }) => (
            <a
              key={href}
              href={href}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                pathname === href
                  ? 'bg-accent text-accent-foreground'
                  : 'text-muted-foreground hover:text-foreground hover:bg-accent'
              }`}
            >
              {label}
            </a>
          ))}
        </nav>

        {/* Right: avatar + log out */}
        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-2">
            <Avatar fullName={fullName} avatarUrl={avatarUrl} />
            <span className="text-xs text-muted-foreground max-w-[140px] truncate">
              {email}
            </span>
          </div>

          <button
            type="button"
            onClick={handleLogOut}
            disabled={loggingOut}
            className="hidden md:inline-flex rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:bg-accent transition-colors disabled:opacity-50"
          >
            {loggingOut ? 'Logging out…' : 'Log out'}
          </button>

          {/* Mobile hamburger */}
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            className="md:hidden rounded-md border border-border p-1.5 hover:bg-accent transition-colors"
            aria-label="Toggle menu"
          >
            <span className="block w-4 h-0.5 bg-foreground mb-1" />
            <span className="block w-4 h-0.5 bg-foreground mb-1" />
            <span className="block w-4 h-0.5 bg-foreground" />
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-border bg-background px-4 py-3 space-y-1">
          <div className="flex items-center gap-2 pb-3 border-b border-border mb-2">
            <Avatar fullName={fullName} avatarUrl={avatarUrl} />
            <div className="flex flex-col">
              <span className="text-sm font-medium">{fullName || 'Traveller'}</span>
              <span className="text-xs text-muted-foreground">{email}</span>
            </div>
          </div>

          {NAV_LINKS.map(({ href, label }) => (
            <a
              key={href}
              href={href}
              onClick={() => setMenuOpen(false)}
              className={`block px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                pathname === href
                  ? 'bg-accent text-accent-foreground'
                  : 'text-muted-foreground hover:text-foreground hover:bg-accent'
              }`}
            >
              {label}
            </a>
          ))}

          <button
            type="button"
            onClick={handleLogOut}
            disabled={loggingOut}
            className="w-full mt-2 rounded-md border border-border px-3 py-2 text-sm font-medium hover:bg-accent transition-colors disabled:opacity-50 text-left"
          >
            {loggingOut ? 'Logging out…' : 'Log out'}
          </button>
        </div>
      )}
    </header>
  );
}