import os

path = "src/app/page.tsx"
if os.path.exists(path):
    with open(path, "r", encoding="utf-8") as f:
        content = f.read()

    # 1. Update the one-way / round button styles to match rider/driver states
    content = content.replace(
        'className="flex-1 text-center py-2 text-[10px] font-mono uppercase tracking-widest font-bold transition-all outline-none rounded-sm"',
        'className="flex-1 text-center py-2 text-[11px] font-bold uppercase tracking-widest rounded-sm transition-all outline-none border" style={{ borderColor: tripMode === mode ? actionBtnBg : secondaryBorder, backgroundColor: tripMode === mode ? actionBtnBg : "transparent", color: tripMode === mode ? actionBtnText : secondaryText }}'
    )

    # 2. Force the mobile footer to remain a 3-column table/grid layout
    content = content.replace(
        'className="grid grid-cols-2 xs:grid-cols-3 gap-6 sm:col-span-2 md:col-span-7"',
        'className="grid grid-cols-3 gap-4 sm:col-span-2 md:col-span-7"'
    )
    content = content.replace(
        'className="space-y-3 col-span-2 xs:col-span-1"',
        'className="space-y-3"'
    )

    # 3. Fix logo left alignment on mobile sizes
    content = content.replace(
        'flex-col md:flex-row items-center justify-between',
        'flex-row items-center justify-between'
    )

    with open(path, "w", encoding="utf-8") as f:
        f.write(content)
    print("SUCCESS: Landing page modifications applied.")
else:
    print("ERROR: src/app/page.tsx not found.")
