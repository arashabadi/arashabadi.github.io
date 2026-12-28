import scanpy as sc

adata = sc.datasets.pbmc3k()
adata.var_names_make_unique()
adata.var["mt"] = adata.var_names.str.startswith("MT-")
sc.pp.calculate_qc_metrics(
    adata, qc_vars=["mt"], percent_top=None, log1p=False, inplace=True
)
print("cells, genes:", adata.shape, " mitochondrial genes:", int(adata.var["mt"].sum()))
three = ["n_genes_by_counts", "total_counts", "pct_counts_mt"]
print(adata.obs[three].describe(percentiles=[0.05, 0.5, 0.95]).loc[["5%", "50%", "95%", "max"]].round(1).to_string())
