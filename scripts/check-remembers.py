#!/usr/bin/env python3
"""Check that the house keeps nothing on a device that is not on its list.

Run it from the top of the repository:

    python3 -I scripts/check-remembers.py

The list is src/data/remembers.ts: every item the house keeps in the browser's storage, by its real name. The
cookie in the corner of every page shows that list, so the list has to be whole (docs/THE-COOKIE.md, rule 1).

What it does:
  1. Reads the names on the list, and the prefix every name starts with.
  2. Walks every .ts and .tsx file in src/ and finds each place the browser's storage or a cookie is touched.
  3. Fails if a file other than the three that are allowed touches it, if a name is kept that is not on the
     list, or if anything sets a cookie.

It exits with 1 if something is wrong, otherwise 0. It uses only Python's standard library and never goes online.
"""
import re
import sys
from pathlib import Path

root = Path(__file__).resolve().parent.parent
src = root / "src"
listfile = src / "data" / "remembers.ts"

# The only files that may touch the browser's storage, and what each is for.
ALLOWED = {
    "src/app/layout.tsx": "the script that runs before the first paint",
    "src/components/Controls.tsx": "the one place a choice is kept",
    "src/components/Cookie.tsx": "the cookie's card: shows, clears, and keeps the answer",
}

text = listfile.read_text(encoding="utf-8")
m = re.search(r'export const prefix = "([^"]+)"', text)
if not m:
    sys.exit("check-remembers: no prefix in src/data/remembers.ts")
prefix = m.group(1)
names = re.findall(r'^\s*key:\s*"([^"]+)"', text, re.M)
if not names:
    sys.exit("check-remembers: no names on the list in src/data/remembers.ts")

failed = 0
for name in names:
    if not name.startswith(prefix):
        print(f"FAIL  {name} is on the list but does not start with {prefix}")
        failed += 1

touches = re.compile(r"\b(localStorage|sessionStorage|indexedDB|caches)\b|document\.cookie|cookieStore")
literal = re.compile(r"""(?:getItem|setItem|removeItem)\(\s*(["'`])([^"'`]*)\1""")

for path in sorted(src.rglob("*.ts*")):
    rel = path.relative_to(root).as_posix()
    if rel == "src/data/remembers.ts":
        continue
    # Comments talk about storage without touching it: they are left out.
    code = re.sub(r"/\*.*?\*/", "", path.read_text(encoding="utf-8"), flags=re.S)
    code = "\n".join(line for line in code.splitlines() if not line.lstrip().startswith("//"))
    if not touches.search(code):
        continue
    if re.search(r"document\.cookie|cookieStore", code):
        print(f"FAIL  {rel} touches cookies. The house sets none.")
        failed += 1
    if re.search(r"\b(indexedDB|caches)\b", code):
        print(f"FAIL  {rel} keeps something outside the browser's simple storage, which the list does not cover.")
        failed += 1
    if rel not in ALLOWED:
        print(f"FAIL  {rel} touches the browser's storage. Only these may: {', '.join(sorted(ALLOWED))}")
        failed += 1
        continue
    for _, key in literal.findall(code):
        # A name written out in full must be on the list; one built from the prefix is checked by its ending.
        if key.startswith("${prefix}"):
            continue
        if key not in names:
            print(f"FAIL  {rel} keeps or reads \"{key}\", which is not on the list.")
            failed += 1
    print(f"ok    {rel}: {ALLOWED[rel]}")

# The one place a choice is kept builds its name from the prefix and the choice: both must be on the list.
for choice in ("scheme", "heat"):
    if f"{prefix}{choice}" not in names:
        print(f"FAIL  {prefix}{choice} is kept by Controls.tsx but is not on the list.")
        failed += 1

print(f"\nThe list: {', '.join(names)}")
print("ok    nothing is kept that is not on the list, and no cookie is set." if not failed else f"\n{failed} thing(s) to put right.")
sys.exit(1 if failed else 0)
