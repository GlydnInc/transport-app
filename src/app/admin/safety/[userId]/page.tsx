import React from 'react';
import { getUserSecurityAudit } from '@/lib/admin/safety-queries';

export default async function UserBlackboxPage({ params }: { params: { userId: string } }) {
  const auditLogs = await getUserSecurityAudit(params.userId);

  return (
    <main className="min-h-screen bg-zinc-950 p-8 font-mono text-slate-200">
      <h1 className="text-sm font-bold uppercase tracking-widest text-slate-100 border-b border-slate-800 pb-4 mb-8">
        Identity Blackbox Audit: {params.userId}
      </h1>
      <div className="overflow-x-auto border border-slate-800">
        <table className="w-full text-left text-xs">
          <thead className="bg-black text-slate-400 uppercase tracking-widest">
            <tr>
              <th className="p-4 border-b border-slate-800">Timestamp</th>
              <th className="p-4 border-b border-slate-800">Permission Node</th>
              <th className="p-4 border-b border-slate-800">Action State</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800 bg-zinc-950">
            {auditLogs.map((log: any) => (
              <tr key={log.id}>
                <td className="p-4 text-slate-500">{new Date(log.recorded_at).toLocaleString()}</td>
                <td className="p-4 text-slate-200">{log.permission_type}</td>
                <td className="p-4">
                  <span className={`px-2 py-1 ${log.action === 'granted' ? 'text-emerald-400' : 'text-slate-400'}`}>
                    {log.action}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
