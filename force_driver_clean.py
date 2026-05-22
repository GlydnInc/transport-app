import os
import re

path = "src/app/driver/page.tsx"
if os.path.exists(path):
    with open(path, "r", encoding="utf-8") as f:
        code = f.read()

    clashing = ["GLYDN", "DRIVER", "ratings", "acceptance", "online", "overview", "trips & traffic", "escrow wallet"]
    for word in clashing:
        # Erase string matches completely inside quotes, tags or standalone text fragments
        code = re.sub(rf'<\s*{word}\s*\/?>', '', code, flags=re.IGNORECASE)
        code = re.sub(rf'<\s*{word}\s*>.*?<\s*\/\s*{word}\s*>', '', code, flags=re.IGNORECASE)
        code = code.replace(f'"{word}"', '""').replace(f"'{word}'", "''")

    with open(path, "w", encoding="utf-8") as f:
        f.write(code)
    print("SUCCESS: Conflicting layout instances removed from Driver view.")
