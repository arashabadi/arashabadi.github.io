# Pack page.html, the styles, the scripts and the two images into one file: 18-mirza.html. Needs esbuild (Quarto ships one).
import base64, os, pathlib, platform, shutil, subprocess
d = pathlib.Path(__file__).parent
read = lambda f: (d / f).read_text()
uri = lambda f: 'data:image/svg+xml;base64,' + base64.b64encode((d / f).read_bytes()).decode()
arch = 'aarch64' if platform.machine() == 'arm64' else 'x86_64'
tool = os.environ.get('ESBUILD') or shutil.which('esbuild') or f'/Applications/quarto/bin/tools/{arch}/esbuild'
js = subprocess.run([tool, str(d / 'home.js'), '--bundle', '--format=esm', '--charset=utf8'], capture_output=True, text=True, check=True).stdout
qr = '"contact-qr.svg"'
assert js.count(qr) == 1
page = read('page.html')
for old, new in [
    ('<link rel="stylesheet" href="site.css">', '<style>\n' + read('site.css') + '</style>'),
    ('<link rel="stylesheet" href="home.css">', '<style>\n' + read('home.css') + '</style>'),
    ('<script type="module" src="home.js"></script>', '<script type="module">\n' + js.replace(qr, repr(uri('contact-qr.svg'))) + '</script>'),
    ('href="favicon.svg"', 'href="' + uri('favicon.svg') + '"'),
]:
    assert page.count(old) == 1, old
    page = page.replace(old, new)
(d / '18-mirza.html').write_text(page)
