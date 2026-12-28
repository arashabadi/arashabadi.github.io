import numpy as np

rng = np.random.default_rng(0)
tissue = np.zeros((200, 200), bool)
tissue[:, :20] = True                                        # 90% of this patch is empty glass
nuclear = np.where(tissue, rng.gamma(2, 300, tissue.shape), rng.normal(40, 5, tissue.shape))

def scale(plane, pixels):
    low, high = np.percentile(plane[pixels], [1, 99])
    return high, np.clip((plane - low) / (high - low), 0, 1)

everywhere = np.ones_like(tissue)
for name, pixels in [("tissue only", tissue), ("whole patch", everywhere)]:
    high, plane = scale(nuclear, pixels)
    print(f"{name}: white begins at {high:.0f}, {(plane[tissue] == 1).mean():.0%} of the tissue is plain white")
