# Summer Festival Quest — Design Document

## Elevator Pitch

A pixel-art platformer that looks like a normal retro game — until you die. Every death zooms the camera out to reveal a "higher reality": the player is a character in a manga, being drawn by a struggling artist, whose work is being read by a child on a beach. Each "creator" tries to help by modifying the level, but their help creates new dangers. The same game world is rendered in three completely different visual languages — festival pixels, ink sketches, and comic print.

## Core Mechanic

**Death as narrative progression.** Each death is not failure; it's the mechanism that advances the meta-story and transforms the game world.

## Layers

### Layer 1 — Summer Festival (Pixel World)
- Night sky with stars and crescent moon
- Beach section: sand ground, coconut trees, wave hazards
- Festival section: stone paths, lantern posts, booths
- Player: 20×28 pixel sprite with blue yukata and kitsune mask
- Enemies: watermelon (ground patrol), lantern bug (sine-wave flight)
- Collectibles: 7 golden diamond fragments
- Goal: red torii gate

### Layer 2 — Mangaka's Drawing Paper
Trigger: 1st death
- Background: warm manuscript paper with blue grid lines, margin marks, paper grain
- Sky: pale watercolor wash at top
- "Moon": coffee cup ring stain
- Ground: brown ink outlines with cross-hatching, eraser crumbs scattered
- Player: sketchy lines with blue pencil construction circles, stick-figure legs
- Enemies: rough ink outlines with guide circles
- Annotation: "water" label near water hazards
- **Modification**: Bridge drawn over first gap (wet ink, dripping), hidden lantern bug added nearby
- Dialogue: "Oh no, my character! Let me draw a bridge..."

### Layer 3 — Comic Book Page
Trigger: 2nd death
- Background: yellowed comic paper with halftone dot patterns
- Panel borders around screen edges, page number ("P.17")
- Sound effects in background (ドン！ザッ キラ☆)
- Ground: bold black ink with white speed lines
- Player: comic-style bold outlines, halftone shading on clothing, speed lines when running
- Enemies: bold outlines with screen tone dots
- **Modification**: One spike hazard removed (erased by reader), replaced with crumbly platform (water-damaged paper effect)
- Dialogue: "Huh? He fell again. Let me rub this out..."

### Beyond Layer 3
Cycles between Layer 2 and 3, with evolving dialogue. All gameplay modifications remain active.

## Level Design

- 5120px wide scrolling level (8 screens at 640px)
- Left half: beach theme (sand, waves, coconut platforms)
- Right half: festival theme (stone paths, booths, moving lantern platforms)
- 7 collectible fragments spread across the level
- 4 checkpoints (respawn on death)
- 5 watermelon enemies, 3 lantern bug enemies (4 after modification)
- 3 water pits, 2 spike traps
- Final challenge: crumbly platform section (post-modification)
- Goal: torii gate at x=4700

## Technical Implementation

- **File**: Single `index.html`, zero dependencies
- **Rendering**: Canvas API, 640×360 internal resolution, CSS pixelated upscaling
- **Physics**: Custom AABB collision, variable-height jumping, gravity simulation
- **Sprites**: All programmatic — every visual element drawn with fillRect/arc/stroke
- **State Machine**: title → playing → dying → transition_out → layer_scene → transition_in → (playing | win)
- **Layer System**: All 30+ rendering functions are layer-aware via `getLayer()` dispatch

## Visual Philosophy

The game doesn't tell you about the meta-layers through text — you see the world transform. The same platform is sand in Layer 1, ink hatching in Layer 2, and printed black in Layer 3. The player character has the same silhouette but completely different rendering: pixel art → sketch lines → comic outlines. This visual transformation IS the narrative.
