#!/usr/bin/env python3
"""Replace the placeholder domain with your real site address in every SEO file.

Usage:
    python3 scripts/set-site-url.py https://username.github.io/meloglass
    python3 scripts/set-site-url.py https://meloglass.ir
"""
import pathlib
import sys

PLACEHOLDER = "https://YOUR-DOMAIN.example"
FILES = ["index.html", "robots.txt", "sitemap.xml"]

if len(sys.argv) != 2 or not sys.argv[1].startswith("http"):
    sys.exit(__doc__)

url = sys.argv[1].rstrip("/")
root = pathlib.Path(__file__).resolve().parent.parent / "site"
for name in FILES:
    p = root / name
    text = p.read_text(encoding="utf-8")
    p.write_text(text.replace(PLACEHOLDER, url), encoding="utf-8")
    print("updated", p.relative_to(root.parent))
