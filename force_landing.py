import os

path = "src/app/page.tsx"
if os.path.exists(path):
    with open(path, "r", encoding="utf-8") as f:
        lines = f.readlines()

    # Find where the LandingPage component starts
    start_idx = -1
    for i, line in enumerate(lines):
        if "export default function LandingPage" in line:
            start_idx = i
            break

    if start_idx != -1:
        # Inject menu state
        lines.insert(start_idx + 2, "  const [menuOpen, setMenuOpen] = React.useState(false);\n")
        
        # Completely re-write the top layout setup up to line 150
        new_top_layout = """  return (
    <div className={`min-h-screen transition-colors duration-200 ${d ? "bg-[#090D16] text-slate-100" : "bg-slate-50 text-slate-900"}`}>
      <header
        className="fixed top-0 left-0 right-0 h-20 border-b z-[99999] backdrop-blur-[12px] transition-colors duration-200"
        style={{
          backgroundColor: d ? "rgba(15, 23, 42, 0.95)" : "rgba(255, 255, 255, 0.95)",
          borderColor: secondaryBorder
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-full flex items-center justify-between relative">
          <Link href="/" className="inline-block cursor-pointer shrink-0 text-left">
            <GlydnWordmark isDarkMode={d} />
          </Link>

          <div className="hidden md:flex items-center gap-3">
            <a href="/dashboard" style={{ backgroundColor: actionBtnBg, color: actionBtnText }} className="px-4 py-2 font-bold text-[11px] uppercase tracking-widest rounded-sm">Rider</a>
            <a href="/driver" style={{ borderColor: secondaryBorder, color: secondaryText }} className="px-4 py-2 border font-bold text-[11px] uppercase tracking-widest rounded-sm">Driver</a>
          </div>

          <div className="flex md:hidden items-center gap-2">
            <button onClick={() => setMenuOpen(!menuOpen)} style={{ borderColor: secondaryBorder, color: secondaryText }} className="p-2 border rounded-sm outline-none">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                {menuOpen ? <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /> : <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />}
              </svg>
            </button>
          </div>

          {menuOpen && (
            <div style={{ backgroundColor: d ? "#090D16" : "#FFFFFF", borderColor: secondaryBorder }} className="absolute top-full left-0 right-0 border-b shadow-2xl flex flex-col p-4 gap-3 z-[100002] md:hidden">
              <a href="/dashboard" style={{ backgroundColor: actionBtnBg, color: actionBtnText }} className="w-full text-center py-2.5 font-bold text-[11px] uppercase tracking-widest rounded-sm">Rider</a>
              <a href="/driver" style={{ borderColor: secondaryBorder, color: secondaryText }} className="w-full text-center py-2.5 border font-bold text-[11px] uppercase tracking-widest rounded-sm">Driver</a>
            </div>
          )}
        </div>
      </header>
"""
        # Find header close position to cleanly splice it in
        end_header_idx = -1
        for j in range(start_idx, len(lines)):
          if "</header>" in lines[j]:
            end_header_idx = j
            break
        
        if end_header_idx != -1:
          # Delete old header, replace with new structured block
          del lines[start_idx+1:end_header_idx+1]
          lines.insert(start_idx+1, new_top_layout)

    with open(path, "w", encoding="utf-8") as f:
        f.writelines(lines)
    print("SUCCESS: Header structure rebuilt successfully.")
