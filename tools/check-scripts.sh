#!/usr/bin/env bash
# Can every script be read as a module?
set -euo pipefail
cd "$(dirname "$0")/.."
n=0
while IFS= read -r file; do
    node --check --input-type=module <"$file" || { echo "in $file"; exit 1; }
    n=$((n + 1))
done < <(find site pages -name '*.js')
echo "$n scripts"
