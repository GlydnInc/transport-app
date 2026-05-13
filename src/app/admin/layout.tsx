// src/app/admin/layout.tsx
import Link from 'next/link';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {/* Sidebar for CRM/Staff Management */}
      <aside className="w-64 border-r border-slate-200 bg-white p-6 hidden md:block">
        <h2 className="text-xl font-black mb-8 tracking-tighter text-slate-900">GLYDN ADMIN</h2>
        
        <nav className="space-y-4">
          <div className="text-blue-600 font-bold text-[10px] uppercase tracking-widest">Oversight</div>
          
          <Link href="/admin/monitor">
            <div className="bg-blue-50 text-blue-700 p-3 rounded-xl cursor-pointer font-bold text-sm border border-blue-100 shadow-sm">
              Activities
            </div>
          </Link>

          <div className="text-slate-400 font-bold text-[10px] uppercase mt-8 tracking-widest">CRM & Staff</div>
          
          <div className="group flex items-center gap-2 text-slate-600 hover:text-blue-600 cursor-pointer p-2 transition-all font-medium text-sm">
             B2B Partners
          </div>
          
          <div className="group flex items-center gap-2 text-slate-600 hover:text-blue-600 cursor-pointer p-2 transition-all font-medium text-sm">
             Driver Oversight
          </div>
          
          <div className="group flex items-center gap-2 text-slate-600 hover:text-blue-600 cursor-pointer p-2 transition-all font-medium text-sm">
             Audit Logs
          </div>
        </nav>
      </aside>

      <main className="flex-1 overflow-auto bg-[#F8FAFC]">
        {children}
      </main>
    </div>
  );
}