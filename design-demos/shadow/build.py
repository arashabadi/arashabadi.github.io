"""Put the outlines found by find_object.py into the page. Run: python3 build.py"""
import json, pathlib
here = pathlib.Path(__file__).parent
page = (here/'page.html').read_text().replace('@@SHAPES@@', json.dumps(json.loads((here/'smooth.json').read_text())['parts'], separators=(',', ':')))
(here/'14-shadow.html').write_text(page); print(len(page), 'bytes')
