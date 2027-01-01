#!/usr/bin/env python3
"""Puts the site together in .build/, a copy that Quarto reads. Git ignores it, and you never edit it.

    python3 tools/assemble.py            once
    python3 tools/assemble.py --watch    again after every change, for tools/preview.sh

Only files that changed are written, so a preview loads only those pages again.
"""
import html
import io
import json
import re
import subprocess
import sys
import time
import zipfile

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


def fence(text, kind):
    return f'~~~{{.{kind}}}\n{text.rstrip()}\n~~~\n'


def lesson(p):
    """The text of a protocol, with its code, what the code printed, the experiments and the game in their places"""
    def block(m):
        name = m[1]
        return (f'::: {{.code-here data-file="{name}"}}\n\n' + fence(P.code(p, name), 'python')
                + '\n::: {.printed}\n\nWhat it printed\n\n' + fence(p.results['printed'][name], 'text') + '\n:::\n\n:::\n')
    text = re.sub(r'<!-- code: ([\w.-]+) -->', block, p.text)
    end, words = '', p.words
    if words.get('tries'):
        end += '## Change one line {#change-one-line mirza="Guess first. Then open it."}\n\nWe ran each of these. Say what you expect before you open the answer.\n\n'
        for one, printed in zip(words['tries'], p.results['tries']):
            was, now = (html.escape(s) for s in one['swap'])
            end += f'''```{{=html}}
<div class="try"><h3>{html.escape(one['do'])}</h3>
<div class="swap"><div class="was">{was}</div><div class="is">{now}</div></div>
<details><summary>What happened, in {one['file']}</summary><pre>{html.escape(printed.rstrip())}</pre><p>{html.escape(one['see'])}</p></details></div>
```

'''
    if p.order:
        end += f'[Download all the code of this page as a notebook](/assets/notebooks/{p.folder.name.split("-", 1)[1]}.ipynb){{download="{p.folder.name.split("-", 1)[1]}.ipynb"}}. '
        end += words['needs'] + '\n\n'
    if words.get('game'):
        end += '## Check yourself {#check-yourself mirza="No points. Only honour."}\n\n```{=html}\n<div class="game" data-game></div>\n<noscript><p>The game needs JavaScript.</p></noscript>\n```\n\n'
    if words:
        say = {k: words[k] for k in ('cards', 'lines', 'game') if k in words}
        end += '```{=html}\n<script type="application/json" id="lesson-words">' + json.dumps(say, ensure_ascii=False).replace('</', '<\\/') + '</script>\n```\n\n'
    at = text.find('::: {.patoq}')
    text = text[:at] + end + text[at:] if at >= 0 else text + '\n\n' + end
    return re.sub(r'(?<=["(])(?:\.\./)?files/', '/assets/', text)


def notebook(p):
    """All the code of a protocol, to run it somewhere else. The headings and the words come from the page"""
    cells, n = [], 0

    def cell(kind, text):
        nonlocal n
        n += 1
        cells.append({'cell_type': kind, 'id': f'cell-{n}', 'metadata': {}, 'source': text.strip().splitlines(True)} | ({'outputs': [], 'execution_count': None} if kind == 'code' else {}))
    cell('markdown', f'# {p.head["title"]}\n\nFrom https://arashabadi.github.io/{p.id}.html\n\n{p.words["needs"]}')
    if p.words.get('install'):
        cell('code', f'%pip install -q {p.words["install"]}')
    for part in re.split(r'^(?=## )', p.text, flags=re.M)[1:]:
        names = re.findall(r'<!-- code: ([\w.-]+) -->', part)
        if names:
            cell('markdown', '## ' + re.sub(r'\s*\{.*\}$', '', part.split('\n', 1)[0][3:]))
        for name in names:
            cell('code', P.code(p, name))
    return json.dumps({'cells': cells, 'metadata': {'kernelspec': {'display_name': 'Python 3', 'language': 'python', 'name': 'python3'}}, 'nbformat': 4, 'nbformat_minor': 5}, indent=1, ensure_ascii=False)


def kit():
    """The COMET kit as one file. Always the same bytes for the same files"""
    out = io.BytesIO()
    files = {n.split('/')[1]: f.read_bytes() for n, f in P.files().items() if n.startswith('comet-workshop/')}
    files['practice-slide.py'] = next(p for p in P.ALL if p.id == 'comet/intake').folder.joinpath('code/practice-slide.py').read_bytes()
    with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:
        for name in sorted(files):
            z.writestr(zipfile.ZipInfo(name), files[name], zipfile.ZIP_DEFLATED)
    return out.getvalue()


def wanted():
    """path in .build -> its text, or the file to copy"""
    out = {f'{p.id}.qmd': lesson(p) for p in P.ALL}
    out |= {f'assets/{name}': file for name, file in P.files().items()}
    out |= {f'assets/notebooks/{p.folder.name.split("-", 1)[1]}.ipynb': notebook(p) for p in P.ALL if p.order}
    out['assets/comet-workshop/comet-segmentation-kit.zip'] = kit()
    # Deliver one self-contained workflow with the exact Python examples tested on the page.
    page = next(p for p in P.ALL if p.id == 'comet/workflow')
    target = 'assets/regions.nf'
    flow = out[target].read_text()
    for cell in page.order:
        marker = '# INSERT ' + cell
        if flow.count(marker) != 1:
            raise ValueError(f'Expected one {marker} in {target}')
        flow = flow.replace(marker, P.code(page, cell).rstrip())
    out[target] = flow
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
        file, new = P.BUILD / place, what.encode() if isinstance(what, str) else what if isinstance(what, bytes) else what.read_bytes()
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
