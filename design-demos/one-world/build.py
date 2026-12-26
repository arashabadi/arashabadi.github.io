# Pack page.html, home.css, home.js and the two images into one file: 17-one-world.html
import base64, pathlib
d = pathlib.Path(__file__).parent
read = lambda f: (d / f).read_text()
uri = lambda f: 'data:image/svg+xml;base64,' + base64.b64encode((d / f).read_bytes()).decode()
page = read('page.html')
for old, new in [
    ('<link rel="stylesheet" href="home.css">', '<style>\n' + read('home.css') + '</style>'),
    ('<script type="module" src="home.js"></script>', '<script type="module">\n' + read('home.js').replace("'contact-qr.svg'", repr(uri('contact-qr.svg'))) + '</script>'),
    ('href="favicon.svg"', 'href="' + uri('favicon.svg') + '"'),
]:
    assert page.count(old) == 1, old
    page = page.replace(old, new)
(d / '17-one-world.html').write_text(page)
