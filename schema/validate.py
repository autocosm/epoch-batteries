#!/usr/bin/env python3
"""Validate spec records, the document registry and the conflict register.

Usage: python3 schema/validate.py [files...]
With no arguments, validates everything under schema/examples/.
Requires: pip install jsonschema
"""
import json, sys, pathlib
from jsonschema import Draft202012Validator, FormatChecker
from referencing import Registry, Resource

here = pathlib.Path(__file__).parent
schemas = {p.name: json.loads(p.read_text()) for p in here.glob("*.schema.json")}
registry = Registry().with_resources((s["$id"], Resource.from_contents(s)) for s in schemas.values())

def validator_for(path):
    name = path.name
    key = "documents.schema.json" if name.startswith("documents") else "conflicts.schema.json" if name.startswith("conflicts") else "product-spec.schema.json"
    return Draft202012Validator(schemas[key], registry=registry, format_checker=FormatChecker())

files = [pathlib.Path(a) for a in sys.argv[1:]] or sorted((here / "examples").glob("*.json"))
docs = {}
reg = here / "examples" / "documents.json"
if reg.exists():
    docs = {d["id"] for d in json.loads(reg.read_text())}
failed = 0
for f in files:
    data = json.loads(f.read_text())
    errors = sorted(validator_for(f).iter_errors(data), key=lambda e: list(e.absolute_path))
    # every cited doc must be registered
    cited = set()
    def walk(o):
        if isinstance(o, dict):
            if isinstance(o.get("doc"), str): cited.add(o["doc"])
            for v in o.values(): walk(v)
        elif isinstance(o, list):
            for v in o: walk(v)
    walk(data)
    if isinstance(data, dict): cited.update(data.get("documents", []))
    missing = sorted(c for c in cited if docs and c not in docs)
    status = "ok" if not errors and not missing else "FAIL"
    print(f"{status:4} {f}")
    for e in errors[:20]:
        print("     /" + "/".join(map(str, e.absolute_path)) + ": " + e.message[:200])
    for m in missing:
        print("     unregistered document: " + m)
    failed += status != "ok"
sys.exit(1 if failed else 0)
