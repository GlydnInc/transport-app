// src/app/admin/layout.tsx
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-slate-900 text-white">
      {/* Sidebar for CRM/Staff Management */}
      <aside className="w-64 border-r border-slate-800 p-6 hidden md:block">
        <h2 className="text-xl font-black mb-8">GLYDN ADMIN</h2>
        <nav className="space-y-4">
          <div className="text-blue-500 font-bold text-xs uppercase">Monitoring</div>
          <div className="bg-slate-800 p-3 rounded-lg cursor-pointer">Live War Room</div>
          <div className="text-slate-500 font-bold text-xs uppercase mt-8">CRM & Staff</div>
          <div className="hover:text-blue-400 cursor-pointer">B2B Partners</div>
          <div className="hover:text-blue-400 cursor-pointer">Driver Oversight</div>
          <div className="hover:text-blue-400 cursor-pointer">Audit Logs</div>
        </nav>
      </aside>
      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  );
}
