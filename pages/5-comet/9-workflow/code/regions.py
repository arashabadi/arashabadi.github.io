# One invented mouse. Each list holds hits (1) and misses (0) within 20 µm.
regions = {
    "Dense": ([1, 1, 1], [1]),
    "Sparse": ([0], [0, 0, 0]),
}

for name, (positive, negative) in regions.items():
    for group in (positive, negative):
        if any(hit not in (0, 1) for hit in group):
            raise ValueError("Use one 0 or 1 per reviewed B cell")
    print(name, "positive", sum(positive), "/", len(positive),
          "negative", sum(negative), "/", len(negative))
