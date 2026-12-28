#!/usr/bin/env bash
# Builds the whole site into .build/docs. Everything after the name goes to Quarto.
set -euo pipefail
cd "$(dirname "$0")/.."
python3 tools/assemble.py
rm -rf .build/docs
(cd .build && nice -n 10 quarto render --no-execute "$@")
# Smaller scripts and styles, with the esbuild that comes with Quarto. The readable ones are in site/
esbuild=$(find "$(quarto --paths | head -1)/tools" -name esbuild -type f | head -1)
find .build/docs \( -name '*.js' -o -name '*.css' \) -print0 | xargs -0 "$esbuild" --minify --charset=utf8 --log-level=warning --allow-overwrite --outdir=.build/docs --outbase=.build/docs
touch .build/docs/.nojekyll # GitHub publishes the files as they are
echo "The site is in .build/docs. Look at it with: python3 -m http.server 4180 -d .build/docs"
