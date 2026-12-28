import numpy as np
from scipy import ndimage as ndi
from scipy.stats import spearmanr

rng = np.random.default_rng(2)
size, um = 512, 1.0                                          # pixels, and µm for one pixel
yy, xx = np.mgrid[:size, :size]
tissue = np.hypot(xx - 256, yy - 256) < 235

def cells(field, n):
    """n cells with a radius of 5 µm. They like the bright parts of the field"""
    p = (field * tissue).ravel()
    spots = np.zeros(size * size)
    spots[rng.choice(size * size, n, replace=False, p=p / p.sum())] = 1
    return ndi.maximum_filter(spots.reshape(size, size), footprint=np.hypot(*np.mgrid[-5:6, -5:6]) <= 5)

hill = np.exp(-np.hypot(xx - 170, yy - 200) ** 2 / 6000) + np.exp(-np.hypot(xx - 350, yy - 330) ** 2 / 6000)
a, b = cells(hill + 0.1, 500), cells(hill + 0.1, 500)
b[a > 0] = 0                                                 # no cell carries both markers
images = [ndi.gaussian_filter(m * 1000, 1) + rng.normal(100, 20, m.shape) for m in (a, b)]

def compare(images, bin_um, origin=0, valid=tissue):
    n = round(bin_um / um)
    means = []
    for y in range(origin, size - n + 1, n):
        for x in range(origin, size - n + 1, n):
            window = np.s_[y:y + n, x:x + n]
            inside = valid[window]
            if inside.mean() >= 0.75:
                means.append([image[window][inside].mean() for image in images])
    means = np.array(means)
    return len(means), spearmanr(means[:, 0], means[:, 1]).statistic

for bin_um in [8, 16, 32, 64]:
    n, rho = compare(images, bin_um)
    _, moved = compare(images, bin_um, origin=bin_um // 2)
    print(f"{bin_um:2} µm: {n:4} bins, rho {rho:+.2f}, with the grid moved {moved:+.2f}")
