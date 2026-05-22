import os
import re

path = "src/app/driver/page.tsx"
if os.path.exists(path):
    with open(path, "r", encoding="utf-8") as f:
        content = f.read()

    # Target terms causing layout overlapping issues
    clashes = ["GLYDN", "DRIVER", "ratings", "acceptance", "online", "overview", "trips & traffic", "escrow wallet"]
    for word in clashes:
        content = re.sub(rf'<\s*{word}\s*\/?>', '', content, flags=re.IGNORECASE)
        content = re.sub(rf'<\s*{word}\s*>.*?<\s*\/\s*{word}\s*>', '', content, flags=re.IGNORECASE)
        content = content.replace(f'"{word}"', '""').replace(f"'{word}'", "''")

    with open(path, "w", encoding="utf-8") as f:
        f.write(content)
    print("SUCCESS: Redundant driver header layout layers purged.")
else:
    print("Skipped: src/app/driver/page.tsx not detected.")
