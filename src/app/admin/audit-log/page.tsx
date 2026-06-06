// src/app/admin/audit-log/page.tsx

export const dynamic = 'force-dynamic';

export default function AdminAuditLogPage() {
  const auditLogs = [
    { id: 'AUD-903', action: 'MARSHAL_COLLISION_GUARD_EVAL',       user: 'sys_engine',   target: 'M-771 vs Asset-09',                              status: 'PASSED'   },
    { id: 'AUD-904', action: 'DYNAMIC_DECAY_PRICE_APPLIED',        user: 'pricing_node', target: 'T-24 Lockdown Increment (+100%)',                 status: 'COMPILED' },
    { id: 'AUD-905', action: 'INSTANT_RECOVERY_40_PCT_APPLIED',    user: 'pricing_node', target: 'Original Ticket ₦15,000.00 -> Premium ₦21,000.00', status: 'COMPILED' },
  ];

  return (
    <div className="min-h-screen bg-[#090D16] p-8 text-slate-300">
      <h1 className="text-2xl font-bold mb-6 text-slate-200">System Audit Logs</h1>
      <div className="space-y-4">
        {auditLogs.map((log) => (
          <div key={log.id} className="p-4 rounded bg-[#131926] border border-slate-800">
            <div className="flex justify-between font-mono text-sm text-slate-400">
              <span>{log.id} — {log.action}</span>
              <span className="text-emerald-400">{log.status}</span>
            </div>
            <p className="mt-2 text-sm text-slate-300">
              Target: {log.target} | Operator: {log.user}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}