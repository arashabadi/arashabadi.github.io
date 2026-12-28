sc.pp.normalize_total(adata, target_sum=10_000)
sc.pp.log1p(adata)
sc.pp.highly_variable_genes(adata, n_top_genes=2_000)
sc.pp.pca(adata, n_comps=30, mask_var="highly_variable", random_state=0)
sc.pp.neighbors(adata, n_neighbors=15, n_pcs=25, random_state=0)
sc.tl.umap(adata, random_state=0)

for resolution in [0.2, 1.0, 3.0]:
    name = f"groups_{resolution}"
    sc.tl.leiden(adata, resolution=resolution, key_added=name,
                 flavor="igraph", n_iterations=2, random_state=0)
    print(f"resolution {resolution}: {adata.obs[name].nunique()} groups")
