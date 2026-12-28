#!/usr/bin/env bash
# Everything to run before a commit, in a few seconds. It changes nothing.
#   tools/check.sh            all of it. The links are only looked at if the site is built (tools/build.sh)
#   tools/check.sh --quick    only the checks that read the sources
set -uo pipefail
cd "$(dirname "$0")/.."
bad=0
step() { printf '%-42s' "$1"; shift; if out=$("$@" 2>&1); then tail -1 <<<"$out"; else echo "FAULT"; sed 's/^/    /' <<<"$out"; bad=1; fi; }

step "The shape of every page"        python3 tools/check-pages.py
step "The lab protocols are complete"  python3 tools/check-lessons.py
step "One version everywhere"         python3 tools/version.py --check
step "The site fits together"         python3 tools/assemble.py
if command -v node >/dev/null; then step "The scripts can be read" tools/check-scripts.sh; else echo "The scripts: skipped, they need Node"; fi
if [ "${1:-}" != "--quick" ]; then
    if [ -d .build/docs ]; then step "Every link and every file" python3 tools/check-links.py
    else echo "The links: skipped. They need tools/build.sh"; fi
fi
[ $bad = 0 ] && echo "All good" || { echo "Something needs your eyes"; exit 1; }
