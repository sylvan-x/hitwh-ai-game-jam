# 夏日祭典 · Summer Festival Quest

> A pixel-art platformer where every death peels back a layer of reality.

**Single HTML file. Zero dependencies. Open and play.**

---

## Concept

You play a tiny pixel character running through a summer festival — collecting fragments, dodging enemies, reaching the torii gate. It looks like a normal retro platformer.

**But every time you die, the camera zooms out to reveal a higher reality:**

| Death | Layer Revealed | The Game World Becomes… |
|-------|---------------|------------------------|
| 0 | Layer 1 | A **summer festival** — lanterns, fireworks, beach, booths |
| 1 | Layer 2 | A **mangaka's drawing paper** — ink sketches, manuscript grids, coffee stains |
| 2 | Layer 3 | A **printed comic book page** — halftone dots, speech bubbles, panel borders |
| 3+ | Cycles | Alternates between Layer 2 and 3, dialogue evolves |

Each layer's "creator" modifies the game world to help you — the mangaka draws a bridge, the reader erases a hazard — but their modifications introduce new dangers. The bridge drips wet ink; the erased area weakens the platform beneath it.

**The same level, rendered in three completely different visual languages.** The game world itself is the narrative.

---

## How to Play

```
← →        Move
↑ / SPACE  Jump
```

- Collect **7 summer fragments** scattered across the level
- Reach the **torii gate** at the end
- Enemies: rolling watermelons, flying lantern bugs
- Hazards: water pits, spike traps, periodic waves
- You have infinite lives — each death advances the meta-narrative

---

## Technical Details

| | |
|---|---|
| **Stack** | Vanilla HTML5 Canvas + JavaScript |
| **File** | Single `index.html` (~50 KB) |
| **Resolution** | 640×360 internal, pixelated upscale |
| **Dependencies** | None |
| **Rendering** | All sprites, textures, and effects drawn programmatically via Canvas API |
| **Browser** | Any modern browser (Chrome, Firefox, Safari, Edge) |

### Architecture

```
Game Loop (60fps)
├── Update
│   ├── Player physics & input
│   ├── Enemy AI (patrol / sine-wave flight)
│   ├── Collision detection (AABB)
│   ├── Camera tracking
│   ├── Wave hazard cycle
│   └── State machine: title → playing → dying → transition → layer_scene
├── Render (layer-aware)
│   ├── Background (3 distinct styles)
│   ├── Platforms & ground (3 styles)
│   ├── Player sprite (3 styles)
│   ├── Enemies (3 styles)
│   ├── Decorations (3 styles)
│   ├── HUD (3 styles)
│   └── Transition zoom effect
└── Layer modification system
    ├── Death 1 → Bridge added + hidden lantern
    └── Death 2 → Hazard removed + crumbly platform
```

### The Layer System

Instead of asset-swapping, every visual element is drawn by a **layer-aware rendering function**:

```javascript
function drawPlayer() {
  const layer = getLayer();
  if (layer === 1) drawPlayerFestival();    // Pixel art
  else if (layer === 2) drawPlayerPaper();   // Sketch lines + construction guides
  else drawPlayerComic();                    // Bold outlines + halftone dots
}
```

This applies to backgrounds, platforms, enemies, decorations, hazards, fragments, the torii gate, HUD, and transitions — over 30 rendering functions, each with 3 visual implementations.

---

## Design Philosophy

- **Diegetic difficulty** — the game gets harder not through stat scaling, but through unpredictable "help" from higher layers
- **Visual storytelling** — you don't read about the layers; you see the world transform around you
- **One file, no build step** — hackathon constraint: everything must run by double-clicking
- **Programmatic pixel art** — every sprite is drawn with `fillRect()` calls, no image assets

---

## Credits

Built for game jam / hackathon submission.

Made with vanilla JavaScript and Canvas API. No frameworks, no assets, no build tools.

---

## License

MIT
