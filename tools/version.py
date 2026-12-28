#!/usr/bin/env python3
"""The version of the site. It is one line in site/_quarto.yml, and it also stands at the top of README.md.
On the pages nobody sees it: it is only in their source, <meta name="version">.

    python3 tools/version.py            what it is
    python3 tools/version.py 1.2.1      raise it, in both places
    python3 tools/version.py --check    do README.md and CHANGELOG.md say the same?

What a number means, and what else belongs to a release: “Versions” in AGENTS.md.
"""
import datetime
import re
import sys

import pages as P

HOME, README = P.SITE / '_quarto.yml', P.ROOT / 'README.md'
IN_HOME = re.compile(r'(site-version: ")([\d.]+)(")')
IN_README = re.compile(r'(\*\*Version )([\d.]+)(\*\*, )([^\n·]+?)( ·)')


def now():
    return IN_HOME.search(HOME.read_text())[2]


def faults():
    v, found = now(), []
    line = IN_README.search(README.read_text())
    if not line or line[2] != v:
        found.append(f'README.md says {line[2] if line else "no version"}, the site is {v}. Run tools/version.py {v}')
    top = re.search(r'^## ([\d.]+), (.+)$', (P.ROOT / 'CHANGELOG.md').read_text(), re.M)
    if not top or top[1] != v:
        found.append(f'CHANGELOG.md begins with {top[1] if top else "nothing"}, the site is {v}')
    elif line and top[2] != line[4]:
        found.append(f'README.md says {line[4]}, CHANGELOG.md says {top[2]}')
    return found


def main():
    word = sys.argv[1] if len(sys.argv) > 1 else ''
    if word == '--check':
        print('\n'.join(faults()) or f'version {now()} everywhere')
        return bool(faults())
    if not word:
        print(now())
        return 0
    if not re.fullmatch(r'\d+\.\d+\.\d+', word):
        raise SystemExit('A version has three numbers, for example 1.2.1')
    d = datetime.date.today()
    HOME.write_text(IN_HOME.sub(rf'\g<1>{word}\g<3>', HOME.read_text()))
    README.write_text(IN_README.sub(rf'\g<1>{word}\g<3>{d.day} {d:%B %Y}\g<5>', README.read_text()))
    print(f'version {word}. Still to write by hand:', *faults(), sep='\n  ')
    return 0


if __name__ == '__main__':
    sys.exit(main())
