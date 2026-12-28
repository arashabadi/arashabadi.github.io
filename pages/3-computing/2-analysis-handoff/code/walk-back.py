import csv
import hashlib
import json
from pathlib import Path

def fingerprint(file):
    return hashlib.sha256(Path(file).read_bytes()).hexdigest()[:12]

# Monday: the analysis runs and leaves a receipt
Path("cells.csv").write_text("cell,mouse,area\n1,m1,80\n2,m1,120\n3,m2,95\n4,m2,105\n")
Path("settings.json").write_text(json.dumps({"min_area": 90}))
rows = list(csv.DictReader(open("cells.csv")))
kept = [r for r in rows if float(r["area"]) >= json.loads(Path("settings.json").read_text())["min_area"]]
receipt = {"cells kept": len(kept),
           "cells.csv": fingerprint("cells.csv"),
           "settings.json": fingerprint("settings.json")}
Path("receipt.json").write_text(json.dumps(receipt, indent=2))

# Thursday: somebody tidies the settings
Path("settings.json").write_text(json.dumps({"min_area": 100}))

# In a year: you hold the number and walk back
old = json.loads(Path("receipt.json").read_text())
print("the figure says:", old["cells kept"], "cells")
for file in ["cells.csv", "settings.json"]:
    print(f"{file:14}", "the same file" if fingerprint(file) == old[file] else "CHANGED since the run")
