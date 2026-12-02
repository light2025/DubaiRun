"""Turn the original photos/video in media-originals/ into optimized web files, and point every page at them.

1. Save the originals listed in docs/download-media.html into media-originals/ (exact file names).
2. Run from the repo root:  python tools/media.py
   Needs ffmpeg on PATH. Safe to re-run.
"""
import re, shutil, subprocess, pathlib, sys

REPO = pathlib.Path(__file__).resolve().parent.parent
SRC, OUT, SITE = REPO / 'media-originals', REPO / 'site' / 'assets' / 'media', REPO / 'site'

# official file name (as it appears in the old URLs) -> our local name
PHOTOS = {
    'dubai-ride-2026-7.jpg': 'ride', 'dji-20261122071022-0406-d-edit.jpg': 'run',
    'medium-dfc-26-dubai-stand-up-paddle-10.jpg': 'paddle', 'large-dfc-26-dubai-yoga-22.jpg': 'yoga',
    'dubai-women-cycling-officialwebsite-may-2020.jpg': 'guide-cycling', 'dfc-21-running-track-shoes.jpg': 'guide-running',
    'dfc-25-dubaisup16-1.jpg': 'guide-paddle', 'yoga-atlantis-eventorganiser-jun-2021.jpg': 'guide-yoga',
}
FILES = {   # copied as-is
    'dfc-logo-180x75-new.svg': 'logo.svg', 'dfc-commercial-logo-dp-world.png': 'partner-dp-world.png',
    'dfc-commercial-logo-dubai-municipality.svg': 'partner-dubai-municipality.svg',
    'dfc-commercial-logo-m-hero-1.svg': 'partner-mhero.svg', 'dfc-commercial-logo-rta.svg': 'partner-rta.svg',
}
VIDEO = {'dfc-cover-video-1.mp4': 'hero'}
WIDTHS = (800, 1600)

def ff(*args):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *args], check=True)

def build():
    OUT.mkdir(parents=True, exist_ok=True)
    missing = [n for n in [*(f'{v}.jpg' for v in PHOTOS.values()), *FILES.values()] if not (SRC / n).exists()]
    if missing:
        sys.exit('Missing in media-originals/: ' + ', '.join(missing))
    if not (SRC / 'hero.mp4').exists():
        print('note: media-originals/hero.mp4 not found yet; pages keep the remote film until it is added')
    for name in PHOTOS.values():
        for w in WIDTHS:   # never upscale: min(w, source width)
            ff('-i', str(SRC / f'{name}.jpg'), '-vf', f"scale='min({w},iw)':-2", '-c:v', 'libwebp', '-quality', '84', str(OUT / f'{name}-{w}.webp'))
    for name in FILES.values():
        shutil.copyfile(SRC / name, OUT / name)
    if not (SRC / 'hero.mp4').exists():
        return
    ff('-i', str(SRC / 'hero.mp4'), '-an', '-vf', "scale=-2:'min(1080,ih)'", '-c:v', 'libx264', '-preset', 'slow', '-crf', '21',
       '-pix_fmt', 'yuv420p', '-movflags', '+faststart', str(OUT / 'hero-1080.mp4'))
    ff('-ss', '1', '-i', str(SRC / 'hero.mp4'), '-frames:v', '1', '-vf', "scale=-2:'min(1080,ih)'", '-q:v', '3', str(OUT / 'hero-poster.jpg'))

OFFICIAL = r'https://www\.dubaifitnesschallenge\.com/(?:en/)?-/media/[^"\'\s)`]*?/'

def repoint():
    for page in sorted(SITE.glob('*/index.html')):
        html = page.read_text(encoding='utf-8')
        def photo(m):
            q = m.group(2) or ''
            cw = re.search(r'cw=(\d+)', q)
            w = 800 if cw and int(cw.group(1)) <= 900 else 1600
            return f'../assets/media/{PHOTOS[m.group(1)]}-{w}.webp'
        html = re.sub(OFFICIAL + '(' + '|'.join(map(re.escape, PHOTOS)) + r')(\?[^"\'\s)`]*)?', photo, html)
        html = re.sub(OFFICIAL + '(' + '|'.join(map(re.escape, FILES)) + r')(\?[^"\'\s)`]*)?', lambda m: f'../assets/media/{FILES[m.group(1)]}', html)
        if (OUT / 'hero-1080.mp4').exists():
            html = re.sub(OFFICIAL + r'dfc-cover-video-1\.mp4', '../assets/media/hero-1080.mp4', html)
        # Orbit builds image URLs in JS from a path + size: switch it to local names + the nearest size
        html = re.sub(r"img: '[^']*?/(" + '|'.join(map(re.escape, PHOTOS)) + ")'", lambda m: f"img: '{PHOTOS[m.group(1)]}'", html)
        html = html.replace("const src = (it, w, h) => `${IMG}${it.img}?iar=0&cw=${w}&ch=${h}&q=80`;",
                            "const src = (it, w) => `../assets/media/${it.img}-${w > 700 ? 1600 : 800}.webp`;")
        html = html.replace("const IMG = 'https://www.dubaifitnesschallenge.com/en/-/media/', ", "const IMG = '../assets/media/', ")
        page.write_text(html, encoding='utf-8', newline='\n')
        left = len(re.findall(OFFICIAL, html))
        print(page.parent.name, 'remaining official asset URLs:', left)

if __name__ == '__main__':
    if '--repoint-only' not in sys.argv:
        build()
    repoint()
