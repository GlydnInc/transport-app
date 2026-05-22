import os

path = "src/app/page.tsx"
if os.path.exists(path):
    with open(path, "r", encoding="utf-8") as f:
        lines = f.readlines()

    # Find component setup body to safely mount the visibility states
    for i, line in enumerate(lines):
        if "export default function" in line:
            lines.insert(i + 1, "  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);\n")
            break

    with open(path, "w", encoding="utf-8") as f:
        f.writelines(lines)
    print("SUCCESS: Dropdown state hooks mounted.")
