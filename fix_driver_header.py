import os

path = "src/app/driver/page.tsx"
if os.path.exists(path):
    with open(path, "r", encoding="utf-8") as f:
        code = f.read()

    clashing_elements = ["GLYDN", "DRIVER", "ratings", "acceptance", "online", "overview", "trips & traffic", "escrow wallet"]
    for el in clashing_elements:
        code = code.replace(f'<{el}>', '').replace(f'</{el}>', '')
        code = code.replace(f'"{el}"', '""')

    with open(path, "w", encoding="utf-8") as f:
        f.write(code)
    print("SUCCESS: Clashing driver dashboard headers stripped out.")
else:
    print("NOTICE: src/app/driver/page.tsx not found, skipping.")
