// src/app/dashboard/wallet/page.tsx
// This file exists to eliminate the route collision with /(dashboard)/dashboard/wallet/page.tsx
// It immediately redirects to the canonical wallet route inside the dashboard group.
import { redirect } from 'next/navigation';

export default function DashboardWalletRedirect() {
  redirect('/dashboard/wallet');
}