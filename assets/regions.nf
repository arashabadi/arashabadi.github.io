/* Teaching example only. The site inserts the two Python cells at build time. */
nextflow.enable.dsl = 2
params.mode = 'compare'

process COUNT {
    output:
    path 'regions.json'
    path 'counts.txt'
    script:
    '''
    python3 - > counts.txt <<'PY'
import json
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
with open("regions.json", "x") as out:
    json.dump(regions, out)
PY
    '''
}

process COMPARE {
    input:
    path summary
    output:
    path 'contrast.txt'
    script:
    '''
    python3 - > contrast.txt <<'PY'
import json
with open("regions.json") as data:
    regions = json.load(data)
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
PY
    '''
}

workflow {
    if (!(params.mode in ['count', 'compare'])) {
        error 'Choose --mode count or --mode compare'
    }
    COUNT()
    COUNT.out[1].view { it.text.trim() }
    if (params.mode == 'compare') {
        COMPARE(COUNT.out[0])
        COMPARE.out.view { it.text.trim() }
    }
}
