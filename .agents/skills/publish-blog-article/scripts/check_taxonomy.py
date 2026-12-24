#!/usr/bin/env python3
"""Gate: every post has exactly one category from the allowed set; published posts have tags.
Taxonomy (user decision 2026-12-24): categories = 思考/产品/随笔 (en: Thinking/Products/Essays),
exactly one per post, marking article nature. Tags mark topic only, never nature.
Product articles additionally link from data/featured_projects.yaml articles list."""
import pathlib, re, sys
ALLOWED = {"思考", "产品", "随笔", "Thinking", "Products", "Essays"}
root = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else ".")
fail = []
for f in sorted((root / "content/posts").glob("*.md")):
    text = f.read_text()
    if not text.startswith("---"):
        continue
    fm = text.split("---", 2)[1]
    m = re.search(r"^categories:\s*\[(.*?)\]", fm, re.M)
    cats = re.findall(r'"([^"]+)"', m.group(1)) if m else []
    if len(cats) != 1 or cats[0] not in ALLOWED:
        fail.append(f"{f.name}: categories={cats} (want exactly one of {sorted(ALLOWED)})")
    if "draft: false" in fm and not re.search(r"^tags:\s*\[.+\]", fm, re.M):
        fail.append(f"{f.name}: published post without tags")
if fail:
    print("TAXONOMY FAIL")
    for x in fail:
        print(" -", x)
    sys.exit(1)
print("taxonomy ok")
