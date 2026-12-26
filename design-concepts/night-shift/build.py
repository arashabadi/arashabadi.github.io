#!/usr/bin/env python3
"""Put the game into one page: python3 build.py -> 16-night-shift.html. Needs esbuild (Quarto ships one)."""
import os, pathlib, shutil, subprocess, sys
here = pathlib.Path(__file__).resolve().parent
three = next((p/'assets/vendor/three.module.min.js' for p in here.parents if (p/'assets/vendor/three.module.min.js').is_file()), None) or sys.exit('assets/vendor/three.module.min.js is missing')
arch = 'aarch64' if os.uname().machine == 'arm64' else 'x86_64'
tool = os.environ.get('ESBUILD') or shutil.which('esbuild') or f'/Applications/quarto/bin/tools/{arch}/esbuild'
run = subprocess.run([tool, 'game.js', '--bundle', '--format=esm', '--minify', '--target=es2022', '--charset=utf8', '--log-level=warning', f'--alias:three={three}'], cwd=here, capture_output=True, text=True)
if run.returncode: sys.exit(run.stderr)
out = here/'16-night-shift.html'; out.write_text((here/'page.html').read_text().replace('/*GAME*/', run.stdout.replace('</script', '<\\/script')))
print(out.name, round(out.stat().st_size/1024), 'KB')
