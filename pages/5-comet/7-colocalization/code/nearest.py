import numpy as np
from scipy.spatial import cKDTree

rng = np.random.default_rng(1)
side = 400                                                   # µm
cells = rng.uniform(0, side, (1500, 2))
nests = np.array([[110, 130], [280, 270]])
far = np.linalg.norm(cells[:, None] - nests, axis=2).min(axis=1)
target = rng.random(len(cells)) < np.where(far < 45, 0.6, 0.02)
reference = ~target & (rng.random(len(cells)) < np.where(far < 60, 0.5, 0.03))

radii = np.array([10, 20, 30])
border = np.minimum(cells, side - cells).min(axis=1)
eligible = reference & (border >= radii.max())               # its whole neighborhood was seen

nearest = cKDTree(cells[target]).query(cells[eligible])[0]
g = np.array([(nearest <= r).mean() for r in radii])

print("reference cells:", reference.sum(), " far enough from the border:", eligible.sum(), " targets:", target.sum())
for r, share in zip(radii, g):
    print(f"within {r} µm of a target: {share:.0%}")
