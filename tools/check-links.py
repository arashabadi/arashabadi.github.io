#!/usr/bin/env python3
"""Does every link inside the built site lead somewhere? Reads .build/docs, asks no other site."""
import re
import sys
from urllib.parse import unquote

import pages as P

if not P.OUT.is_dir():
    sys.exit('Build the site first: tools/build.sh')
html = {f: f.read_text() for f in P.OUT.rglob('*.html')}
ids = {f: set(re.findall(r'\bid="([^"]+)"', t)) for f, t in html.items()}
HOME = {'about', 'projects', 'publications', 'top'} | set(re.findall(r'^  "#([\w-]+)":', (P.SITE / 'scripts/home/line.js').read_text(), re.M))
faults, count = [], 0


def look(file, link):
    global count
    path, _, mark = link.partition('#')
    path = unquote(path.split('?')[0])
    there = file if not path else P.OUT / path[1:] if path.startswith('/') else file.parent / path
    there = there.resolve()
    if there.is_dir():
        there /= 'index.html'
    count += 1
    where = file.relative_to(P.OUT)
    if not there.exists():
        faults.append(f'{where}: {link} does not exist')
    elif mark and there in ids and unquote(mark) not in ids[there] and not (there == P.OUT / 'index.html' and mark in HOME):
        faults.append(f'{where}: {link} has no such part')


for file, text in html.items():
    for link in re.findall(r'\b(?:href|src)="([^"]*)"', re.sub(r'(?s)<svg class="sprite".*?</svg>|<pre.*?</pre>', '', text)):
        if link and not re.match(r'[a-z]+:|//', link) and not link.startswith('#i-'):
            look(file, link)
for file in P.OUT.rglob('*.js'):
    for link in re.findall(r'(?:\bfrom ?|\bimport ?\(?)"([^"]+)"', file.read_text()):
        look(file, link)
for file in P.OUT.rglob('*.css'):
    for link in re.findall(r'url\(["\']?([^"\')]+)', file.read_text()):
        if not link.startswith('data:'):
            look(file, link)
print('\n'.join(sorted(set(faults))) or f'{count} links in {len(html)} pages')
sys.exit(bool(faults))
