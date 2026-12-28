import hashlib
import numpy as np

def analysis(seed=None):
    """A small bootstrap: how sure are we of the mean of five animals?"""
    animals = np.array([4.1, 5.0, 3.6, 4.8, 4.4])
    rng = np.random.default_rng(seed)
    means = rng.choice(animals, size=(1000, 5)).mean(axis=1)
    return np.percentile(means, [2.5, 97.5]).round(3)

def fingerprint(result):
    return hashlib.sha256(result.tobytes()).hexdigest()[:8]

first, second = analysis(seed=0), analysis(seed=0)
print("interval:", first)
print("run 1:", fingerprint(first))
print("run 2:", fingerprint(second))
print("the same:", fingerprint(first) == fingerprint(second))
