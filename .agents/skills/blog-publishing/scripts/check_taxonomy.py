#!/usr/bin/env python3
"""Gate: no categories field; every post carries exactly one nature tag
(思考/产品/随笔, en Thinking/Products/Essays) plus topic tags; published posts have tags.
User decision 2026-12-24: nature is a tag, not a category. Product articles
additionally link from data/featured_projects.yaml articles list."""
import pathlib, re, sys
NATURE = {"思考", "产品", "随笔", "Thinking", "Products", "Essays"}
root = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else ".")
fail = []
for f in sorted((root / "content/posts").glob("*.md")):
    text = f.read_text()
    if f.name.startswith("_index") or not text.startswith("---"):
        continue
    fm = text.split("---", 2)[1]
    if re.search(r"^categories:", fm, re.M):
        fail.append(f"{f.name}: categories field must not exist (nature is a tag)")
    m = re.search(r"^tags:\s*\[(.*?)\]", fm, re.M)
    tags = re.findall(r'"([^"]+)"', m.group(1)) if m else []
    nature = [x for x in tags if x in NATURE]
    if len(nature) != 1:
        fail.append(f"{f.name}: nature tags={nature} (want exactly one of {sorted(NATURE)})")
    if "draft: false" in fm and not tags:
        fail.append(f"{f.name}: published post without tags")
if fail:
    print("TAXONOMY FAIL")
    for x in fail:
        print(" -", x)
    sys.exit(1)
print("taxonomy ok")
