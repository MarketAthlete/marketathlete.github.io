#!/usr/bin/env python3
"""Check the text colours of both schemes: is each one readable on its ground?

Run it from the top of the repository:

    python3 -I scripts/check-contrast.py

It reads the colours written in src/app/globals.css (the two schemes) and the six tone values in
src/data/site.ts, and measures each pair of text and ground the way the web's accessibility guidance does.
Reading text must reach 7 to 1, notes and links 4.5 to 1, and the words on the main button 4.5 to 1. A mark that
is not text (the "You are here" dot, and each ring of the clock in the desk's room) must reach 3 to 1.

It exits with 1 if a pair falls short. It uses only Python's standard library and never goes online.
"""
import re
import sys
from pathlib import Path

root = Path(__file__).resolve().parent.parent
css = (root / "src/app/globals.css").read_text(encoding="utf-8")
site = (root / "src/data/site.ts").read_text(encoding="utf-8")

tone = {k: v for k, v in re.findall(r'^\s*(primary|deep|mid|tint|onDark|onDarkSoft):\s*"(#[0-9a-fA-F]{6})"', site, re.M)}
names = {"primary": "--tone-primary", "deep": "--tone-deep", "mid": "--tone-mid", "tint": "--tone-tint",
         "onDark": "--tone-on-dark", "onDarkSoft": "--tone-on-dark-soft"}
if len(tone) != 6:
    sys.exit("check-contrast: could not read the six tone values from src/data/site.ts")


def block(selector):
    """Every block written for exactly this selector, read together (the clock's colours have a block of their own)."""
    found = list(re.finditer(r"(?m)^" + re.escape(selector) + r"\s*\{(.*?)\}", css, re.S))
    if not found:
        sys.exit(f"check-contrast: no {selector} block in globals.css")
    out = {}
    for m in found:
        out.update(re.findall(r"(--[\w-]+):\s*([^;]+);", m.group(1)))
    return out


def resolve(value, scheme):
    value = value.strip()
    m = re.fullmatch(r"var\((--[\w-]+)\)", value)
    if m:
        name = m.group(1)
        for key, var in names.items():
            if var == name:
                return tone[key]
        return resolve(scheme[name], scheme)
    return value


def luminance(hexa):
    parts = [int(hexa[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    parts = [c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4 for c in parts]
    return 0.2126 * parts[0] + 0.7152 * parts[1] + 0.0722 * parts[2]


def ratio(a, b):
    la, lb = sorted((luminance(a), luminance(b)), reverse=True)
    return (la + 0.05) / (lb + 0.05)


asia = block(":root")
newyork = {**asia, **block(':root[data-scheme="newyork"]')}
low = block(':root[data-heat="low"]')

checks = [
    ("--ink", "--ground", 7), ("--ink", "--surface", 7), ("--ink-soft", "--ground", 7), ("--ink-soft", "--surface", 7),
    ("--ink-note", "--ground", 4.5), ("--ink-note", "--surface", 4.5),
    ("--flame", "--ground", 4.5), ("--flame", "--surface", 4.5), ("--pilot", "--ground", 4.5),
    ("--on-flame", "--flame-fill", 4.5),
]
# The walk on the first screen and the plan that pops out over every room. The words of a stop sit on the page's
# ground and the plan's window on the raised surface, both measured above. The "You are here" dot is a mark, not
# text: it needs 3 to 1 to be seen, on the surface of the plan's window and of the walk's floor as well.
checks += [("--pilot", "--surface", 3)]
# The clock in the desk's room: a colour for each session's ring, drawn on the page's ground. A ring is a mark, not
# text, so it needs 3 to 1. (Its words are in the key beside it, in the ink of the page.)
checks += [(name, "--ground", 3) for name in ("--band-globex", "--band-sydney", "--band-tokyo", "--band-hongkong",
                                              "--band-frankfurt", "--band-london", "--band-ny-am", "--band-ny-pm",
                                              "--band-ny-close")]
failed = 0
for label, base in (("Asia", asia), ("New York", newyork)):
    for heat, scheme in (("", base), (" at Low heat", {**base, **low})):
        for fg, bg, need in checks:
            a, b = resolve(scheme[fg], scheme), resolve(scheme[bg], scheme)
            r = ratio(a, b)
            ok = r >= need
            failed += not ok
            if not ok or not heat:
                print(f"{'ok  ' if ok else 'FAIL'}  {label}{heat}: {fg} {a} on {bg} {b}  {r:.2f} to 1 (needs {need})")
print("\nok    every pair of text and ground is readable in both schemes, at every heat." if not failed
      else f"\n{failed} pair(s) fall short.")
sys.exit(1 if failed else 0)
