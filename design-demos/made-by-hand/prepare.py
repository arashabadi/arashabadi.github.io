"""Turn a folder of photos into the pictures the page uses.

  python3 prepare.py my-photos --room 0.20 0.25 0.49

The folder holds, all taken from one fixed camera position:
  day-01.heic, day-02.heic, ...   the light moving from morning to night, lamp off (any number from 6 up)
  lamp.heic                       dark room, only the little lamps on
  desk.heic                       the last picture: the whole desk, your hands in it if you like
  desk-lamp.heic                  optional: the same, dark, only the little lamps on
Any of heic, jpg, png works. --room is the opening view inside the full photo: left edge, top edge and width, as parts of 1.
Needs ffmpeg and cwebp (brew install ffmpeg webp). Location and camera data are not copied into the results.
"""
import argparse, json, pathlib, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
ap.add_argument('folder', type=pathlib.Path); ap.add_argument('--room', nargs=3, type=float, default=[.202, .25, .49], metavar=('LEFT', 'TOP', 'WIDTH'))
ap.add_argument('--stand-in', action='store_true', help='the day pictures are already cropped (computer-drawn room)')
o = ap.parse_args(); here = pathlib.Path(__file__).parent; out = here/'photos'
for t in ('ffmpeg', 'ffprobe', 'cwebp'):
    if not shutil.which(t): sys.exit(f'{t} is missing. On a Mac: brew install ffmpeg webp')
ok = {'.heic', '.jpg', '.jpeg', '.png'}
files = sorted(f for f in o.folder.iterdir() if f.suffix.lower() in ok); one = {f.stem.lower(): f for f in files}
day = [f for f in files if f.stem.lower().startswith('day')]
if len(day) < 2: sys.exit('I need at least two pictures named day-01, day-02, ...')
if 'desk' not in one: sys.exit('The last picture is missing. Name it desk.jpg (or .heic, .png).')
SMALL = [.42, 0, 1, 1]                       # the part of the opening view a phone gets
tmp = pathlib.Path(tempfile.mkdtemp())
def upright(f):                              # sips reads heic and applies the phone's rotation
    if f.suffix.lower() == '.png': return f
    g = tmp/(f.stem+'.png'); subprocess.run(['sips', '-s', 'format', 'png', str(f), '--out', str(g)], check=True, capture_output=True); return g
def size(f): return tuple(int(v) for v in subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', str(f)], check=True, capture_output=True, text=True).stdout.strip().split(',')[:2])
def cut(src, box, width, dst, q):            # box in pixels: x, y, w, h
    p = tmp/(dst.parent.name+'-'+dst.stem+'.cut.png'); x, y, w, h = (round(v) for v in box)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-threads', '1', '-filter_threads', '1', '-i', str(src), '-vf', f'crop={w}:{h}:{x}:{y},scale={min(width, w)}:-2:flags=lanczos', '-frames:v', '1', str(p)], check=True)
    subprocess.run(['cwebp', '-quiet', '-m', '6', '-metadata', 'none', '-q', str(q), str(p), '-o', str(dst)], check=True)
for d in ('large', 'small'):
    (out/d).mkdir(parents=True, exist_ok=True)
    for f in (out/d).glob('day-*.webp'): f.unlink()   # only this tool's own earlier results
def opening(f, name):
    g = upright(f); W, H = size(g); x, y, w = (0, 0, 1) if o.stand_in else o.room
    X, Y, w = x*W, y*H, w*W; h = w*9/16
    if X+w > W+1 or Y+h > H+1: sys.exit(f'--room reaches outside {f.name}. Try a smaller width.')
    cut(g, (X, Y, w, h), 1600, out/'large'/f'{name}.webp', 74)
    cut(g, (X+SMALL[0]*w, Y, (SMALL[2]-SMALL[0])*w, h), 900, out/'small'/f'{name}.webp', 72)
def desk(f, name):
    g = upright(f); W, H = size(g)
    cut(g, (0, 0, W, H), 2000, out/'large'/f'{name}.webp', 76); cut(g, (0, 0, W, H), 1200, out/'small'/f'{name}.webp', 72); return W/H
jobs = [(opening, f, f'day-{i:02d}') for i, f in enumerate(day)]+([(opening, one['lamp'], 'lamp')] if 'lamp' in one else [])
with ThreadPoolExecutor(1) as pool: list(pool.map(lambda j: j[0](*j[1:]), jobs))
aspect = desk(one['desk'], 'desk')
if 'desk-lamp' in one: desk(one['desk-lamp'], 'desk-lamp')
old = out/'scene.js'; spots = [[.80, .30], [.735, .63], [.79, .80], [.53, .32]]
if old.exists(): spots = json.loads(old.read_text().split('=', 1)[1].rstrip(';\n')).get('spots', spots)
x, y, w = o.room
old.write_text('window.ROOM='+json.dumps(dict(frames=len(day), room=[x, y, w], centre=[round(x+w*.70, 3), round(y+w*.5, 3)], small=SMALL, deskAspect=round(aspect, 4), standIn=o.stand_in, spots=spots))+';\n')
shutil.rmtree(tmp)
for d in ('large', 'small'): print(d, len(list((out/d).glob('*.webp'))), 'pictures,', round(sum(f.stat().st_size for f in (out/d).glob('*.webp'))/1e6, 2), 'MB')
