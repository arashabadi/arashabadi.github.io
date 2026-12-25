#!/usr/bin/env python3
"""Turn a rendered page into one self-contained HTML file.

Usage: export.py SITE_ROOT PAGE OUTPUT   (PAGE is relative to SITE_ROOT)
Styles, scripts, icon fonts, images and data are embedded. Google Fonts stay linked.
"""
import base64, mimetypes, os, pathlib, re, subprocess, sys

root, page, out = pathlib.Path(sys.argv[1]).resolve(), sys.argv[2], pathlib.Path(sys.argv[3])
src = root / page
ESBUILD = os.environ.get('ESBUILD', f"/Applications/quarto/bin/tools/{'aarch64' if os.uname().machine == 'arm64' else 'x86_64'}/esbuild")
ASSET = r'(?:webp|png|jpe?g|svg|json|woff2?|ttf|mp4)'
mimetypes.add_type('image/webp', '.webp'); mimetypes.add_type('font/woff2', '.woff2'); mimetypes.add_type('font/woff', '.woff')

def data(ref, base):
    path = (base / re.split(r'[?#]', ref)[0]).resolve()
    if not path.is_file():
        return None
    kind = mimetypes.guess_type(path.name)[0] or 'application/octet-stream'
    return f'data:{kind};base64,' + base64.b64encode(path.read_bytes()).decode()

def css(path):
    def swap(m):
        ref = m[2]
        return m[0] if ref.startswith(('data:', 'http', '#')) else f'url("{data(ref, path.parent) or ref}")'
    return re.sub(r'''url\((["']?)([^"')]+)\1\)''', swap, path.read_text())

def module(code):
    code = re.sub(r'(\.js)\?v=[^\'"]+', r'\1', code)
    run = subprocess.run([ESBUILD, '--bundle', '--format=esm', '--minify', '--target=es2022', '--log-level=warning', '--charset=utf8'],
                         input=code, text=True, capture_output=True, cwd=src.parent)
    if run.returncode:
        sys.exit(run.stderr)
    def swap(m):
        for base in (src.parent, root, root / 'assets'):
            uri = data(m[2], base)
            if uri:
                return f'"{uri}"'
        return m[0]
    return re.sub(rf'''(["'`])((?:\.\.?/)*[\w./-]+\.{ASSET})(?:\?[^"'`]*)?\1''', swap, run.stdout).replace('</script', '<\\/script')

html = src.read_text()
html = re.sub(r'<link\b[^>]*rel="stylesheet"[^>]*>', lambda m: (lambda h: m[0] if h.startswith('http') else f'<style>{css(src.parent / h)}</style>')(re.search(r'href="([^"]+)"', m[0])[1]), html)
html = re.sub(r'<script type="module">(.*?)</script>', lambda m: f'<script type="module">{module(m[1])}</script>', html, flags=re.S)
html = re.sub(r'<script src="(?!http)([^"]+)" type="module"></script>', lambda m: '<script type="module">' + module(f'import "./{m[1]}";') + '</script>', html)
html = re.sub(r'<script src="(?!http)([^"]+)"[^>]*></script>', lambda m: '<script>' + (src.parent / m[1]).read_text().replace('</script', '<\\/script') + '</script>', html)
html = re.sub(rf'(src|href)="((?!http|data:)[^"]+\.{ASSET})"', lambda m: f'{m[1]}="{data(m[2].lstrip("/"), src.parent) or m[2]}"', html)
# Pages outside the demo point at the live site.
html = re.sub(r'href="(?:\./|/)?index\.html(#[^"]*)?"', lambda m: f'href="{m[1] or "#"}"', html)
html = re.sub(r'href="(?!http|data:|#|mailto:)(?:\./)?/?([\w/-]+\.(?:html|xml|vcf|txt))"', lambda m: m[0] if (src.parent / m[1]).name[0].isdigit() else f'href="https://arashabadi.github.io/{m[1]}"', html)
out.write_text(html)
print(f'{out.name}: {out.stat().st_size / 1e6:.2f} MB')
