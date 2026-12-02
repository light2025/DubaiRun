# Dubai Fitness Challenge: redesign concepts

Four interactive website concepts for Dubai Fitness Challenge, built as a pitch for the official site.
**900** is the lead concept.

| Folder | Concept |
|---|---|
| `site/d-900/` | **900** (lead). Dark WebGL: 18,000 glowing 3D dots over the dimmed event film. They gather into crowds as you scroll: cyclists, runners, paddlers, a yoga class, then 2027. |
| `site/b-move/` | **Move**. Kinetic sports poster: video inside giant letters, 3D film-strip event reel, spinnable 3D finisher medal. |
| `site/e-dune/` | **Dune**. Light WebGL flight over dunes at dawn; the route draws itself and each event is a beacon of light. |
| `site/f-orbit/` | **Orbit**. Warm dark editorial: arch-framed photos on a 3D drum, personal 30x30 calendar. |

`site/index.html` links all four.

## Run it locally

No build step. Any static server works:

```
python -m http.server 5510 --directory site
```

Then open http://localhost:5510/. Opening the HTML files directly (file://) will not work, because the 3D pages use ES modules.

## Project layout

```
site/                 everything that gets deployed
  index.html          concept picker
  b-move/ d-900/ e-dune/ f-orbit/   one self-contained page each (HTML + CSS + JS in index.html)
  assets/fonts/       self-hosted Google Fonts (woff2 + one css per page)
  assets/media/       optimized photos (webp), hero film (mp4), logos
  vendor/             three.js 0.170, GSAP 3.12.5 + ScrollTrigger, Lenis 1.1.13 (local copies, no CDN)
media-originals/      full-size originals of the official photos/film (input for tools/media.py)
tools/
  media.py            originals -> optimized web files, and repoints the pages at them (needs ffmpeg)
  selfhost.py         downloads fonts/libraries from CDNs and repoints the pages (already done)
docs/
  REVIEW.md           review of the current official site
  download-media.html checklist for saving the official media by hand
```

## How the 900 page works

All the 3D lives in the `<script type="module">` at the bottom of `site/d-900/index.html`:

- **One point cloud of N dots** (18,000 desktop, 9,000 phones) rendered with a custom glow shader.
- **Scenes** (`FORMS`) each write N positions per frame: hero dot field, cyclists, runners, paddlers, yoga class, "2027".
  Scrolling blends between neighbouring scenes, dot by dot, which is what makes the morphs.
- **People are procedural**: `BODY` lists capsule parts (torso, limbs, head) sampled into dots; pose functions
  (`runPose`, `ridePose`, `paddlePose`, `yogaPose`) move the joints every frame. Bikes, paddles and boards are dot parts too.
- `PX`/`PY` place each scene on the free half of the screen (opposite the text card); `fit()` sizes it to that space.

## Deploying

Vercel is connected to this repository. `vercel.json` tells it to publish the `site/` folder as-is (no build step).
Every push to `main` deploys automatically.

## Credits and licences

- Photos, film and logos: Dubai Fitness Challenge (used for this pitch; confirm usage rights with the client).
- three.js (MIT), Lenis (MIT), GSAP (GreenSock standard no-charge licence).
- Fonts: Unbounded, Inter, Archivo, Sora, Instrument Serif, Inter Tight (SIL Open Font Licence, via Google Fonts).
