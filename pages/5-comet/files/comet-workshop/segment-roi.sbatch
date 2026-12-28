#!/usr/bin/env bash
#SBATCH --job-name=comet-segment
#SBATCH --partition=short
#SBATCH --ntasks=1
#SBATCH --cpus-per-task=4
#SBATCH --mem=16G
#SBATCH --time=02:00:00
#SBATCH --output=%x-%j.log

set -euo pipefail

if [[ $# -ne 2 ]]; then
    echo 'Usage: sbatch --chdir=/path/to/kit /path/to/kit/segment-roi.sbatch /path/to/settings.json /path/to/python' >&2
    exit 2
fi

runner="$PWD/run-notebook.sbatch"
notebook="$PWD/02-segment-and-review.ipynb"
if [[ ! -r "$runner" || ! -r "$notebook" ]]; then
    echo 'Use --chdir to point to the folder containing the extracted COMET kit.' >&2
    exit 2
fi
if [[ ! -r "$1" || ! -x "$2" ]]; then
    echo 'Provide a readable settings.json and the executable Python from your COMET environment.' >&2
    exit 2
fi

exec bash "$runner" "$notebook" "$1" "$2"
