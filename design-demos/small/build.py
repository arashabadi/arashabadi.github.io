"""Wrap each demo body in the same small page. Run: python3 build.py"""
import pathlib
here = pathlib.Path(__file__).parent
S = 'https://arashabadi.github.io/'
demos = [('9-four-verbs', 'Four verbs', '#1c2327', '#eef1ee', '#ffcf33', '#8f9b9f'), ('10-no-past', 'No past', '#17382d', '#eaf2e4', '#ffb52e', '#93b3a2'),
         ('11-what-is-running', 'What is running?', '#e2501f', '#17110d', '#fff3e6', '#5a1f0a'), ('12-the-map', 'The map', '#dfe4e0', '#1b2422', '#1f58c7', '#56635f'),
         ('13-missing-panel', 'The missing panel', '#f7f7f4', '#141414', '#1d4fd7', '#5c5c58')]
css = '''*{box-sizing:border-box}html{background:var(--bg);color:var(--ink);font:400 1.05rem/1.45 "Avenir Next","Segoe UI",Roboto,system-ui,sans-serif;-webkit-text-size-adjust:100%}
body{margin:0;min-height:100dvh;display:grid;grid-template-rows:auto 1fr auto}a{color:inherit}h1,p{margin:0}
header,footer{display:flex;flex-wrap:wrap;gap:.3rem 1.6rem;align-items:baseline;padding:1.1rem 4vw}header b{font-size:1.2rem;letter-spacing:-.01em}header nav,footer nav{margin-left:auto;display:flex;flex-wrap:wrap;gap:.2rem 1.2rem}
header a,footer a{text-underline-offset:.25em;text-decoration-thickness:1px}footer{font-size:.95rem;color:var(--mut)}footer a{padding:.35rem .1rem;text-decoration:none}footer a[aria-current]{color:var(--ink);font-weight:700}footer a:hover{text-decoration:underline}
h1{font-size:clamp(2.1rem,4.6vw,4.4rem);line-height:1;letter-spacing:-.035em;font-weight:700;text-wrap:balance}
button{font-family:inherit;font-size:1.05rem;font-weight:600;line-height:1;color:var(--ink);background:none;border:2px solid var(--ink);border-radius:0;padding:.85rem 1.1rem;cursor:pointer;touch-action:manipulation}button:hover{background:var(--ink);color:var(--bg)}button.main{background:var(--ac);border-color:var(--ac);color:var(--on,#fff)}button.main:hover{filter:brightness(1.12)}button[disabled]{opacity:.35;pointer-events:none}
.row{display:flex;flex-wrap:wrap;gap:.6rem}:focus-visible{outline:3px solid var(--ac);outline-offset:3px}canvas{display:block;touch-action:manipulation}
main{display:grid;grid-template-columns:minmax(17rem,1fr) minmax(0,1.5fr);gap:4vw;align-items:center;padding:0 4vw}.say{display:grid;gap:1.4rem;justify-items:start}.say p{max-width:32ch;font-size:1.25rem;line-height:1.4;min-height:4.2em}.view{justify-self:center;width:min(100%,72dvh)}
@media(max-width:800px){header{padding:.9rem 1.1rem}header span{display:none}header nav{gap:.2rem .9rem;font-size:.95rem}main{grid-template-columns:1fr;gap:1rem;align-content:start;padding:.3rem 1.1rem}.view{order:-1;width:min(100%,46dvh)}.say{gap:.9rem}.say p{font-size:1.08rem;min-height:4.2em}footer{padding:.8rem 1.1rem}footer nav{margin:0;gap:.1rem .9rem}footer>span{display:none}}'''
for i, (f, name, bg, ink, ac, mut) in enumerate(demos):
    body = (here / 'parts' / f'{f}.html').read_text()
    nav = ''.join(f'<a href="{g}.html"{" aria-current=page" if g == f else ""}>{n}</a>' for g, n, *_ in demos)
    (here / f'{f}.html').write_text(f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{name} | Arash Bagherabadi</title>
<style>:root{{--bg:{bg};--ink:{ink};--ac:{ac};--mut:{mut}}}{css}</style></head><body>
<header><b>Arash Bagherabadi</b><span>Computational Immunology. Spatial Biology.</span><nav aria-label="Site"><a href="{S}publications.html">Publications</a><a href="{S}projects.html">Projects</a><a href="{S}connect.html">Contact</a></nav></header>
{body}
<footer><span>Quick demos</span><nav aria-label="Demos">{nav}</nav></footer></body></html>''')
    print(f, (here / f'{f}.html').stat().st_size)
