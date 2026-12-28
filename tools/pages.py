"""The one place that knows how the folders of pages/ look. The other tools ask here.

    pages/<number>-<part>/<number>-<name>/text.qmd      one page
    pages/<part>/<page>/files/x, pages/<part>/files/x   what a page shows or offers. It is served as /assets/x

A lab protocol has more, like a lesson of PATOQ:

    code/x.py      code that we ran. <!-- code: x.py --> in text.qmd says where it stands
    lesson.json    what Mirza explains: cards, lines, tries, game
    results.json   what the code printed. tools/run-code.py writes it

The numbers are only the order. The address comes from pages/parts.json and the name, so a page can get another number
and its address stays the same.
"""
import hashlib
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
PAGES, SITE, BUILD = ROOT / 'pages', ROOT / 'site', ROOT / '.build'
OUT = BUILD / 'docs'
PARTS = json.loads((PAGES / 'parts.json').read_text())


def number(folder):
    return int(folder.name.split('-')[0])


class Page:
    def __init__(self, folder):
        self.folder, self.part = folder, folder.parent.name
        self.id = PARTS[self.part]['at'] + folder.name.split('-', 1)[1]  # lab/single-cell
        self.text = (folder / 'text.qmd').read_text()
        self.words = json.loads((folder / 'lesson.json').read_text()) if (folder / 'lesson.json').exists() else {}
        self.results = json.loads((folder / 'results.json').read_text()) if (folder / 'results.json').exists() else {}
        self.order = re.findall(r'<!-- code: ([\w.-]+) -->', self.text)  # the files of code/, as they come on the page
        self.head = dict(re.findall(r'^([\w-]+): *"?(.*?)"?$', self.text.split('\n---', 1)[0], re.M))


ALL = [Page(f.parent) for f in sorted(PAGES.glob('*/*/text.qmd'), key=lambda f: (number(f.parent.parent), number(f.parent)))]


def code(page, name):
    return (page.folder / 'code' / name).read_text()


def mark(page):
    """changes when the code or an experiment changes, so that an old result is noticed"""
    all_ = ''.join(code(page, n) for n in page.order) + ''.join(''.join(t['swap']) for t in page.words.get('tries', []))
    return hashlib.sha256(all_.encode()).hexdigest()[:12]


def files():
    """served name -> file, for everything in a files/ folder"""
    out = {}
    for f in sorted(PAGES.rglob('files/**/*')):
        if f.is_file() and f.name != '.DS_Store':
            name = f.relative_to(PAGES).as_posix().split('/files/', 1)[1]
            if name in out:
                raise SystemExit(f'Two files are called {name}: {out[name]} and {f}')
            out[name] = f
    return out


def scripts(first):
    """a script and every script it imports, as addresses: the browser can then fetch them together"""
    seen, todo = [], [first]
    while todo:
        now = todo.pop(0)
        if now in seen:
            continue
        seen.append(now)
        file = files()[now[8:]] if now.startswith('/assets/') else SITE / now[1:]
        for there in re.findall(r'^(?:import|export|\}) ?[^;]*?from "([^"]+)";', file.read_text(), re.M):
            folder = pathlib.PurePosixPath(now).parent
            todo.append(there if there.startswith('/') else '/' + str((SITE / str(folder)[1:] / there).resolve().relative_to(SITE)))
    return seen
