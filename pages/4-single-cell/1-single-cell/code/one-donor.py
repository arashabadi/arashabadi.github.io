from scipy import stats

rng = np.random.default_rng(0)

def study(donors=3, cells=200, between=1.0):
    """Two groups of donors. Nothing is different between the groups."""
    donor_mean = rng.normal(5, between, (2, donors, 1))
    return donor_mean + rng.normal(0, 2, (2, donors, cells))

wrong = right = 0
for _ in range(1000):
    a, b = study()
    wrong += stats.ttest_ind(a.ravel(), b.ravel()).pvalue < 0.05
    right += stats.ttest_ind(a.mean(axis=1), b.mean(axis=1)).pvalue < 0.05
print("1000 studies without any real difference")
print(f"cells as samples:  {wrong / 10:.0f}% say “found something”")
print(f"donors as samples: {right / 10:.0f}% say “found something”")
