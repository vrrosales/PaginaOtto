# Educational Games Catalog — Otto y su maleta

**Date:** 2026-04-22
**Target audience:** Ages 2–6
**Platform:** Web (tablet + PC)
**Language:** Spanish (es-ES)
**Tech stack:** Kaplay canvas engine (1920×960 letterbox), vanilla JS (IIFE), Web Audio API (synth sounds), HTML/CSS overlays, config-driven data
**Theme:** Otto the sloth's adventure across Venezuela with his blue suitcase

---

## Existing Game

### 0. Encuentra las letras

- **Status:** Implemented
- **Type:** Hidden object / alphabet search
- **Objective:** Find all 27 letters of the Spanish alphabet (A–Z + Ñ) hidden across 10 illustrated scenes of Venezuelan locations.
- **Educational area:** Literacy — letter recognition, letter-word association
- **Location:** `/aventuras/letras/`

---

## Literacy

### 1. Sílabas Viajeras

- **Title:** Sílabas Viajeras (Traveling Syllables)
- **Type:** Drag-and-drop word builder
- **Objective:** Drag floating syllables to compose words related to Otto's world (animals, objects, places from the story). Each correct word reveals an illustration and Otto celebrates. Progressive difficulty: 2-syllable words → 3-syllable words → 4-syllable words.
- **Requirements:**
  - Kaplay canvas with drag-and-drop mechanics (touch + mouse)
  - Config-driven word list with syllable breakdowns, associated illustrations, and difficulty tiers
  - Target slots that snap syllables into place with visual/audio feedback
  - Scrambled syllable pool per word (3–5 options including distractors)
  - Otto celebration poses on correct completion
  - Web Audio ascending tone on correct placement, gentle buzz on wrong
  - Progress tracker: words completed per session
  - 3 difficulty levels selectable from start screen
  - Reuses existing scene backgrounds as decorative context

### 2. El Cuento de Otto

