def difference(positive, negative):
    if not positive or not negative:
        return "unestimable"
    gap = sum(positive) / len(positive) - sum(negative) / len(negative)
    return f"{100 * gap:g} percentage points"

all_pos, all_neg = [], []
for name, (positive, negative) in regions.items():
    print(name, difference(positive, negative))
    all_pos.extend(positive)
    all_neg.extend(negative)

print("Pooled", difference(all_pos, all_neg))
