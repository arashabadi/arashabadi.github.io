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
# INSERT regions.py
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
# INSERT compare.py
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
