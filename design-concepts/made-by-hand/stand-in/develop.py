"""Mix the separate lights into one picture per hour. python3 develop.py in.raw W H out_prefix hours|desk|morning:T
The lamps are kept apart, as their own picture, so the page can switch them on and off."""
import sys, subprocess, numpy as np
f, W, H, pre, what = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4], sys.argv[5]
a = np.memmap(f, dtype='<f4', mode='r', shape=(H, W, 19, 3)); NS = 17
def film(c):
    x = c*.9; c = np.clip((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14), 0, 1)
    return (np.clip(c, 0, 1)**(1/2.2)*255+.5).astype('uint8')
def lamp(): return film(np.array(a[:, :, 1])*.80)
def frame(t, room_light=1):
    s = t*(NS-1)/.80; i = min(int(s), NS-2); k = min(s-i, 1)          # the sun sets at t = .8
    sun = np.array(a[:, :, 2+i])*(1-k)+np.array(a[:, :, 3+i])*k
    low = np.clip(1-np.sin(np.pi*min(1, t/.8)), 0, 1)**1.6            # 1 near sunrise and sunset
    warm = np.array([1, .93, .84])*(1-low)+np.array([1, .50, .20])*low
    on = np.clip((.80-t)/.10, 0, 1); day = np.clip((.90-t)/.32, 0, 1)
    sky = np.array([.50, .60, .72])*(.60*day)*(.7+.3*min(1, t/.15))+np.array([.075, .110, .185])*(1-day)*room_light
    c = sun*warm*1.55*on*(.8+.2*min(1, t/.1))+np.array(a[:, :, 0])*sky
    c = c*(1.05+.35*(1-day))
    return film(c)
def save(img, p):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-threads', '1', '-filter_threads', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-i', '-', '-vf', 'nlmeans=s=2.2:p=5:r=9', p], input=img.tobytes(), check=True)
jobs = [('desk', f'{pre}desk.png'), (None, f'{pre}desk-lamp.png')] if what == 'desk' else [(float(what[8:]), f'{pre}morning.png')] if what.startswith('morning:') else [(i/(int(what)-1), f'{pre}day-{i:02d}.png') for i in range(int(what))]+[(None, f'{pre}lamp.png')]
from concurrent.futures import ThreadPoolExecutor
with ThreadPoolExecutor(1) as pool: list(pool.map(lambda j: save(lamp() if j[0] is None else frame(1, 2.6) if j[0] == 'desk' else frame(j[0]), j[1]), jobs))