- **Title:** El Cuento de Otto (Otto's Story)
- **Type:** Story sequencing / ordering puzzle
- **Objective:** Arrange scrambled story panels (from the book's 8 chapters) in the correct narrative order. Teaches sequencing, reading comprehension, and cause-effect. Once correctly ordered, the story plays back with text and animations.
- **Requirements:**
  - Kaplay canvas displaying book spread thumbnails as draggable cards
  - 8 story panels sourced from existing book spread images (`/images/1-2.png` through `14-15.png`)
  - Drag-to-reorder mechanic with snap positions and visual insertion indicators
  - 2 difficulty modes: Easy (4 panels) and Full (8 panels)
  - Correct order validation with visual glow on locked panels
  - Story playback mode after completion: auto-scroll through panels with chapter text overlay
  - Otto narration text per panel (from existing chapter descriptions)
  - Celebration screen with confetti on completion
  - Web Audio feedback: click on pickup, chime on correct drop, fanfare on completion

---

## Numbers & Math

### 3. Cuenta con Otto

- **Title:** Cuenta con Otto (Count with Otto)
- **Type:** Counting / number recognition
- **Objective:** Count specific objects or animals hidden in each illustrated scene and tap the correct number. Teaches counting 1–10, number recognition, and visual scanning.
- **Requirements:**
  - Kaplay canvas reusing existing 10 scene backgrounds
  - Config-driven data: per scene, list of countable items (e.g., "¿Cuántas mariposas ves?" with answer 4)
  - Animated items that subtly bob/pulse so kids can find them
  - Number picker UI: large touch-friendly number buttons (1–10)
  - Visual highlight of counted items after correct answer
  - Otto celebration pose + audio chime on correct answer
  - Gentle shake + try-again prompt on wrong answer (no penalty, unlimited tries)
  - Scene progression: 10 scenes matching existing backgrounds
  - Progress bar showing scenes completed
  - Final victory screen showing all numbers 1–10

### 4. La Maleta de Formas

- **Title:** La Maleta de Formas (The Suitcase of Shapes)
- **Type:** Shape recognition / spatial matching
- **Objective:** Pack Otto's suitcase by matching shapes to their silhouettes. Teaches shape names (círculo, cuadrado, triángulo, estrella, corazón, rectángulo), color recognition, and spatial awareness.
- **Requirements:**
  - Kaplay canvas showing Otto's open suitcase with shape silhouette slots
  - Floating shapes on one side, suitcase with cutout targets on the other
  - Drag-and-drop with snap-to-fit mechanic
  - Shape names spoken/displayed on successful placement ("¡Círculo!")
  - 3 difficulty levels:
    - Level 1: 3 basic shapes (circle, square, triangle)
    - Level 2: 6 shapes including star, heart, rectangle
    - Level 3: Shapes with color matching (red circle, blue square, etc.)
  - Suitcase "closes" animation when all shapes packed
  - Otto celebration + travel departure animation on completion
  - Web Audio: satisfying snap sound on placement, shape name chime

---

## Nature & Science

### 5. Animales de Venezuela

- **Title:** Animales de Venezuela (Animals of Venezuela)
- **Type:** Matching / habitat identification
- **Objective:** Match Venezuelan animals to their correct habitat scene. Teaches animal names, habitat types (beach, mountain, jungle, plains, river), and Venezuelan biodiversity.
- **Requirements:**
  - Kaplay canvas with split view: animal on one side, habitat scenes as options
  - 10+ animals native to Venezuela (oso frontino, guacamaya, tonina, chigüire, cunaguaro, cóndor, morrocoy, anaconda, tucán, delfín)
  - Each animal: illustrated sprite, name, fun fact popup on correct match
  - Habitat scenes reuse existing backgrounds (Los Roques = beach, Mérida = mountains, Canaima = jungle, Los Llanos = plains, Delta Amacuro = river)
  - Drag animal → correct habitat or tap habitat to select
  - Wrong habitat: gentle "no" animation, animal returns, hint after 2 wrong tries
  - Animal collection tracker: "Álbum de animales" showing discovered animals
  - Otto appears as guide giving habitat hints
  - Web Audio: unique animal-themed sound per correct match

### 6. Explora la Naturaleza

- **Title:** Explora la Naturaleza (Explore Nature)
- **Type:** Interactive exploration / tap-to-discover
- **Objective:** Explore each scene by tapping highlighted elements to learn nature facts. Teaches about plants, weather phenomena, ecosystems, and natural landmarks of Venezuela.
- **Requirements:**
  - Kaplay canvas reusing existing 10 scene backgrounds
  - Per scene: 3–5 discoverable hotspots (glowing circles) on natural elements
  - Each hotspot reveals: element name, emoji, fun fact in 1–2 simple sentences
  - Fact card popup with Otto pointing at the element
  - Categories of discoverable elements:
    - Plants (ceiba tree, orchid, cacao)
    - Weather (lightning over Catatumbo, trade winds, tropical rain)
    - Landmarks (Salto Ángel, tepuyes, Médanos dunes)
    - Ecosystems (coral reef, cloud forest, savanna)
  - Discovery counter per scene and global progress
  - "Explorador" badge system: bronze (10 facts), silver (20), gold (all)
  - No fail state — pure exploration and learning
  - Web Audio: nature-themed ambient tones per scene

---

## Social-Emotional

### 7. ¿Cómo se siente Otto?

- **Title:** ¿Cómo se siente Otto? (How Does Otto Feel?)
- **Type:** Emotion recognition / matching
- **Objective:** Match Otto's facial expressions/poses to described situations. Teaches emotion vocabulary (emocionado, curioso, orgulloso, feliz, valiente, amigable), empathy, and emotional awareness.
- **Requirements:**
  - Kaplay canvas with situation description at top, Otto poses as selectable options below
  - Reuses all 6 existing Otto poses with their emotional states:
    1. "¡Allá voy!" → valiente/emocionado (brave/excited)
    2. "¡Hola, hola!" → amigable (friendly)
    3. "Canta conmigo" → feliz/alegre (happy/joyful)
    4. "¡Mira eso!" → curioso/sorprendido (curious/surprised)
    5. "¡Qué emoción!" → emocionado (thrilled)
    6. "Aquí estoy" → orgulloso/tranquilo (proud/calm)
  - 10–15 situation scenarios in simple Spanish:
    - "Otto ve un lugar nuevo por primera vez" → curioso
    - "Otto toca su guitarra con su amigo colibrí" → feliz
    - "Otto termina su viaje y llega a casa" → orgulloso
  - Multiple valid answers accepted where emotions overlap
  - Explanation popup after selection: "¡Sí! Otto se siente curioso porque..." 
  - No wrong answers penalized harshly — "Puede ser, pero Otto se siente más bien..."
  - Emotion vocabulary card collection unlocked as player progresses
  - Web Audio: warm tones matching emotional valence

### 8. Amigos del Camino

- **Title:** Amigos del Camino (Friends Along the Way)
- **Type:** Choice-based scenarios / social skills
- **Objective:** Navigate friendship scenarios during Otto's journey. Choose how Otto responds in social situations → see positive outcomes of kind choices. Teaches sharing, empathy, asking for help, including others, and resolving conflicts gently.
- **Requirements:**
  - Kaplay canvas with scene illustration + dialogue bubbles
  - 8 scenarios tied to Otto's journey locations:
    1. Sharing candies from his suitcase with a new friend
    2. A bird is scared — how does Otto comfort it?
    3. Otto is lost — asking for help vs. being stubborn
    4. Another animal wants to play Otto's guitar — sharing vs. keeping
    5. An animal is left out of a group — include them?
    6. Otto makes a mistake — apologize or hide?
    7. A friend is sad — what does Otto do?
    8. Saying goodbye — how to handle separation
  - Per scenario: 2–3 response options (all positive-leaning, no trick answers)
  - Animated outcome sequence showing consequence of choice
  - Otto's expression changes to match emotional beat
  - "Friendship star" reward per completed scenario
  - Constellation tracker: collect all 8 stars → Otto's friendship constellation
  - Narration text suitable for parent to read aloud with child
  - Web Audio: gentle storytelling music, warm chime on kind choices

---

## Motor Skills

### 9. Traza el Camino

- **Title:** Traza el Camino (Trace the Path)
- **Type:** Path tracing / drawing
- **Objective:** Draw paths for Otto to walk from start to destination in each scene. Teaches fine motor control, hand-eye coordination, and directional awareness. Otto follows the drawn path with animation.
- **Requirements:**
  - Kaplay canvas with scene background, start point (Otto) and end point (destination marker)
  - Touch/mouse drawing on canvas — line follows finger/cursor
  - Path validation: line must stay within a generous corridor (wide tolerance for young children)
  - Otto walks along the drawn path after completion with walking animation
  - 10 levels with increasing path complexity:
    - Levels 1–3: Straight/gentle curves
    - Levels 4–6: Zigzag paths, simple turns
    - Levels 7–10: Paths with obstacles to trace around
  - Visual guide: dotted line showing approximate path (fades at higher levels)
  - Erase/retry button — no penalty for retrying
  - Trail effect: colorful sparkle trail follows drawing finger
  - Otto celebration at destination with scene-specific message
  - Web Audio: drawing sound while tracing, arrival fanfare

### 10. Empaca la Maleta

- **Title:** Empaca la Maleta (Pack the Suitcase)
- **Type:** Drag-and-drop spatial puzzle
- **Objective:** Help Otto pack his suitcase by dragging items into limited space. Teaches spatial reasoning, size comparison, planning, and fine motor drag-and-drop skills.
- **Requirements:**
  - Kaplay canvas: open suitcase on right, items scattered on left
  - Items from Otto's story: guitarra, dulces, dibujo de mamá, plus new items per level
  - Drag-and-drop with rotation (tap to rotate 90°) for older kids (level 2+)
  - 3 difficulty tiers:
    - Level 1 (age 2–3): 3 items, large suitcase, no rotation, generous placement
    - Level 2 (age 4–5): 5 items, medium suitcase, optional rotation
    - Level 3 (age 5–6): 7 items, snug fit required, rotation needed
  - Visual snap feedback when item fits properly
  - Items gently bounce if placed outside suitcase
  - Suitcase "full" indicator — glow when all items packed
  - Closing animation: suitcase snaps shut, Otto picks it up and waves
  - Hint system: after 30s idle, one item gently pulses suggesting placement
  - Web Audio: satisfying thud on item drop, click on rotation, celebration on complete

---

## Global Requirements

### Game Navbar

Every game must include a shared top navbar (HTML/CSS, not canvas) with the following spec:

- **Position:** Fixed at top of viewport, full width, above canvas and all overlays (`z-index: 200`)
- **Height:** 48px (compact — minimal screen real-estate loss)
- **Background:** `var(--cream)` with subtle bottom shadow
- **Layout:** Flexbox row, vertically centered, horizontal padding 16px
- **Left side:** Game title in Fredoka font (16px, weight 600, `var(--ink)` color)
- **Center (optional):** Game-specific info (e.g., scene counter, score, progress dots) — each game decides what to show here
- **Right side:** Red close button "✕" (`var(--berry)` background, white text, 32×32px circle, `border-radius: 50%`) — navigates to `/aventuras/` on click
- **Touch target:** Close button minimum 44×44px hit area (accessibility)
- **Responsive:** Text truncates on narrow screens, close button always visible
- **Implementation:** Shared HTML/CSS component — identical markup across all games. Each game's `index.html` includes it as the first element inside `#game-wrapper`. The canvas and overlays adjust with `top: 48px` offset.
- **Existing game retrofit:** "Encuentra las letras" must be updated to include this navbar

---

## Implementation Notes

### Shared Architecture

All games should follow the pattern established by "Encuentra las letras":

- **File structure:** `/aventuras/<game-slug>/` containing `index.html`, `game.js`, `config.js`, and optionally `audio.js`
- **Game engine:** Kaplay (same version as existing game: `kaplay@3001.0.19`)
- **Canvas:** 1920×960, letterbox mode, `pixelDensity: Math.min(devicePixelRatio, 2)`
- **Audio:** Web Audio API synthesized sounds via `AudioManager` pattern (no audio files)
- **UI overlays:** HTML/CSS overlays for loading, start, popups, victory screens
- **Config-driven:** All game data (words, scenes, answers) in `config.js` as plain objects
- **Touch support:** `touchToMouse: true` in Kaplay config, generous tap targets (1.5x scale area)
- **Asset loading:** Progress bar during load, WebP with JPG fallback
- **Celebration:** Confetti spawner, random Otto pose, ascending audio fanfare
- **No build tools:** Plain `<script>` tags, no bundler, no modules

### Shared Assets

- **Otto poses:** `/assets/game/otto/otto-celebrate-1.png` through `otto-celebrate-6.png`
- **Scene backgrounds:** `/assets/game/scenes/scene-01` through `scene-10` (`.webp` / `.jpg`)
- **Book spreads:** `/images/1-2.png` through `14-15.png`
- **Design system:** Fredoka (headings) + Nunito (body), CSS variables from `aventuras.css`
- **Color palette:** `--berry`, `--sun`, `--leaf`, `--vest`, `--sky-1`, `--cream`, `--ink`

### Hub Integration

Each new game gets a card in `/aventuras/index.html` game grid, following the existing card component pattern (`.game-card` with art, body, badge, meta, and CTA sections).

### Priority Order (suggested)

| Priority | Game | Reason |
|----------|------|--------|
| 1 | Cuenta con Otto | Reuses all existing scenes, simple mechanics |
| 2 | ¿Cómo se siente Otto? | Reuses all 6 Otto poses directly, minimal new assets |
| 3 | Empaca la Maleta | Core drag-drop mechanic, story-tied items |
| 4 | El Cuento de Otto | Reuses book spreads, sequencing is straightforward |
| 5 | La Maleta de Formas | Shape assets are simple to generate |
| 6 | Traza el Camino | Drawing mechanic is new but well-documented in Kaplay |
| 7 | Sílabas Viajeras | Needs careful word/syllable data curation |
| 8 | Animales de Venezuela | Needs new animal illustrations |
| 9 | Explora la Naturaleza | Needs research for accurate nature facts |
| 10 | Amigos del Camino | Most content-heavy — needs scenario writing |
