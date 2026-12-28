#!/usr/bin/env python3
"""Runs the code of the lab protocols, and every experiment. Nobody guesses a number on a page.

    python3 tools/run-code.py                     run everything and compare it with results.json
    python3 tools/run-code.py quality --save      only the pages whose name holds this word, and write results.json
    --python PATH    the Python that has the packages (tools/README.md)      --data FOLDER    data that is already here

The files of one page run one after another in one session, like the cells of a notebook, in an empty folder of their own.
"""
import argparse
import json
import pathlib
import shutil
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor

import pages as P

RUNNER = '''
import contextlib, io, json, sys, warnings
warnings.filterwarnings("ignore")
room, out = {"__name__": "__main__"}, {}
for name, text in json.load(sys.stdin):
    say = io.StringIO()
    with contextlib.redirect_stdout(say):
        exec(compile(text, name, "exec"), room)
    out[name] = say.getvalue()
json.dump(out, open("printed.json", "w"))
'''


def run(files, python, data):
    with tempfile.TemporaryDirectory() as room:
        if data:
            shutil.copytree(data, pathlib.Path(room, 'data'))
        env = {'PATH': '/usr/bin:/bin', 'HOME': room, 'MPLBACKEND': 'Agg', 'OMP_NUM_THREADS': '2', 'NUMBA_NUM_THREADS': '2'}
        done = subprocess.run([python, '-c', RUNNER], input=json.dumps(files), text=True, cwd=room, env=env, capture_output=True)
        if done.returncode:
            raise SystemExit(f'{files[0][0]} ...: {done.stderr[-1500:]}')
        return json.loads(pathlib.Path(room, 'printed.json').read_text())


def main():
    ask = argparse.ArgumentParser()
    ask.add_argument('word', nargs='?', default='')
    ask.add_argument('--save', action='store_true')
    ask.add_argument('--python', default=sys.executable)
    ask.add_argument('--data')
    a, bad = ask.parse_args(), 0
    todo = [p for p in P.ALL if p.order and a.word in p.id]
    with ThreadPoolExecutor(3) as pool:  # three at a time, so that the computer stays usable
        jobs = {}
        for p in todo:
            files = [[n, P.code(p, n)] for n in p.order]
            tries = []
            for one in p.words.get('tries', []):
                was, now = one['swap']
                upto = files[:p.order.index(one['file']) + 1]  # what comes later does not matter for this answer
                if upto[-1][1].count(was) != 1:
                    raise SystemExit(f'{p.id}: this line is not there exactly once: {was}')
                tries.append(pool.submit(run, upto[:-1] + [[one['file'], upto[-1][1].replace(was, now)]], a.python, a.data))
            jobs[p.id] = pool.submit(run, files, a.python, a.data), tries
        for p in todo:
            whole, tries = jobs[p.id]
            new, old = {'code': P.mark(p), 'printed': whole.result(), 'tries': []}, p.results.get('tries', [])
            for i, (one, job) in enumerate(zip(p.words.get('tries', []), tries)):
                got = job.result()[one['file']]
                if one['expect'] not in got:
                    bad += 1
                    print(f'{p.id}, “{one["do"]}”: expected {one["expect"]!r}, got\n{got}')
                elif one.get('luck') and i < len(old) and not a.save:  # no seed: every run is different
                    got = old[i]
                new['tries'].append(got)
            same = {k: new[k] == p.results.get(k) for k in new}
            print(p.id, 'saved' if a.save else 'the same as on the page' if all(same.values()) else f'DIFFERENT: {same}')
            if a.save:
                (p.folder / 'results.json').write_text(json.dumps(new, indent=1, ensure_ascii=False) + '\n')
                for name, text in [*new['printed'].items(), *((f'try: {o["do"]}', t) for o, t in zip(p.words.get('tries', []), new['tries']))]:
                    print(f'--- {name}\n{text}')
            else:
                bad += not all(same.values())
    sys.exit(bool(bad))


if __name__ == '__main__':
    main()
