<p align="center">
  <img src="docs/banner.svg" alt="A Story Written in the Stars — for Shravani" width="720">
</p>

# A Story Written in the Stars

A **cinematic, scroll-driven WebGL fairytale** in five chapters — a little animated fantasy film that Shravani can walk through herself. Built with love by Varun.

One persistent canvas, one continuous scroll. No page changes, no loading screens between chapters — just a golden veil, a camera that knows where it is going, and a story that writes itself in light.

One persistent canvas, one continuous scroll. No page changes, no loading screens between chapters — just a rose veil, a camera that knows where it is going, and a story that writes itself in light. The palette is fairytale pink and antique gold under a midnight sky — rose dawns, blush candlelight and a pink moon over the lake.

| Chapter | Scene | What happens |
| --- | --- | --- |
| I | **The Enchanted Forest** | A rose-gold dawn: mist, wind-swaying trees, god rays, fireflies rising like fallen stars |
| II | **The Book of Us** | An ancient tome opens — its pages write themselves in rose-gold words, a real 1862 Doré engraving glows on the left page, and a heart rises off the paper |
| III | **The Garden of Memories** | Pink afternoon light, a flower arch, butterflies, drifting petals — and two teddy bears on a rose picnic blanket, keeping a small pink heart company |
| IV | **A Thousand Tomorrows** | A pink moon over a starlit lake with a glittering moonlight path, a castle whose windows glow one by one, rose aurora curtains |
| V | **Forever, Together** | A beating heart in a sky full of stars — and a question with only one right answer |

<p align="center">
  <img src="docs/screenshots/01-forest.png" alt="The enchanted forest" width="400">
  <img src="docs/screenshots/03-book-open.png" alt="The book of us, with the Doré engraving" width="400">
</p>
<p align="center">
  <img src="docs/screenshots/05-garden-teddies.png" alt="The teddy bears in the garden of memories" width="400">
  <img src="docs/screenshots/07-castle-mid.png" alt="The pink moon over the castle lake" width="400">
</p>

## The stack

Built the way a real-time interactive 3D piece should be — one `WebGLRenderer`, a scene graph, custom shaders, and an animation choreography layer on top:

| Layer | Technology | Role |
| --- | --- | --- |
| App shell | **React 19 + TypeScript + Vite** | component structure, state, strict types |
| 3D engine | **Three.js (WebGL2) + React Three Fiber 9** | the single persistent canvas all five worlds live in |
| Custom shaders | **GLSL** | sky gradient + aurora, water waves + moon glitter, fireflies, stars, blossoms, petals, page turn, god rays, mist, tower windows |
| Motion | **GSAP + ScrollTrigger** | scrubbed text reveals, cinematic tweening (the finale burst) |
| Smooth scroll | **Lenis** | the buttery storytelling scroll |
| Post-processing | **@react-three/postprocessing** | bloom, vignette, ACES filmic tone mapping |
| State | **Zustand** | chapter index, quality tier, the veil, the yes |
| Adaptive quality | **drei PerformanceMonitor + AdaptiveDpr** | lowers DPR/particle counts automatically on weak GPUs |

## How it works

- **One canvas, one world at a time.** Each chapter is a scene component that mounts under a golden veil while the screen is covered — a film cut, not a page change. The `tick` state machine in `src/scroll/SmoothScroll.tsx` watches the scroll position, covers, swaps, reveals.
- **A camera operator with steady hands.** Scenes publish a camera pose every frame (from their scroll progress + a slow breathing drift); `CameraDirector` follows with exponential damping, so every cut and push-in feels operated, not interpolated.
- **A single shared clock.** One `uTime` uniform object is referenced by every custom material and written once per frame — wind, water, mist and aurora all breathe on the same beat, with zero per-frame React work.
- **Everything is procedural, but nothing is generic.** Terrain comes from CPU value-noise with vertex colours; the forest is two instanced meshes with a wind vertex-shader patch on `MeshStandardMaterial` (per-instance phase, so no two trees sway together); the castle's tower windows are an emissive fragment-shader grid; the book's turning page bends in its vertex shader and writes rows of golden "words" in its fragment shader.
- **The finale is interactive.** Before the question is answered, over a thousand particles drift as a slow galaxy. Clicking **Yes — forever** fires a GSAP timeline: a radial burst, then the whole galaxy gathers into a great beating heart around the central one.
- **The teddy bears are real models.** The two GLB bears in the Garden of Memories are auto-normalised on load (bounding-box fit to target height, grounded and centred), so any model dropped into `public/models/` just works — they breathe gently and wait forever, the way teddy bears do.
- **The book carries a real 1862 illustration.** Gustave Doré's engraving of *Little Red Riding Hood* (a CC0 Rijksmuseum scan via Wikimedia Commons) lies on the left page under a gold frame — a genuine antique at the heart of the storybook.

