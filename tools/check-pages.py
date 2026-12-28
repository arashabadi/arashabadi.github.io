#!/usr/bin/env python3
"""Does every page have its parts, and is nothing private in the repository?"""
import re
import subprocess
import sys

import pages as P

PROPS = {f.stem for f in (P.SITE / 'pictures' / 'mirza').glob('*.svg')}
ART = set(re.findall(r'^  (\w+)\(x, C', (P.SITE / 'figures' / 'figures.js').read_text().split('export const ART', 1)[1], re.M))
PRIVATE = [r'/Users/(?!\w*[<$])\w+', r'/private/(?:tmp|var)', r'(?<![\d.])\(?\d{3}\)?[ -]\d{3}-\d{4}(?!\d)', r'BEGIN [A-Z ]*PRIVATE KEY', r'\bgh[pousr]_\w{20,}', r'\bsk-\w{20,}']

faults = []
for p in P.ALL:
    say = lambda text: faults.append(f'{p.folder.relative_to(P.ROOT)}: {text}')
    need = ['title', 'description'] + (['mirza', 'says'] if p.id != 'index' else [])
    for field in need:
        if field not in p.head:
            say(f'the header has no "{field}"')
    if p.head.get('mirza', 'robot') not in PROPS:
        say(f'Mirza has nothing called {p.head["mirza"]}. There is: {", ".join(sorted(PROPS))}')
    for name in re.findall(r'\[(\w+)\]\{\.art\}', p.text):
        if name not in ART:
            say(f'there is no drawing called {name} in site/figures/figures.js')
    for name in re.findall(r'["(](?:\.\./)?files/([^")#]+)', p.text):
        if name not in P.files() and name != 'comet-workshop/comet-segmentation-kit.zip':  # assemble.py makes the kit
            say(f'files/{name} does not exist')
    if p.part not in ('0-home', '1-main', '2-lab') and not {'short', 'unfinished'} & set(p.head):
        say('a protocol needs "short" in its header, or "unfinished: true"')

for name in subprocess.check_output(['git', 'ls-files', '-co', '--exclude-standard'], cwd=P.ROOT, text=True).split('\n'):
    file = P.ROOT / name
    if not file.is_file() or file.suffix in ('.webp', '.png', '.PNG', '.jpg', '.woff2', '.zip', '.svg') or name == 'tools/check-pages.py':
        continue
    for n, line in enumerate(file.read_text(errors='ignore').split('\n'), 1):
        if any(re.search(q, line) for q in PRIVATE):
            faults.append(f'{name}:{n} looks private: {line.strip()[:90]}')

print('\n'.join(faults) or f'{len(P.ALL)} pages, {len(ART)} drawings')
sys.exit(bool(faults))
