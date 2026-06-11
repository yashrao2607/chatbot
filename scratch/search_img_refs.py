import os

root_dir = "d:\\Blostem-projects\\chatbot"
targets = [f"{i}.png" for i in range(1, 13)] + ["img/"]

print("Searching for image references...")
found = False
for dirpath, dirnames, filenames in os.walk(root_dir):
    if "node_modules" in dirpath or ".git" in dirpath or ".gemini" in dirpath:
        continue
    for f in filenames:
        if f.endswith((".ts", ".tsx", ".js", ".jsx", ".json", ".md", ".txt", ".sql", ".ps1")):
            file_path = os.path.join(dirpath, f)
            try:
                with open(file_path, "r", encoding="utf-8", errors="ignore") as file:
                    content = file.read()
                    for t in targets:
                        if t in content:
                            print(f"Found reference to '{t}' in {file_path}")
                            found = True
            except Exception as e:
                pass

if not found:
    print("No references to 1.png - 12.png or img/ found in the code or documentation.")
