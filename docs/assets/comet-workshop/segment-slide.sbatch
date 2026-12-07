#!/usr/bin/env bash
#SBATCH --job-name=comet-slide
#SBATCH --partition=amperenodes-medium
#SBATCH --ntasks=1
#SBATCH --cpus-per-task=16
#SBATCH --mem=128G
#SBATCH --time=24:00:00
#SBATCH --gres=gpu:1
#SBATCH --output=%x-%j.log

set -euo pipefail

if [[ $# -ne 3 ]]; then
    echo 'Usage: sbatch --chdir=/path/to/run segment-slide.sbatch /path/to/samples.csv PIXEL_SIZE_UM PIPELINE_REVISION' >&2
    exit 2
fi
if [[ ! -r "$1" || ! -r "$PWD/sp-segment-local.config" ]]; then
    echo 'Provide a readable samplesheet and put sp-segment-local.config in the --chdir folder.' >&2
    exit 2
fi
for program in java nextflow apptainer; do
    if ! command -v "$program" >/dev/null 2>&1; then
        echo "Make $program available in your shell before submitting this job." >&2
        exit 2
    fi
done

export APPTAINER_CACHEDIR="$PWD/apptainer-cache"
mkdir -p "$APPTAINER_CACHEDIR" "$PWD/containers"

exec nextflow run WEHI-SODA-Hub/sp_segment -r "$3" -profile apptainer \
    -c "$PWD/sp-segment-local.config" -work-dir "$PWD/nxf-work" -resume \
    --input "$1" --outdir "$PWD/results" --container_cache_dir "$PWD/containers" \
    --pixel_size_microns "$2"
