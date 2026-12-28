import anndata as ad
import numpy as np
import pandas as pd

genes = ["MS4A1", "NKG7", "LST1", "CD3D", "ACTB", "MT-CO1"]
counts = np.array([[6, 0, 0, 0, 9, 3],
                   [0, 7, 0, 2, 8, 2],
                   [0, 0, 8, 0, 9, 3],
                   [0, 0, 0, 5, 7, 2],
                   [5, 0, 0, 0, 8, 2],
                   [0, 0, 0, 0, 1, 9]])
adata = ad.AnnData(counts,
                   obs=pd.DataFrame({"donor": ["d1", "d1", "d1", "d2", "d2", "d2"]}, index=[f"cell{i}" for i in range(1, 7)]),
                   var=pd.DataFrame(index=genes))

print("cells, genes:", adata.shape)
print("raw counts:", bool((adata.X >= 0).all() and (adata.X == adata.X.astype(int)).all()))
print("zeros:", f"{(adata.X == 0).mean():.0%}")
print("molecules in each cell:", adata.X.sum(axis=1))
