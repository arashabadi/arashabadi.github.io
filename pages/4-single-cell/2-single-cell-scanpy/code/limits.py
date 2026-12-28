genes = adata.obs["n_genes_by_counts"]
mito = adata.obs["pct_counts_mt"]

print("lost to each limit, alone:")
print("  fewer than 200 genes:", int((genes < 200).sum()))
print("  2500 genes or more:  ", int((genes >= 2500).sum()))
print("  5% mitochondrial:    ", int((mito >= 5).sum()))

keep = genes.between(200, 2500, inclusive="left") & (mito < 5)
adata = adata[keep].copy()
adata.layers["counts"] = adata.X.copy()
print("kept:", adata.n_obs, "of", len(keep), "cells")
