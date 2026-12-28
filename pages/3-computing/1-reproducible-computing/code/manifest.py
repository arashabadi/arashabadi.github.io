import csv
from pathlib import Path

# Four invented images, and the table that should describe them
images = Path("images")
images.mkdir(exist_ok=True)
for name in ["s1.tif", "s2.tif", "s3.tif", "s4_new.tif"]:
    (images / name).write_text("pixels of " + name)
Path("manifest.csv").write_text("specimen,mouse,treatment,file\n"
                                "s1,m1,control,s1.tif\n"
                                "s2,m1,control,s2.tif\n"
                                "s3,m2,treated,s3.tif\n"
                                "s4,m3,treated,s4.tif\n")

rows = list(csv.DictReader(open("manifest.csv")))
listed = [row["file"] for row in rows]
found = {path.name for path in images.iterdir()}

print("rows:", len(rows), " mice:", len({row["mouse"] for row in rows}))
print("a name stands twice:", len(listed) != len(set(listed)))
print("in the table, not in the folder:", sorted(set(listed) - found))
print("in the folder, not in the table:", sorted(found - set(listed)))
