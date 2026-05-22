import os

path = "src/app/page.tsx"
if os.path.exists(path):
    with open(path, "r", encoding="utf-8") as f:
        code = f.read()

    code = code.replace('\xa0', ' ')

    old_buttons = """                <div
                  className="w-full flex items-center border p-0.5 rounded-sm"
                  style={{ borderColor: secondaryBorder }}
                >
                  {(["one-way", "round"] as TripMode[]).map(mode => (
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
                  ))}
                </div>"""
    old_buttons = old_buttons.replace('\xa0', ' ')

    new_buttons = """                <div className="w-full flex items-center gap-2">
                  {(["one-way", "round"] as TripMode[]).map(mode => (
                    <button
                      key={mode}
                      onClick={() => { setTripMode(mode); setRouteType(null); }}
                      style={{
                        backgroundColor: tripMode === mode ? actionBtnBg : "transparent",
                        color: tripMode === mode ? actionBtnText : secondaryText,
                        borderColor: tripMode === mode ? "transparent" : secondaryBorder
                      }}
                      className={`flex-1 text-center py-2.5 text-[11px] font-bold uppercase tracking-widest transition-all outline-none rounded-sm ${tripMode !== mode ? 'border' : ''}`}
                    >
                      {mode === "one-way" ? "One-Way" : "Round"}
                    </button>
                  ))}
                </div>"""
    code = code.replace(old_buttons, new_buttons)

    old_footer_grid = """            <div className="grid grid-cols-2 xs:grid-cols-3 gap-6 sm:col-span-2 md:col-span-7">
              <div className="space-y-3">
                <h4 style={{ color: d ? "#475569" : "#94A3B8" }} className="text-[10px] font-mono uppercase tracking-widest font-black">Company</h4>
                <ul style={{ color: secondaryText }} className="text-xs space-y-2 font-medium m-0 p-0 list-none">
                  <li><a href="#about" className="transparent-link transition hover:opacity-80 block py-0.5">About</a></li>
                  <li><a href="#fleet" className="transparent-link transition hover:opacity-80 block py-0.5">Fleet</a></li>
                  <li><a href="#services" className="transparent-link transition hover:opacity-80 block py-0.5">Services</a></li>
                  <li><a href="#careers" className="transparent-link transition hover:opacity-80 block py-0.5">Careers</a></li>
                </ul>
              </div>
              
              <div className="space-y-3">
                <h4 style={{ color: d ? "#475569" : "#94A3B8" }} className="text-[10px] font-mono uppercase tracking-widest font-black">Contact</h4>
                <ul style={{ color: secondaryText }} className="text-xs space-y-2 font-mono m-0 p-0 list-none">
                  <li><a href="mailto:support@glydn.live" className="transition lowercase hover:opacity-80 block py-0.5 break-all">support@glydn.live</a></li>
                </ul>
              </div>
              
              <div className="space-y-3 col-span-2 xs:col-span-1">
                <h4 style={{ color: d ? "#475569" : "#94A3B8" }} className="text-[10px] font-mono uppercase tracking-widest font-black">Policy</h4>
                <ul style={{ color: secondaryText }} className="text-xs space-y-2 font-medium m-0 p-0 list-none">
                  <li><a href="/privacy" className="transparent-link transition hover:opacity-80 block py-0.5">Privacy</a></li>
                  <li><a href="/data" className="transparent-link transition hover:opacity-80 block py-0.5">Data</a></li>
                </ul>
              </div>
            </div>"""
    old_footer_grid = old_footer_grid.replace('\xa0', ' ')

    new_footer_grid = """            <div className="grid grid-cols-3 gap-2 sm:gap-6 col-span-1 sm:col-span-2 md:col-span-7 w-full">
              <div className="space-y-3">
                <h4 style={{ color: d ? "#475569" : "#94A3B8" }} className="text-[10px] font-mono uppercase tracking-widest font-black">Company</h4>
                <ul style={{ color: secondaryText }} className="text-xs space-y-2 font-medium m-0 p-0 list-none">
                  <li><a href="#about" className="transition hover:opacity-80 block py-0.5 text-[11px]">About</a></li>
                  <li><a href="#fleet" className="transition hover:opacity-80 block py-0.5 text-[11px]">Fleet</a></li>
                </ul>
              </div>
              <div className="space-y-3">
                <h4 style={{ color: d ? "#475569" : "#94A3B8" }} className="text-[10px] font-mono uppercase tracking-widest font-black">Contact</h4>
                <ul style={{ color: secondaryText }} className="text-xs space-y-2 font-mono m-0 p-0 list-none">
                  <li><a href="mailto:support@glydn.live" className="transition lowercase hover:opacity-80 block py-0.5 text-[11px] break-all">support@glydn.live</a></li>
                </ul>
              </div>
              <div className="space-y-3">
                <h4 style={{ color: d ? "#475569" : "#94A3B8" }} className="text-[10px] font-mono uppercase tracking-widest font-black">Policy</h4>
                <ul style={{ color: secondaryText }} className="text-xs space-y-2 font-medium m-0 p-0 list-none">
                  <li><a href="/privacy" className="transition hover:opacity-80 block py-0.5 text-[11px]">Privacy</a></li>
                  <li><a href="/data" className="transition hover:opacity-80 block py-0.5 text-[11px]">Data</a></li>
                </ul>
              </div>
            </div>"""
    code = code.replace(old_footer_grid, new_footer_grid)

    with open(path, "w", encoding="utf-8") as f:
        f.write(code)
    print("SUCCESS: Mode actions and horizontal columns updated.")
