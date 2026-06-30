# DreamWeave — v2


**Live demo:** https://chaithanya269.github.io/dreamweave/


A 5-page, real-WebGL landing site for a fictional product (DreamWeave: an AI that
reconstructs personal memory as a navigable 3D environment). Built with plain
HTML/CSS/JS plus Three.js for genuine 3D — not CSS-fake-3D — and a single
signature object (a distorting "memory shard") whose shape, color, and motion
change as you scroll between sections.

## What changed from v1

- **Real 3D, not CSS transforms.** The hero object is a Three.js mesh with
  physical material, dynamic vertex distortion, and lighting — it actually
  morphs (shape, color, scale, position) as you scroll past each section,
  driven by `assets/js/home.js` calling into `assets/js/scene.js`.
- **Five real pages**, not anchors on one page: Home, Technology, Showcase,
  Pricing, About — each with its own header/footer and content, linked through
  a shared nav.
- **New palette and type system.** Moved off the generic violet/cyan
  glassmorphism look into a warmer, more specific identity: deep
  indigo/obsidian background, a single "molten copper" signature accent, and
  a Fraunces/Inter type pairing instead of the default sans-everything look.
- **Showcase gallery** with six independently rendered mini 3D scenes (one
  WebGL canvas per tile) plus working client-side filtering.

## What changed in this revision

- **Fixed text legibility against the 3D shard.** Every act color in
  `scene.js` was darkened/desaturated so the shard never approaches text
  luminance, emissive glow was reduced, and a dedicated readability scrim
  (`.hero-text::before`, `.act-copy::before` in `home.css`) now sits behind
  every copy block independent of the shard's current color or position —
  text contrast is guaranteed rather than color-dependent.
- **Added a real page transition.** `assets/js/transitions.js` intercepts
  internal link clicks, plays a shard-shaped wipe that expands to cover the
  screen, navigates, then plays the same wipe in reverse on the new page
  (`.page-transition` in `tokens.css`). Falls back to instant navigation if
  `prefers-reduced-motion` is set.
- **Added a distinct 3D model per inner page**, via
  `assets/js/page-scene.js`: Technology gets a faceted crystal lattice,
  Pricing gets a torus knot (continuous, tiered — echoes plan tiers),
  About gets a soft particle cloud (less mechanical, more personal). Each
  is labeled in the corner ("Form: Lattice", etc.) so the variation reads
  as intentional rather than random.

## Folder structure

```
dreamweave-v2/
├── index.html                 (home — scroll-driven 3D acts)
├── pages/
│   ├── technology.html        (process + spec sheet)
│   ├── showcase.html          (gallery, 6 live mini 3D tiles)
│   ├── pricing.html           (3-tier plan cards)
│   └── about.html             (positioning + values grid)
├── assets/
│   ├── css/
│   │   ├── tokens.css         (design tokens: color, type, spacing)
│   │   ├── chrome.css         (nav, footer — shared across pages)
│   │   ├── home.css           (home-page-only layout)
│   │   └── inner-pages.css    (technology/showcase/pricing/about layout)
│   └── js/
│       ├── scene.js           (the persistent Three.js shard + act states)
│       ├── home.js            (maps scroll position → scene act)
│       ├── gallery.js         (per-tile mini 3D renders + filters)
│       └── main.js            (nav scroll state, mobile menu, reveal-on-scroll, counters)
└── README.md
```

## Run it locally

No build step. Any static server works:

```bash
cd dreamweave-v2
python3 -m http.server 8000
# open http://localhost:8000
```

Or just open `index.html` directly in a browser (Three.js loads from a CDN,
so you need an internet connection even for local use).

## How the scroll-driven 3D works

Each home-page section that should trigger a scene change has a
`data-act` attribute. `home.js` watches scroll position, figures out which
`data-act` section is centered in the viewport, and calls
`window.DreamWeaveScene.setAct(index)`. `scene.js` owns a small array of
"act" states (color, distortion amount, scale, position, rotation speed) and
eases the live Three.js mesh toward whichever act is active, every frame —
so the shard visibly reshapes and recolors as you scroll, rather than
just fading in and out.

## GitHub setup

```bash
cd dreamweave-v2
git init
git add .
git commit -m "DreamWeave v2: multi-page site with scroll-driven Three.js scene"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/dreamweave-v2.git
git push -u origin main
```

If Git asks for identity first:

```bash
git config --global user.name "Your Name"
git config --global user.email "your-email@example.com"
```

## Deploy with GitHub Pages

1. Push the repo (above).
2. On GitHub: **Settings → Pages**.
3. Under **Branch**, choose `main`, folder `/ (root)`.
4. Save. Site goes live at `https://YOUR-USERNAME.github.io/dreamweave-v2/`.

(Internal links use relative paths like `pages/technology.html`, so this
works correctly under a GitHub Pages subpath — no absolute-path rewriting
needed.)

## Notes on the design choices

- **Palette**: indigo/obsidian base (`#0a0e1a` → `#050609`) with a single
  warm "ember" accent (`#ff8a4c` → `#ffc27a`), used sparingly — most surfaces
  stay near-black so the accent reads as a signal, not wallpaper.
- **Type**: Fraunces (a characterful, slightly irregular serif) for
  headlines — chosen because the product is about something personal and
  remembered, not generic "future tech" — paired with Inter for body copy
  and IBM Plex Mono for small labels/stats.
- **Signature element**: one persistent 3D shard that changes across the
  whole site, rather than scattered decorative shapes per section — it's
  meant to be the one thing you remember about the page.

## Possible next upgrades

- Swap the synthetic shard distortion for a custom GLSL vertex shader for
  finer control over the morph.
- Add `React Three Fiber` if this gets ported into a React app.
- Add a real contact/waitlist form wired to a backend or form service.
- Add `prefers-color-scheme` light variant (currently dark-only by design).
