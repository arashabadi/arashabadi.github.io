def closeness(target):
    nearest = cKDTree(cells[target]).query(cells[eligible])[0]
    return np.array([(nearest <= r).mean() for r in radii])

# Chance: the same cells in the same places, but the name "target" goes to other cells
others = np.flatnonzero(~reference)
shuffled = np.empty((999, len(radii)))
for i in range(len(shuffled)):
    fake = np.zeros(len(cells), bool)
    fake[rng.choice(others, target.sum(), replace=False)] = True
    shuffled[i] = closeness(fake)

low, high = np.percentile(shuffled, [2.5, 97.5], axis=0)
p = (1 + (shuffled >= g).sum(axis=0)) / (1 + len(shuffled))
for i, r in enumerate(radii):
    print(f"{r} µm: seen {g[i]:.0%}, by chance {low[i]:.0%} to {high[i]:.0%}, p = {p[i]:.3f}")
