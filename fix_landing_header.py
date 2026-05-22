import os

path = "src/app/page.tsx"
if os.path.exists(path):
    with open(path, "r", encoding="utf-8") as f:
        code = f.read()

    # Ensure menuOpen state hook is registered
    if "const [menuOpen, setMenuOpen] = " not in code:
        code = code.replace(
            'const [tripMode, setTripMode] = useState<TripMode | null>(null);',
            'const [tripMode, setTripMode] = useState<TripMode | null>(null);\n  const [menuOpen, setMenuOpen] = useState(false);'
        )

    # Force replace old multi-row shifting header markup entirely
    old_header_block = """      <header
        className="fixed top-0 left-0 right-0 h-auto py-4 md:h-24 border-b z-[99999] backdrop-blur-[12px] transition-colors duration-200"
        style={{
          backgroundColor: d ? "rgba(15, 23, 42, 0.95)" : "rgba(255, 255, 255, 0.95)",
          borderColor: secondaryBorder
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-full flex flex-col md:flex-row items-center justify-between gap-4 md:gap-2">
          <Link href="/" className="inline-block cursor-pointer shrink-0">
            <GlydnWordmark isDarkMode={d} />
          </Link>

          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 w-full md:w-auto md:ml-auto">
            {/* City Lookup Pipeline */}
            <SearchDropdown
              items={WORLD_CITIES}
              selected={currentCity}
              onSelect={setCurrentCity}
              placeholder="Search city..."
              isDarkMode={d}
              align="right"
              trigger={
                <span
                  style={{ color: secondaryText }}
                  className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-widest font-bold px-2 py-1"
                >
                  {currentCity}
                  <ChevronDown />
                </span>
              }
            />

            {/* Language Selection Pipeline */}
            <SearchDropdown
              items={WORLD_LANGUAGES}
              selected={language}
              onSelect={setLanguage}
              placeholder="Search language..."
              isDarkMode={d}
              align="right"
              trigger={
                <span
                  style={{ borderColor: secondaryBorder, color: secondaryText }}
                  className="p-2 border flex items-center bg-transparent rounded-sm transition-all hover:opacity-80"
                >
                  <GlobeIcon />
                </span>
              }
            />

            {/* Environmental Color Theme Controller */}
            <button
              onClick={toggleTheme}
              style={{ borderColor: secondaryBorder, color: secondaryText }}
              className="p-2 border bg-transparent rounded-sm transition-all hover:opacity-80 outline-none"
              aria-label="Toggle Theme"
            >
              {d ? <SunIcon /> : <MoonIcon />}
            </button>

            {/* Entry Nodes */}
            <a
              href="/dashboard"
              style={{ backgroundColor: actionBtnBg, color: actionBtnText }}
              className="px-4 py-2 font-bold text-[11px] uppercase tracking-widest rounded-sm transition-all hover:opacity-90 shadow-sm"
            >
              Rider
            </a>

            <a
              href="/driver"
              style={{ borderColor: secondaryBorder, color: secondaryText }}
              className="px-4 py-2 border font-bold text-[11px] uppercase tracking-widest rounded-sm transition-all hover:opacity-80"
            >
              Driver
            </a>
          </div>
        </div>
      </header>"""

    # Normalize literal blocks
    old_header_block = old_header_block.replace('\xa0', ' ')
    code = code.replace('\xa0', ' ')

    new_header_block = """      <header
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
            <SearchDropdown items={WORLD_CITIES} selected={currentCity} onSelect={setCurrentCity} placeholder="Search city..." isDarkMode={d} align="right" trigger={<span style={{ color: secondaryText }} className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-widest font-bold px-2 py-1">{currentCity}<ChevronDown /></span>} />
            <SearchDropdown items={WORLD_LANGUAGES} selected={language} onSelect={setLanguage} placeholder="Search language..." isDarkMode={d} align="right" trigger={<span style={{ borderColor: secondaryBorder, color: secondaryText }} className="p-2 border flex items-center bg-transparent rounded-sm transition-all hover:opacity-80"><GlobeIcon /></span>} />
            <button onClick={toggleTheme} style={{ borderColor: secondaryBorder, color: secondaryText }} className="p-2 border bg-transparent rounded-sm transition-all hover:opacity-80 outline-none" aria-label="Toggle Theme">{d ? <SunIcon /> : <MoonIcon />}</button>
            <a href="/dashboard" style={{ backgroundColor: actionBtnBg, color: actionBtnText }} className="px-4 py-2 font-bold text-[11px] uppercase tracking-widest rounded-sm transition-all hover:opacity-90 shadow-sm">Rider</a>
            <a href="/driver" style={{ borderColor: secondaryBorder, color: secondaryText }} className="px-4 py-2 border font-bold text-[11px] uppercase tracking-widest rounded-sm transition-all hover:opacity-80">Driver</a>
          </div>

          <div className="flex md:hidden items-center gap-2">
            <button onClick={toggleTheme} style={{ borderColor: secondaryBorder, color: secondaryText }} className="p-2 border bg-transparent rounded-sm outline-none">{d ? <SunIcon /> : <MoonIcon />}</button>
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
      </header>"""

    if old_header_block in code:
        code = code.replace(old_header_block, new_header_block)
    else:
        parts = code.split('<header')
        if len(parts) > 1:
            subparts = parts[1].split('</header>')
            code = parts[0] + new_header_block + subparts[1]

    with open(path, "w", encoding="utf-8") as f:
        f.write(code)
    print("SUCCESS: Header mobile alignment configuration updated.")
