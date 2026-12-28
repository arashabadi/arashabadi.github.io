import numpy as np

truth = np.zeros((40, 120), int)                             # five cells, drawn by hand
for i, x in enumerate([4, 26, 48, 74, 98], 1):
    truth[10:30, x:x + 18] = i
masks = truth.copy()                                         # what a program found
masks[10:30, 4:44] = 1                                       # it joined cells 1 and 2
masks[truth == 3] = 0                                        # it missed cell 3
masks[20:30, 74:92] = 9                                      # it cut cell 4 in two
marker = np.where(truth == 1, 900, 100)                      # only cell 1 carries the marker

for cell in range(1, 6):
    inside = masks[truth == cell]
    owners = [m for m in np.unique(inside) if m and (inside == m).mean() > 0.2]
    if not owners:
        print(f"cell {cell}: missed, it is never measured")
        continue
    mask = masks == owners[0]
    guests = [int(k) for k in np.unique(truth[mask]) if k not in (0, cell) and mask[truth == k].mean() > 0.2]
    word = f"split into {len(owners)}" if len(owners) > 1 else f"merged with cell {guests[0]}" if guests else "good"
    print(f"cell {cell}: {word}, marker {marker[truth == cell].mean():.0f}, measured {marker[mask].mean():.0f}")
