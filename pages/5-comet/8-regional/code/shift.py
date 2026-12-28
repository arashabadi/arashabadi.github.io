# Chance that keeps the clumps: slide one marker over the other, and compare again
bin_um = 32
seen = compare(images, bin_um)[1]
moved = []
for _ in range(500):
    by = rng.integers(64, size - 64, 2)
    both = tissue & np.roll(tissue, by, axis=(0, 1))         # only where tissue still lies on tissue
    moved.append(compare([images[0], np.roll(images[1], by, axis=(0, 1))], bin_um, valid=both)[1])
low, high = np.percentile(moved, [2.5, 97.5])
print(f"seen: {seen:+.2f}")
print(f"after sliding: {low:+.2f} to {high:+.2f}")
print(f"as high as seen: {np.sum(np.array(moved) >= seen)} of {len(moved)}")
