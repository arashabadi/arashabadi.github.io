#!/usr/bin/env python3
"""Puts the site together in .build/, a copy that Quarto reads. Git ignores it, and you never edit it.

    python3 tools/assemble.py            once
    python3 tools/assemble.py --watch    again after every change, for tools/preview.sh

Only files that changed are written, so a preview loads only those pages again.
"""
import json
import re
import subprocess
import sys
import time

import pages as P

FRAME = {'template.html', 'page.lua', 'header.html', 'footer.html'}  # read while building, never published
KEEP = ('docs/', '.quarto/')  # what Quarto writes


def lab():
    """The way through the lab protocols. page.lua draws the menu of a protocol from it"""
    parts = []
    for part, info in P.PARTS.items():
        mine = [p for p in P.ALL if p.part == part]
        ready = [[p.id, p.head['short']] for p in mine if 'short' in p.head]
        if ready:
            parts.append({'name': info['name'], 'pages': ready, 'later': [p.id for p in mine if 'unfinished' in p.head]})
    return {'home': ['Lab protocols', '/lab/index.html'], 'parts': parts}


def wanted():
    """path in .build -> its text, or the file to copy"""
    out = {f'{p.id}.qmd': re.sub(r'(?<=["(])(?:\.\./)?files/', '/assets/', p.text) for p in P.ALL}
    out |= {f'assets/{name}': file for name, file in P.files().items()}
    for file in P.SITE.rglob('*'):
        inside = file.relative_to(P.SITE).as_posix()
        if file.is_file() and file.name not in ('README.md', '.DS_Store'):
            if inside.startswith('pictures/mirza/'):
                inside = inside.replace('pictures/', 'frame/', 1)
            out[f'frame/{inside}' if inside in FRAME else inside] = file
    names = {'home/line': [], 'lesson': [], 'page': []}
    out['frame/map.json'] = json.dumps({'lab': lab(), 'scripts': {n: P.scripts(f'/scripts/{n}.js') for n in names}})
    return out


def write():
    want, changed = wanted(), 0
    for place, what in want.items():
        file, new = P.BUILD / place, what.encode() if isinstance(what, str) else what.read_bytes()
        if not file.exists() or file.read_bytes() != new:
            file.parent.mkdir(parents=True, exist_ok=True)
            file.write_bytes(new)
            changed += 1
    for file in list(P.BUILD.rglob('*')):  # what has no source any more goes
        place = file.relative_to(P.BUILD).as_posix()
        if file.is_file() and not place.startswith(KEEP) and place not in want:
            file.unlink()
            changed += 1
    print(f'{len(P.ALL)} pages, {len(want)} files in .build, {changed} changed')


if __name__ == '__main__':
    write()
    seen = None
    while '--watch' in sys.argv:
        now = {f: f.stat().st_mtime for d in (P.PAGES, P.SITE) for f in d.rglob('*') if f.is_file()}
        if seen is not None and now != seen:
            subprocess.run([sys.executable, __file__])  # a new process, so that a new page is found too
        seen = now
        time.sleep(1)
