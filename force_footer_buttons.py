import os

path = "src/app/page.tsx"
if os.path.exists(path):
    with open(path, "r", encoding="utf-8") as f:
        code = f.read()

    # Re-map mode buttons style configurations
    code = code.replace('text-[10px] font-mono', 'text-[11px] font-bold')
    
    # Locate footer component blocks and swap out layout grids
    if "Company" in code and "grid-cols-2" in code:
        code = code.replace("grid-cols-2 xs:grid-cols-3", "grid-cols-3")
        code = code.replace("col-span-2 xs:col-span-1", "col-span-1")

    with open(path, "w", encoding="utf-8") as f:
        f.write(code)
    print("SUCCESS: Button behaviors and footer grids aligned.")
