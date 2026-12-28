markers = {"T": "CD3D", "B": "MS4A1", "NK": "NKG7", "monocyte": "LST1", "platelet": "PPBP"}

table = sc.get.obs_df(adata, keys=list(markers.values()) + ["groups_1.0"])
share = table.groupby("groups_1.0", observed=True).agg(lambda x: (x > 0).mean())
share.insert(0, "cells", table["groups_1.0"].value_counts())
print("share of cells in which the gene was seen")
print(share.round(2).to_string())
