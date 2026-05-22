import re

file_path = "src/app/page.tsx"

with open(file_path, "r", encoding="utf-8") as f:
    code = f.read()

# 1. Update TripMode buttons styling to precisely match Rider/Driver button styles
old_mode_buttons = """                  {(["one-way", "round"] as TripMode[]).map(mode => (
                    <button
                      key={mode}
                      onClick={() => {
                        setTripMode(mode);
                        setRouteType(null); // Reset sub-level choices
                      }}
                      style={{
                        backgroundColor: tripMode === mode ? actionBtnBg : "transparent",
                        color: tripMode === mode ? actionBtnText : secondaryText
                      }}
                      className="flex-1 text-center py-2 text-[10px] font-mono uppercase tracking-widest font-bold transition-all outline-none rounded-sm"
                    >
                      {mode === "one-way" ? "One-Way" : "Round"}
                    </button>
                  ))}"""

new_mode_buttons = """                  {(["one-way", "round"] as TripMode[]).map(mode => (
                    <button
                      key={mode}
                      onClick={() => {
                        setTripMode(mode);
                        setRouteType(null);
                      }}
                      style={{
                        backgroundColor: tripMode === mode ? actionBtnBg : "transparent",
                        color: tripMode === mode ? actionBtnText : secondaryText,
                        borderColor: tripMode === mode ? "transparent" : secondaryBorder
                      }}
                      className={`flex-1 text-center py-2 text-[11px] font-bold uppercase tracking-widest transition-all outline-none rounded-sm ${tripMode !== mode ? 'border' : ''}`}
                    >
                      {mode === "one-way" ? "One-Way" : "Round"}
                    </button>
                  ))}"""

code = code.replace(old_mode_buttons, new_mode_buttons)

# 2. Fix Header Layout: Left-align Logo on mobile and replace Rider/Driver links with a 3-lines menu dropdown on mobile
old_header = """        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-full flex flex-col md:flex-row items-center justify-between gap-4 md:gap-2">
          <Link href="/" className="inline-block cursor-pointer shrink-0">
            <GlydnWordmark isDarkMode={d} />
          </Link>

          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 w-full md:w-auto md:ml-auto">"""

new_header = """        {/* Added mobile menu state tracking */}
        const [menuOpen, setMenuOpen] = useState(false);

        return (
          <div className="max-w-7xl mx-auto px-4 sm:px-8 h-full flex items-center justify-between gap-2 relative">
            <Link href="/" className="inline-block cursor-pointer shrink-0 text-left">
              <GlydnWordmark isDarkMode={d} />
            </Link>

            {/* Mobile Menu Hamburger Button */}
            <button 
              onClick={() => setMenuOpen(!menuOpen)}
              style={{ color: secondaryText, borderColor: secondaryBorder }}
              className="p-2 border rounded-sm md:hidden outline-none z-[100001]"
              aria-label="Toggle Menu"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                {menuOpen ? <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /> : <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />}
              </svg>
            </button>

            <div style={{ backgroundColor: d ? "#0f172a" : "#F8FAFC" }} className={`${menuOpen ? 'flex' : 'hidden'} md:flex absolute md:relative top-full left-0 right-0 md:top-auto flex-col md:flex-row items-center justify-center gap-2 sm:gap-3 w-full md:w-auto p-4 md:p-0 border-b md:border-none border-slate-800 md:ml-auto z-[99999]`}>"""

# Perform replacement for the responsive viewport alignment fix
code = re.sub(r'export default function LandingPage\(\) \{', 'export default function LandingPage() {\n  const [menuOpen, setMenuOpen] = useState(false);', code, count=1)
code = code.replace("""        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-full flex flex-col md:flex-row items-center justify-between gap-4 md:gap-2">
          <Link href="/" className="inline-block cursor-pointer shrink-0">
            <GlydnWordmark isDarkMode={d} />
          </Link>

          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 w-full md:w-auto md:ml-auto">""", """        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-full flex items-center justify-between gap-4 w-full relative">
          <Link href="/" className="inline-block cursor-pointer shrink-0 text-left">
            <GlydnWordmark isDarkMode={d} />
          </Link>

          <div className="flex items-center gap-2 md:ml-auto">
            <div className="hidden md:flex items-center gap-2">
              <a href="/dashboard" style={{ backgroundColor: actionBtnBg, color: actionBtnText }} className="px-4 py-2 font-bold text-[11px] uppercase tracking-widest rounded-sm transition-all hover:opacity-90 shadow-sm">Rider</a>
              <a href="/driver" style={{ borderColor: secondaryBorder, color: secondaryText }} className="px-4 py-2 border font-bold text-[11px] uppercase tracking-widest rounded-sm transition-all hover:opacity-80">Driver</a>
            </div>

            <button onClick={() => setMenuOpen(!menuOpen)} style={{ borderColor: secondaryBorder, color: secondaryText }} className="p-2 border rounded-sm md:hidden outline-none transition-all" aria-label="Toggle Navigation Stack">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" /></svg>
            </button>
          </div>

          {menuOpen && (
            <div style={{ backgroundColor: d ? "#090D16" : "#FFFFFF", borderColor: secondaryBorder }} className="absolute top-full right-4 mt-2 w-48 border rounded-sm shadow-2xl flex flex-col p-2 gap-1 z-[100002] md:hidden animate-fadeIn">
              <a href="/dashboard" style={{ backgroundColor: actionBtnBg, color: actionBtnText }} className="w-full text-center py-2 font-bold text-[11px] uppercase tracking-widest rounded-sm">Rider</a>
              <a href="/driver" style={{ borderColor: secondaryBorder, color: secondaryText }} className="w-full text-center py-2 border font-bold text-[11px] uppercase tracking-widest rounded-sm">Driver</a>
            </div>
          )}

          <div className="hidden md:flex items-center gap-2 sm:gap-3">""")

# 3. Optimize Mobile Footer Links to layout horizontally without squeezing or wrapping text
old_footer_links = """            <div className="grid grid-cols-2 xs:grid-cols-3 gap-6 sm:col-span-2 md:col-span-7">"""
new_footer_links = """            <div className="flex flex-wrap items-start justify-between gap-6 sm:col-span-2 md:col-span-7 w-full overflow-x-auto py-1">"""
code = code.replace(old_footer_links, new_footer_links)

with open(file_path, "w", encoding="utf-8") as f:
    f.write(code)

print("Targeted layout transformations successfully compiled into src/app/page.tsx")
