"""Self-host everything the pages load from CDNs: Google Fonts (woff2 + css) and the JS libraries.

Run from the repo root:  python tools/selfhost.py
Idempotent: pages that already point at local files are left alone.
"""
import re, pathlib, urllib.request, hashlib

ROOT = pathlib.Path(__file__).resolve().parent.parent / 'site'
FONTS = ROOT / 'assets' / 'fonts'
UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'
CDN = {   # CDN url -> local path relative to site/
    'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js': 'vendor/three/three.module.js',
    'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/': 'vendor/three/addons/',
    'https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js': 'vendor/gsap.min.js',
    'https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js': 'vendor/ScrollTrigger.min.js',
    'https://cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.min.js': 'vendor/lenis.min.js',
}

def get(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA}), timeout=60).read()

def fonts_for(page, html):
    m = re.search(r'<link href="(https://fonts\.googleapis\.com/css2\?[^"]+)" rel="stylesheet">', html)
    if not m:
        return html
    css = get(m.group(1).replace('&amp;', '&')).decode()
    def local(mm):   # download each woff2 once, name it by content hash
        data = get(mm.group(1))
        name = hashlib.sha1(data).hexdigest()[:12] + '.woff2'
        (FONTS / name).write_bytes(data)
        return f'url({name})'
    css = re.sub(r'url\((https://fonts\.gstatic\.com/[^)]+)\)', local, css)
    (FONTS / f'{page}.css').write_text(css, encoding='utf-8')
    html = html.replace(m.group(0), f'<link href="../assets/fonts/{page}.css" rel="stylesheet">')
    html = re.sub(r'<link rel="preconnect" href="https://fonts\.(googleapis|gstatic)\.com"[^>]*>\n', '', html)
    return html

FONTS.mkdir(parents=True, exist_ok=True)
for page in ['b-move', 'd-900', 'e-dune', 'f-orbit']:
    p = ROOT / page / 'index.html'
    html = p.read_text(encoding='utf-8')
    html = fonts_for(page, html)
    for url, path in CDN.items():
        html = html.replace(url, '../' + path)
    p.write_text(html, encoding='utf-8', newline='\n')
    left = re.findall(r'https://(cdn\.jsdelivr|fonts\.g)[^"\']*', html)
    print(page, 'ok', 'remaining CDN refs:', len(left))
