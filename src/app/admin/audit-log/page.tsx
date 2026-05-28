import React from 'react';

export default function GlobalSystemAuditLogConsole() {
  const internalAuditMock = [
    { id: 'AUD-902', action: 'WALLET_DEBIT_ENFORCED', user: 'usr_812', target: '₦21,000.00', status: 'SUCCESS' },
    { id: 'AUD-903', action: 'MARSHAL_COLLISION_GUARD_EVAL', user: 'sys_engine', target: 'M-771 vs Asset-09', status: 'PASSED' },
    { id: 'AUD-904', action: 'DYNAMIC_DECAY_PRICE_APPLIED', user: 'pricing_node', target: 'T-24 Lockdown Increment (+100%)', status: 'COMPILED' },
    {/* == HIGHLIGHTED UPDATE: Added 40% Catch-Up Fare Formula Ingestion to Core Logs == */}
    { id: 'AUD-905', action: 'INSTANT_RECOVERY_40_PCT_APPLIED', user: 'pricing_node', target: 'Original Ticket ₦15,000.00 -> Premium ₦21,000.00', status: 'COMPILED' }
  ];

  return (
    <main className="min-h-screen bg-zinc-950 p-8 font-mono text-xs text-neutral-400">
      <div className="mx-auto max-w-4xl border border-neutral-900 bg-black p-6 shadow-2xl">
        <h1 className="text-sm font-bold uppercase tracking-widest text-neutral-200">Immutable Corporate Security & Audit Rail</h1>
        <p className="mt-1 text-neutral-500">Real-time transactional audit stream and execution logs.</p>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-left border-collapse border border-neutral-900">
            <thead>
              <tr className="bg-neutral-900 text-neutral-200 font-bold uppercase tracking-wider text-[10px]">
                <th className="p-3 border border-neutral-900">Node Identifier</th>
                <th className="p-3 border border-neutral-900">Action Namespace</th>
                <th className="p-3 border border-neutral-900">Executor Context</th>
                <th className="p-3 border border-neutral-900">Structural Target</th>
                <th className="p-3 border border-neutral-900">Verification Gate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-900 text-[11px]">
              {internalAuditMock.map((log) => (
                <tr key={log.id} className="hover:bg-neutral-900/30">
                  <td className="p-3 border border-neutral-900 font-bold text-neutral-300">{log.id}</td>
                  <td className="p-3 border border-neutral-900 uppercase">{log.action}</td>
                  <td className="p-3 border border-neutral-900 text-neutral-500">{log.user}</td>
                  <td className="p-3 border border-neutral-900 text-neutral-300">{log.target}</td>
                  <td className="p-3 border border-neutral-900 font-bold text-emerald-500">{log.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}