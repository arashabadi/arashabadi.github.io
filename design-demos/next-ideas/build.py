# Pack the page, the styles, the scripts, the font and the icon into one file: 22-next-ideas.html. Needs esbuild (Quarto ships one).
import base64, os, pathlib, platform, shutil, subprocess
d = pathlib.Path(__file__).resolve().parent
read = lambda f: (d / f).read_text()
data = lambda f, kind: f'data:{kind};base64,' + base64.b64encode((d / f).read_bytes()).decode()
arch = 'aarch64' if platform.machine() == 'arm64' else 'x86_64'
tool = os.environ.get('ESBUILD') or shutil.which('esbuild') or f'/Applications/quarto/bin/tools/{arch}/esbuild'
js = subprocess.run([tool, 'ideas.js', '--bundle', '--format=esm', '--charset=utf8'], cwd=d, capture_output=True, text=True, check=True).stdout
css = read('ideas.css').replace('url(host-grotesk.woff2)', 'url(' + data('host-grotesk.woff2', 'font/woff2') + ')')
page = read('page.html')
for old, new in [
    ('<link rel="stylesheet" href="ideas.css">', '<style>\n' + css + '</style>'),
    ('<script type="module" src="ideas.js"></script>', '<script type="module">\n' + js + '</script>'),
    ('href="favicon.svg"', 'href="' + data('favicon.svg', 'image/svg+xml') + '"'),
]:
    assert page.count(old) == 1, old
    page = page.replace(old, new)
(d / '22-next-ideas.html').write_text(page)
