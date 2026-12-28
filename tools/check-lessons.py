#!/usr/bin/env python3
"""Is every lab protocol complete? Its code ran, every piece of code is explained, every part has a card, and the game covers them all."""
import re
import sys

import pages as P

KINDS = {'pick': ('options',), 'order': ('steps',), 'sort': ('baskets', 'items'), 'guess': ('from', 'to', 'answer', 'near', 'unit')}
faults, count = [], 0
for p in P.ALL:
    if 'short' not in p.head or p.id.endswith('index'):
        continue
    count += 1
    say = lambda text: faults.append(f'{p.id}: {text}')
    w = p.words
    if not w:
        say('there is no lesson.json')
        continue
    parts = re.findall(r'^## .*\{#([\w-]+)[^}]*\}', p.text, re.M)
    for line in re.findall(r'^## .*', p.text, re.M):
        if '{#' not in line or 'mirza="' not in line:
            say(f'this heading needs {{#name mirza="..."}}: {line[:60]}')
    if set(w.get('cards', {})) != set(parts):
        say(f'cards and parts are not the same: {sorted(set(w.get("cards", {})) ^ set(parts))}')
    for name, card in w.get('cards', {}).items():
        for field in ('life', 'what', 'try', 'know'):
            if not 0 < len(card.get(field, '')) <= 170:
                say(f'card {name}: "{field}" is missing or longer than 170 signs')

    # code
    if set(p.order) != {f.name for f in (p.folder / 'code').glob('*')}:
        say('code/ and the page do not name the same files')
    if p.order and p.results.get('code') != P.mark(p):
        say('the code changed after it ran: tools/run-code.py --save')
    if p.order and 'needs' not in w:
        say('"needs" is missing: what the code needs to run')
    blocks = [(n, P.code(p, n)) for n in p.order] + [('text.qmd', b) for b in re.findall(r'^~~~(?:bash|python|json)\n(.*?)^~~~', p.text, re.M | re.S)]
    lines, used = w.get('lines', {}), set()
    for name, text in blocks:
        for piece in re.split(r'\n\s*\n', text.strip()):
            told = [s for s in (x.strip() for x in piece.split('\n')) if s in lines]
            used |= set(told)
            first = piece.split('\n')[0]
            if not told and first == first.lstrip() and name != 'text.qmd':
                say(f'{name}: nobody explains the piece that begins with “{first[:60]}”')
        if not any(x.strip() in lines for x in text.split('\n')) and len(text.split('\n')) > 2:
            say(f'{name}: no line is explained: {text[:50]!r}')
    for line in set(lines) - used:
        say(f'words for a line that is not there: {line[:70]}')
    for line, words in lines.items():
        if len(words) > 170:
            say(f'longer than 170 signs: {words[:50]}')

    # game
    game = w.get('game', {})
    for field in ('name', 'start', 'end', 'rounds'):
        if field not in game:
            say(f'the game has no "{field}"')
    for r in game.get('rounds', []):
        if r['at'] not in parts:
            say(f'a round points to a part that is not there: {r["at"]}')
        if any(k not in r for k in ('ask', 'why', *KINDS[r.get('kind', 'pick')])):
            say(f'a round is not complete: {r["ask"][:50]}')
        if r.get('kind', 'pick') == 'pick' and len(set(r['options'])) != 3:
            say(f'three different answers, please: {r["ask"][:50]}')
    for part in set(parts) - {r['at'] for r in game.get('rounds', [])} - {'before-and-after-the-analysis'}:
        say(f'the game never asks about {part}')

print('\n'.join(faults) or f'{count} protocols')
sys.exit(bool(faults))