## Getting started

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build → dist/
npm run preview  # serve the production build locally
```

**Best experienced:** headphones on, in fullscreen, with a scroll wheel or a thumb.

## Personalising the story

Everything personal lives in one place:

- `src/story/chapters.ts` — every word of the story, the letter, the question, the names. Change these and the whole experience follows.
- `src/config/palette.ts` — the art direction: fairytale pink / antique gold / warm parchment over midnight blue, plus each chapter's "mood" (sky gradients, fog, light colours, aurora strength).
- `public/models/` — the teddy bears (any GLB dropped in is auto-normalised on load).
- `public/images/` — the book's engraving and other flat art.
- `src/styles/global.css` — the typography (Cormorant Garamond + Great Vibes) and overlay styling.

## Performance notes

Designed for real laptops and phones, not just demo machines:

- Quality tiers (`high` / `low`) drive particle counts, god-ray counts, star fields and MSAA; `PerformanceMonitor` switches tiers automatically when frame rate dips, `AdaptiveDpr` scales resolution with it, and a `flipflops` guard stops the tiers oscillating (each flip rebuilds particle systems, which itself would cause lag).
- The render caps DPR at 1.75, runs MSAA 2 (not 4), and the aurora uses a single fbm pass — the heavy fill-rate offenders are gone.
- No shadow maps — grounding comes from fog, gradients, blob shadows and light design instead, which reads as art direction rather than a compromise.
- Only the active scene is mounted; geometries and materials are disposed on unmount.
- The overlay text is real DOM (crisp, selectable, screen-reader friendly), so WebGL only ever renders the world.

## Art credits

- *Le Petit Chaperon Rouge* engraving (the book's illustration): Gustave Doré, 1862 — CC0 scan via [Rijksmuseum / Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Le_Petit_Chaperon_Rouge,_RP-P-OB-33.985.jpg).
- Teddy bear models: made with love for this story (`public/models/teddy_bear.glb`, `public/models/teddybear_toy.glb`).
- Fonts: Cormorant Garamond, Great Vibes and Lato via Google Fonts.

## Deployment

The build is a fully static `dist/` (base `./` — works on any host or subpath):

- **Render** — already configured via `render.yaml` (static site, `npm run build`).
- **GitHub Pages** — the included workflow (`.github/workflows/deploy.yml`) builds and publishes on every push to `main`; enable *Settings → Pages → Source: GitHub Actions* once.
- **Vercel / Netlify** — zero-config static deploys.

## Project structure

```
src/
├── App.tsx                  # the shell: canvas + scroll anchors + overlays
├── config/palette.ts        # art direction and per-chapter moods
├── story/chapters.ts        # every word of the story
├── state/                   # scroll math + zustand store
├── scroll/                  # Lenis + ScrollTrigger orchestration, text reveals
├── three/                   # Canvas, scene router, camera director, effects,
│                            # terrain builder, wind material, shared clock
├── scenes/                  # the five chapters
├── components/
│   ├── sky/                 # sky dome, stars, moon
│   ├── scene/               # trees, flowers, butterflies, petals, fireflies,
│   │                        # god rays, ground mist
│   ├── book/                # the storybook (cover, turning page, heart riser)
│   ├── water/               # the lake shader
│   ├── castle/              # procedural castle with glowing windows
│   └── finale/              # the golden heart + particle galaxy
├── shaders/                 # all GLSL (sky, water, particles, book, effects)
└── ui/                      # loading veil, title card, chapter text, dots,
                             # finale letter + "Yes — forever", transition veil
```

## Roadmap

- [ ] **Blender → GLB pipeline** — sculpted hero trees, an ornate book model and castle architecture to replace the procedural stand-ins (via `@react-three/gltfjsx`).
- [ ] **Theatre.js** for camera choreography with a visual timeline.
- [ ] **Rapier physics** for petals and pages that can be caught mid-air.
- [ ] **WebGPU / TSL** once R3F's WebGPU path is the stable default.
- [ ] Ambient score + a soft wind bed behind the fireflies.

---

Made with love, in starlight. ✦
