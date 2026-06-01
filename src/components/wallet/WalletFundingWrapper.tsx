'use client';

import React, { useState } from 'react';
import KoraPayFunding from './KoraPayFunding';
import { BookingRepository } from '@/lib/bookingService';

export default function WalletFundingWrapper({ userId }: { userId: string }) {
  const [balance, setBalance] = useState<number | null>(null);
  // Instantiate repo client-side (safe — not serialised across server/client boundary)
  const repo = new BookingRepository();

  return (
    <div className="space-y-2">
      {balance !== null && (
        <p className="text-center font-mono text-[11px] text-green-400">
          Updated balance: ₦{(balance / 100).toLocaleString('en-NG', { minimumFractionDigits: 2 })}
        </p>
      )}
      <KoraPayFunding
        repo={repo}
        userId={userId}
        onSuccessCallback={(newBal) => setBalance(newBal)}
      />
    </div>
  );
}