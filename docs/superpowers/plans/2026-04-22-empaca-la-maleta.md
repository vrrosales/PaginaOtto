# Empaca la Maleta — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a drag-and-drop suitcase packing game where kids drag story-related items into Otto's suitcase, with 3 difficulty levels, rotation mechanic, snap-to-fit, and hint system.

**Architecture:** Four-file game following the established pattern (config.js, audio.js, index.html, game.js). Kaplay 1920x960 canvas renders suitcase and draggable emoji items. DOM overlays handle loading, start/level-select, item popups, and victory. No scene backgrounds needed — suitcase and items are canvas-drawn.

**Tech Stack:** Kaplay v3001.0.19, vanilla JS (IIFE), Web Audio API (synth), HTML/CSS overlays, config-driven data.

---

## File Structure

```
aventuras/maleta/          # NEW directory
├── index.html             # Game wrapper, overlays, CSS
├── config.js              # Level data, items, positions
├── audio.js               # AudioManager with game-specific sounds
└── game.js                # Core drag-and-drop logic

aventuras/index.html       # MODIFY — replace "coming soon" card
```

---

### Task 1: Create config.js

**Files:**
- Create: `aventuras/maleta/config.js`

- [ ] **Step 1: Create the config file**

```javascript
// config.js — Level data for "Empaca la Maleta"
// Each level: suitcase dimensions, items with positions, difficulty settings

var GAME_CONFIG = {
  levels: [
    {
      id: 1,
      title: "Nivel 1",
      age: "2–3 años",
      allowRotation: false,
      snapDistance: 120,
      suitcase: { x: 1320, y: 480, w: 650, h: 500 },
      items: [
        { id: "guitarra", emoji: "\uD83C\uDFB8", label: "Guitarra", size: 80, startX: 250, startY: 320, slotX: 1140, slotY: 380 },
        { id: "dulces",   emoji: "\uD83C\uDF6C", label: "Dulces",   size: 72, startX: 480, startY: 550, slotX: 1400, slotY: 360 },
        { id: "dibujo",   emoji: "\uD83D\uDDBC\uFE0F", label: "Dibujo de mam\u00e1", size: 76, startX: 300, startY: 740, slotX: 1280, slotY: 580 },
      ]
    },
    {
      id: 2,
      title: "Nivel 2",
      age: "4–5 años",
      allowRotation: true,
      snapDistance: 100,
      suitcase: { x: 1320, y: 480, w: 580, h: 460 },
      items: [
        { id: "guitarra", emoji: "\uD83C\uDFB8", label: "Guitarra",   size: 72, startX: 180, startY: 260, slotX: 1120, slotY: 340 },
        { id: "dulces",   emoji: "\uD83C\uDF6C", label: "Dulces",     size: 64, startX: 420, startY: 400, slotX: 1380, slotY: 320 },
        { id: "dibujo",   emoji: "\uD83D\uDDBC\uFE0F", label: "Dibujo de mam\u00e1", size: 68, startX: 300, startY: 650, slotX: 1250, slotY: 560 },
        { id: "libro",    emoji: "\uD83D\uDCD6", label: "Librito",    size: 66, startX: 520, startY: 260, slotX: 1460, slotY: 500 },
        { id: "osito",    emoji: "\uD83E\uDDF8", label: "Osito",      size: 70, startX: 160, startY: 520, slotX: 1180, slotY: 540 },
      ]
    },
    {
      id: 3,
      title: "Nivel 3",
      age: "5–6 años",
      allowRotation: true,
      snapDistance: 80,
      suitcase: { x: 1320, y: 480, w: 520, h: 430 },
      items: [
        { id: "guitarra", emoji: "\uD83C\uDFB8", label: "Guitarra", size: 64, startX: 150, startY: 200, slotX: 1130, slotY: 340, needsRotation: false, targetAngle: 0 },
        { id: "dulces",   emoji: "\uD83C\uDF6C", label: "Dulces",   size: 56, startX: 380, startY: 350, slotX: 1340, slotY: 310, needsRotation: false, targetAngle: 0 },
        { id: "dibujo",   emoji: "\uD83D\uDDBC\uFE0F", label: "Dibujo de mam\u00e1", size: 60, startX: 520, startY: 200, slotX: 1470, slotY: 360, needsRotation: true, targetAngle: 90 },
        { id: "libro",    emoji: "\uD83D\uDCD6", label: "Librito",  size: 58, startX: 250, startY: 560, slotX: 1200, slotY: 540, needsRotation: false, targetAngle: 0 },
        { id: "osito",    emoji: "\uD83E\uDDF8", label: "Osito",    size: 62, startX: 460, startY: 720, slotX: 1420, slotY: 560, needsRotation: false, targetAngle: 0 },
        { id: "colores",  emoji: "\uD83C\uDFA8", label: "Colores",  size: 56, startX: 140, startY: 720, slotX: 1140, slotY: 460, needsRotation: true, targetAngle: 90 },
        { id: "medias",   emoji: "\uD83E\uDDE6", label: "Medias",   size: 54, startX: 560, startY: 500, slotX: 1480, slotY: 470, needsRotation: false, targetAngle: 0 },
      ]
    },
  ],

  ottoPoses: [
    "/assets/game/otto/otto-celebrate-1.png",
    "/assets/game/otto/otto-celebrate-2.png",
    "/assets/game/otto/otto-celebrate-3.png",
    "/assets/game/otto/otto-celebrate-4.png",
    "/assets/game/otto/otto-celebrate-5.png",
    "/assets/game/otto/otto-celebrate-6.png",
  ],

  settings: {
    popupDuration: 2000,
    hintDelay: 30,
    closeDuration: 1000,
  },
};
```

- [ ] **Step 2: Commit**

```bash
git add aventuras/maleta/config.js
git commit -m "feat(maleta): add config.js with 3-level item/suitcase data"
```

---

### Task 2: Create audio.js

**Files:**
- Create: `aventuras/maleta/audio.js`

- [ ] **Step 1: Create the audio file**

```javascript
// audio.js — Web Audio API synthesizer for Empaca la Maleta
// Satisfying tactile sounds for drag-and-drop packing

var AudioManager = (function () {
  function AudioManager() {
    this.ctx = null;
    this.unlocked = false;
  }

  AudioManager.prototype.unlock = function () {
    if (this.unlocked) return;
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      var buf = this.ctx.createBuffer(1, 1, 22050);
      var src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.connect(this.ctx.destination);
      src.start(0);
      this.unlocked = true;
    } catch (e) {}
  };

  AudioManager.prototype._tone = function (freq, duration, type, volume, delay) {
    if (!this.ctx) return;
    var osc = this.ctx.createOscillator();
    var gain = this.ctx.createGain();
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.frequency.value = freq;
    osc.type = type || "sine";
    var t = this.ctx.currentTime + (delay || 0);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(volume || 0.25, t + 0.03);
    gain.gain.setValueAtTime(volume || 0.25, t + duration - 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
    osc.start(t);
    osc.stop(t + duration);
  };

  // UI tap
  AudioManager.prototype.tap = function () {
    this._tone(800, 0.1, "sine", 0.2);
  };

  // Pick up item — soft pop
  AudioManager.prototype.pickup = function () {
    this._tone(440, 0.12, "sine", 0.15);
    this._tone(660, 0.1, "sine", 0.12, 0.05);
  };

  // Item snaps into slot — satisfying thud + chime
  AudioManager.prototype.snap = function () {
    this._tone(200, 0.15, "triangle", 0.2, 0);
    this._tone(600, 0.2, "sine", 0.18, 0.05);
    this._tone(800, 0.15, "sine", 0.12, 0.12);
  };

  // Rotate item — click
  AudioManager.prototype.rotate = function () {
    this._tone(500, 0.06, "square", 0.1);
    this._tone(700, 0.06, "square", 0.08, 0.04);
  };

  // Dropped in wrong spot — gentle bounce
  AudioManager.prototype.wrong = function () {
    this._tone(250, 0.2, "sine", 0.12);
  };

  // Suitcase closes — latch click
  AudioManager.prototype.suitcaseClose = function () {
    this._tone(300, 0.1, "square", 0.15, 0);
    this._tone(500, 0.08, "square", 0.12, 0.1);
    this._tone(400, 0.15, "triangle", 0.1, 0.18);
  };

  // Level complete — fanfare
  AudioManager.prototype.celebrate = function () {
    this._tone(523, 0.4, "square", 0.15, 0);
    this._tone(659, 0.4, "square", 0.15, 0.15);
    this._tone(784, 0.4, "square", 0.15, 0.30);
    this._tone(1047, 0.6, "square", 0.15, 0.45);
  };

  // Final victory jingle
  AudioManager.prototype.victory = function () {
    var melody = [
      [523, 0.15], [587, 0.15], [659, 0.15], [784, 0.3],
      [659, 0.15], [784, 0.15], [1047, 0.5]
    ];
    var offset = 0;
    for (var i = 0; i < melody.length; i++) {
      this._tone(melody[i][0], melody[i][1], "triangle", 0.25, offset);
      offset += melody[i][1];
    }
  };

  return AudioManager;
})();

var audioManager = new AudioManager();

document.addEventListener("touchstart", function _u() {
  audioManager.unlock();
  document.removeEventListener("touchstart", _u);
}, { once: true });
document.addEventListener("click", function _u() {
  audioManager.unlock();
  document.removeEventListener("click", _u);
}, { once: true });
```

- [ ] **Step 2: Commit**

```bash
git add aventuras/maleta/audio.js
git commit -m "feat(maleta): add audio.js with drag-drop sound effects"
```

---

### Task 3: Create index.html

**Files:**
- Create: `aventuras/maleta/index.html`

- [ ] **Step 1: Create the HTML file**

```html
<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8" />
<title>Empaca la Maleta &mdash; Otto y su maleta</title>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600;700&family=Nunito:wght@400;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/aventuras/game-navbar.css">
<style>
  :root {
    --berry:#e26a73;
    --ink:#2d1f17;
    --cream:#fff6e4;
    --vest:#5a9bd4;
    --vest-2:#3d7bb0;
    --sun:#ffd76b;
    --leaf:#6bbf8a;
    --brown:#6a4530;
  }
  * { box-sizing:border-box; margin:0; padding:0; }
  html, body {
    width:100%; height:100%;
    overflow:hidden;
    background:#1a1410;
    touch-action:manipulation;
    -webkit-user-select:none;
    user-select:none;
  }
  #game-wrapper {
    position:absolute;
    top:48px; left:0; right:0; bottom:0;
    display:flex; align-items:center; justify-content:center;
  }
  canvas { display:block; }

  /* ---- Loading overlay ---- */
  .overlay {
    position:absolute; inset:0; z-index:100;
    display:flex; flex-direction:column; align-items:center; justify-content:center;
    background:var(--cream);
    transition:opacity .4s ease;
  }
  .overlay.hidden { opacity:0; pointer-events:none; }
  .loading-otto { width:160px; height:160px; object-fit:contain; animation:bob 2s ease-in-out infinite; }
  @keyframes bob { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-12px)} }
  .loading-bar {
    width:240px; height:14px; background:#e8dcc8; border-radius:999px; margin:24px 0 16px;
    overflow:hidden;
  }
  .loading-fill {
    height:100%; width:0%; background:var(--berry); border-radius:999px;
    transition:width .3s ease;
  }
  .loading-text {
    font-family:'Fredoka',sans-serif; font-size:18px; font-weight:600;
    color:var(--ink);
  }

  /* ---- Start screen ---- */
  .start-screen {
    position:absolute; inset:0; z-index:80;
    display:flex; flex-direction:column; align-items:center; justify-content:center;
    background:var(--cream);
  }
  .start-screen.hidden { display:none; }
  .start-screen h1 {
    font-family:'Fredoka',sans-serif; font-size:clamp(32px,6vw,52px);
    color:var(--ink); margin-bottom:8px; text-align:center;
  }
  .start-screen p {
    font-family:'Nunito',sans-serif; font-size:18px; color:#4a372a;
    margin-bottom:28px; text-align:center; max-width:420px; padding:0 20px;
  }
  .start-otto { width:200px; height:200px; object-fit:contain; margin-bottom:20px; animation:bob 2.5s ease-in-out infinite; }

  /* Level selector */
  .level-grid {
    display:flex; gap:16px; flex-wrap:wrap; justify-content:center; padding:0 16px;
  }
  .level-btn {
    display:flex; flex-direction:column; align-items:center; gap:4px;
    padding:18px 28px; border-radius:20px; border:3px solid transparent;
    background:#fff; cursor:pointer;
    box-shadow:0 5px 0 rgba(0,0,0,.06);
    transition:transform .15s ease, box-shadow .15s ease, border-color .15s ease;
    min-width:120px;
  }
  .level-btn:hover { transform:translateY(-3px); box-shadow:0 8px 0 rgba(0,0,0,.06); border-color:var(--vest); }
  .level-btn:active { transform:translateY(1px); box-shadow:0 2px 0 rgba(0,0,0,.06); }
  .level-btn .level-num {
    font-family:'Fredoka',sans-serif; font-size:32px; font-weight:700; color:var(--vest);
  }
  .level-btn .level-label {
    font-family:'Nunito',sans-serif; font-size:13px; font-weight:700; color:#4a372a;
  }
  .level-btn .level-age {
    font-family:'Nunito',sans-serif; font-size:11px; color:#8a7565;
  }

  /* ---- Navbar HUD ---- */
  .hud-pill {
    background:rgba(45,31,23,.08); padding:4px 12px; border-radius:999px;
    font-family:'Fredoka',sans-serif; font-size:13px; font-weight:600;
    color:var(--ink);
  }
  .hud-pill.hidden { display:none; }

  /* ---- Item popup ---- */
  .popup {
    position:absolute; inset:0; z-index:90;
    display:flex; align-items:center; justify-content:center;
    background:rgba(45,31,23,.45);
    transition:opacity .3s ease;
  }
  .popup.hidden { opacity:0; pointer-events:none; }
  .popup-card {
    background:#fff; border-radius:32px; padding:36px 44px;
    text-align:center; max-width:340px; width:90%;
    box-shadow:0 20px 60px rgba(0,0,0,.3);
    animation:popIn .35s ease;
  }
  @keyframes popIn { from{transform:scale(.7);opacity:0} to{transform:scale(1);opacity:1} }
  .popup-emoji { font-size:64px; display:block; margin-bottom:8px; }
  .popup-label {
    font-family:'Fredoka',sans-serif; font-size:28px; font-weight:700;
    color:var(--vest); margin-bottom:8px;
  }
  .popup-otto {
    width:100px; height:100px; object-fit:contain; margin-top:8px;
    animation:bob 1.5s ease-in-out infinite;
  }

  /* ---- Rotate hint ---- */
  .rotate-hint {
    position:absolute; bottom:90px; left:50%; transform:translateX(-50%); z-index:55;
    background:rgba(90,155,212,.92); color:#fff; padding:8px 20px; border-radius:999px;
    font-family:'Fredoka',sans-serif; font-size:15px; font-weight:600;
    animation:popIn .2s ease;
  }
  .rotate-hint.hidden { display:none; }

  /* ---- Victory overlay ---- */
  .victory {
    position:absolute; inset:0; z-index:95;
    display:flex; flex-direction:column; align-items:center; justify-content:center;
    background:var(--cream);
    transition:opacity .4s ease;
  }
  .victory.hidden { opacity:0; pointer-events:none; }
  .victory h1 {
    font-family:'Fredoka',sans-serif; font-size:clamp(28px,5vw,48px);
    color:var(--ink); margin-bottom:8px; text-align:center;
  }
  .victory p {
    font-family:'Nunito',sans-serif; font-size:18px; color:#4a372a;
    margin-bottom:24px; text-align:center; max-width:400px; padding:0 20px;
  }
  .victory-items {
    display:flex; flex-wrap:wrap; justify-content:center; gap:10px;
    max-width:400px; margin-bottom:32px; padding:0 16px;
  }
  .victory-item {
    width:56px; height:56px; border-radius:16px;
    background:var(--vest); color:#fff;
    font-size:32px;
    display:flex; align-items:center; justify-content:center;
    animation:letterPop .3s ease both;
  }
  @keyframes letterPop { from{transform:scale(0);opacity:0} to{transform:scale(1);opacity:1} }
  .victory-otto { width:200px; height:200px; object-fit:contain; margin-bottom:16px; animation:bob 2s ease-in-out infinite; }
  .victory-btns { display:flex; gap:12px; flex-wrap:wrap; justify-content:center; }
  .btn-game {
    display:inline-flex; align-items:center; gap:8px;
    padding:14px 28px; border-radius:999px; border:none; cursor:pointer;
    font-family:'Fredoka',sans-serif; font-weight:600; font-size:17px;
    text-decoration:none; transition:transform .15s ease, box-shadow .15s ease;
  }
  .btn-game--primary { background:var(--berry); color:#fff; box-shadow:0 5px 0 #b04e55; }
  .btn-game--primary:hover { transform:translateY(-2px); box-shadow:0 7px 0 #b04e55; }
  .btn-game--ghost { background:#fff; color:var(--ink); box-shadow:0 5px 0 rgba(0,0,0,.08); }
  .btn-game--ghost:hover { transform:translateY(-2px); box-shadow:0 7px 0 rgba(0,0,0,.08); }

  /* ---- Confetti ---- */
  .confetti { position:absolute; width:12px; height:12px; border-radius:3px; animation:fall linear forwards; pointer-events:none; }
  @keyframes fall { 0%{transform:translateY(-20px) rotate(0deg);opacity:1} 100%{transform:translateY(100vh) rotate(720deg);opacity:0} }

  /* ---- Responsive ---- */
  @media (max-width:500px) {
    .level-grid { gap:10px; }
    .level-btn { padding:14px 20px; min-width:90px; }
    .level-btn .level-num { font-size:26px; }
  }
</style>
</head>
<body>

<nav class="game-navbar">
  <span class="game-navbar__title">Empaca la Maleta</span>
  <div class="game-navbar__center">
    <span class="hud-pill hidden" id="level-indicator"></span>
    <span class="hud-pill hidden" id="item-counter"></span>
  </div>
  <a href="/aventuras/" class="game-navbar__close" aria-label="Cerrar juego">&times;</a>
</nav>

<div id="game-wrapper">
  <canvas id="game-canvas"></canvas>

  <!-- Loading -->
  <div class="overlay" id="loading-screen">
    <img src="/assets/game/otto/otto-celebrate-1.png" class="loading-otto" alt="Otto" />
    <div class="loading-bar"><div class="loading-fill" id="loading-fill"></div></div>
    <p class="loading-text">Cargando aventura...</p>
  </div>

  <!-- Start screen with level selection -->
  <div class="start-screen hidden" id="start-screen">
    <img src="/assets/game/otto/otto-celebrate-2.png" class="start-otto" alt="Otto" />
    <h1>&iexcl;Empaca la Maleta!</h1>
    <p>Ayuda a Otto a empacar su maleta. Arrastra los objetos hasta que quepan todos.</p>
    <div class="level-grid">
      <button class="level-btn" data-level="1">
        <span class="level-num">1</span>
        <span class="level-label">3 objetos</span>
        <span class="level-age">2&ndash;3 a&ntilde;os</span>
      </button>
      <button class="level-btn" data-level="2">
        <span class="level-num">2</span>
        <span class="level-label">5 objetos</span>
        <span class="level-age">4&ndash;5 a&ntilde;os</span>
      </button>
      <button class="level-btn" data-level="3">
        <span class="level-num">3</span>
        <span class="level-label">7 objetos</span>
        <span class="level-age">5&ndash;6 a&ntilde;os</span>
      </button>
    </div>
  </div>

  <!-- Item placed popup -->
  <div class="popup hidden" id="item-popup">
    <div class="popup-card">
      <span class="popup-emoji" id="popup-emoji"></span>
      <div class="popup-label" id="popup-label"></div>
      <img class="popup-otto" id="popup-otto" alt="Otto" />
    </div>
  </div>

  <!-- Rotate hint -->
  <div class="rotate-hint hidden" id="rotate-hint">&iexcl;Toca para girar! &circlearrowright;</div>

  <!-- Victory -->
  <div class="victory hidden" id="victory-screen">
    <img class="victory-otto" id="victory-otto" alt="Otto celebrando" />
    <h1>&iexcl;La maleta est&aacute; lista!</h1>
    <p>Otto empac&oacute; todo. &iexcl;Listo para la aventura!</p>
    <div class="victory-items" id="victory-items"></div>
    <div class="victory-btns">
      <button class="btn-game btn-game--primary" id="replay-btn">&#x1f504; Otro nivel</button>
      <a href="/aventuras/" class="btn-game btn-game--ghost">&larr; Volver</a>
    </div>
  </div>
</div>

<script src="https://unpkg.com/kaplay@3001.0.19/dist/kaplay.js"></script>
<script src="config.js"></script>
<script src="audio.js"></script>
<script src="game.js"></script>
</body>
</html>
```

- [ ] **Step 2: Commit**

```bash
git add aventuras/maleta/index.html
git commit -m "feat(maleta): add index.html with overlays and level selector"
```

---

### Task 4: Create game.js

**Files:**
- Create: `aventuras/maleta/game.js`

- [ ] **Step 1: Create the game logic file**

```javascript
// game.js — Core game logic for "Empaca la Maleta"
// Depends on: config.js (GAME_CONFIG), audio.js (audioManager)

(function () {
  "use strict";

  // ---- DOM helpers ----
  var $ = function (id) { return document.getElementById(id); };
  var show = function (id) { $(id).classList.remove("hidden"); };
  var hide = function (id) { $(id).classList.add("hidden"); };

  // ---- Initialize Kaplay ----
  var k = kaplay({
    width: 1920,
    height: 960,
    letterbox: true,
    pixelDensity: Math.min(window.devicePixelRatio, 2),
    background: [255, 246, 228],
    canvas: $("game-canvas"),
    touchToMouse: true,
    crisp: false,
    global: false,
  });

  var levels = GAME_CONFIG.levels;
  var settings = GAME_CONFIG.settings;

  // ---- Load assets (Otto poses only) ----
  var totalAssets = 6;
  var loadedAssets = 0;

  function updateLoadBar() {
    loadedAssets++;
    var pct = Math.round((loadedAssets / totalAssets) * 100);
    $("loading-fill").style.width = pct + "%";
  }

  for (var i = 1; i <= 6; i++) {
    k.loadSprite("otto-" + i, "/assets/game/otto/otto-celebrate-" + i + ".png").then(updateLoadBar);
  }

  k.onLoad(function () {
    $("loading-fill").style.width = "100%";
    setTimeout(function () {
      hide("loading-screen");
      show("start-screen");
    }, 400);
  });

  // ---- Level buttons ----
  var levelBtns = document.querySelectorAll(".level-btn");
  for (var n = 0; n < levelBtns.length; n++) {
    (function (btn) {
      btn.addEventListener("click", function () {
        audioManager.unlock();
        audioManager.tap();
        var lvl = parseInt(btn.getAttribute("data-level"), 10);
        hide("start-screen");
        startLevel(lvl - 1);
      });
    })(levelBtns[n]);
  }

  // ---- Replay button ----
  $("replay-btn").addEventListener("click", function () {
    audioManager.tap();
    hide("victory-screen");
    clearCanvas();
    show("start-screen");
  });

  // ---- Game state ----
  var currentLevel = null;
  var currentLevelIndex = 0;
  var levelActive = false;
  var dragging = null;
  var dragOffset = null;
  var dragStartPos = null;
  var didDrag = false;
  var placedCount = 0;
  var totalItems = 0;
  var lastActivityTime = 0;
  var hintItem = null;

  // ---- Clear all canvas objects ----
  function clearCanvas() {
    k.destroyAll("suitcase");
    k.destroyAll("slot");
    k.destroyAll("draggable");
  }

  // ---- Ambient background: floating suitcase emojis ----
  var bgShapes = [];
  var suitcaseEmojis = ["\uD83E\uDDF3", "\u2B50", "\uD83C\uDF1F", "\uD83C\uDFB8", "\uD83C\uDF6C", "\uD83D\uDCD6"];
  for (var s = 0; s < 10; s++) {
    var shape = k.add([
      k.text(suitcaseEmojis[s % suitcaseEmojis.length], { size: 24 + Math.random() * 20 }),
      k.pos(Math.random() * 1920, Math.random() * 960),
      k.opacity(0.05 + Math.random() * 0.04),
      k.anchor("center"),
      k.z(0),
      "bg-shape",
    ]);
    bgShapes.push({
      obj: shape,
      speed: 12 + Math.random() * 20,
      drift: Math.random() * Math.PI * 2,
      origX: shape.pos.x,
    });
  }

  k.onUpdate(function () {
    for (var i = 0; i < bgShapes.length; i++) {
      var b = bgShapes[i];
      b.obj.pos.y -= b.speed * k.dt();
      b.obj.pos.x = b.origX + Math.sin(k.time() * 0.4 + b.drift) * 35;
      if (b.obj.pos.y < -60) {
        b.obj.pos.y = 1020;
        b.obj.pos.x = Math.random() * 1920;
        b.origX = b.obj.pos.x;
      }
    }
  });

  // ---- Start a level ----
  function startLevel(index) {
    currentLevelIndex = index;
    currentLevel = levels[index];
    levelActive = true;
    placedCount = 0;
    totalItems = currentLevel.items.length;
    lastActivityTime = k.time();
    hintItem = null;
    dragging = null;

    // Update navbar HUD
    $("level-indicator").textContent = currentLevel.title;
    $("item-counter").textContent = "\uD83E\uDDF3 0 / " + totalItems;
    show("level-indicator");
    show("item-counter");

    // Hide overlays
    hide("item-popup");
    hide("victory-screen");
    hide("rotate-hint");

    // Clear previous canvas objects
    clearCanvas();

    // Draw suitcase
    drawSuitcase(currentLevel.suitcase);

    // Create slots (ghost silhouettes)
    currentLevel.items.forEach(function (item) {
      createSlot(item);
    });

    // Create draggable items
    currentLevel.items.forEach(function (item, idx) {
      createItem(item, idx);
    });
  }

  // ---- Draw suitcase ----
  function drawSuitcase(sc) {
    // Handle
    k.add([
      k.rect(140, 24, { radius: 12 }),
      k.pos(sc.x, sc.y - sc.h / 2 - 18),
      k.anchor("center"),
      k.color(106, 69, 48),
      k.z(1),
      "suitcase",
    ]);

    // Body
    k.add([
      k.rect(sc.w, sc.h, { radius: 28 }),
      k.pos(sc.x, sc.y),
      k.anchor("center"),
      k.color(90, 155, 212),
      k.z(1),
      "suitcase",
    ]);

    // Interior
    k.add([
      k.rect(sc.w - 24, sc.h - 24, { radius: 20 }),
      k.pos(sc.x, sc.y),
      k.anchor("center"),
      k.color(255, 246, 228),
      k.z(2),
      "suitcase",
    ]);

    // Left latch
    k.add([
      k.rect(36, 14, { radius: 7 }),
      k.pos(sc.x - 60, sc.y - sc.h / 2 + 5),
      k.anchor("center"),
      k.color(199, 158, 224),
      k.z(2),
      "suitcase",
    ]);

    // Right latch
    k.add([
      k.rect(36, 14, { radius: 7 }),
      k.pos(sc.x + 60, sc.y - sc.h / 2 + 5),
      k.anchor("center"),
      k.color(199, 158, 224),
      k.z(2),
      "suitcase",
    ]);

    // Decorative border line
    k.add([
      k.rect(sc.w - 60, 3),
      k.pos(sc.x, sc.y - sc.h / 2 + 30),
      k.anchor("center"),
      k.color(61, 123, 176),
      k.opacity(0.3),
      k.z(2),
      "suitcase",
    ]);
  }

  // ---- Create slot (ghost silhouette) ----
  function createSlot(itemData) {
    var slot = k.add([
      k.text(itemData.emoji, { size: itemData.size * 0.9 }),
      k.pos(itemData.slotX, itemData.slotY),
      k.anchor("center"),
      k.opacity(0.12),
      k.z(3),
      "slot",
      { itemId: itemData.id, filled: false },
    ]);

    if (itemData.targetAngle) {
      slot.angle = itemData.targetAngle;
    }

    return slot;
  }

  // ---- Create draggable item ----
  function createItem(itemData, idx) {
    var item = k.add([
      k.text(itemData.emoji, { size: itemData.size }),
      k.pos(itemData.startX, itemData.startY),
      k.anchor("center"),
      k.area(),
      k.opacity(0.92),
      k.z(10 + idx),
      k.timer(),
      "draggable",
      {
        itemId: itemData.id,
        label: itemData.label,
        emoji: itemData.emoji,
        placed: false,
        origX: itemData.startX,
        origY: itemData.startY,
        origZ: 10 + idx,
        currentAngle: 0,
        targetAngle: itemData.targetAngle || 0,
        needsRotation: itemData.needsRotation || false,
        itemSize: itemData.size,
      },
    ]);

    return item;
  }

  // ---- Drag-and-drop: mouse press ----
  k.onMousePress(function () {
    if (!levelActive) return;
    var mp = k.mousePos();
    var items = k.get("draggable");

    // Sort by z descending (top items first)
    items.sort(function (a, b) { return b.z - a.z; });

    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (it.placed) continue;

      // Distance check for tap target (generous radius)
      var dist = mp.dist(it.pos);
      if (dist < it.itemSize * 0.8) {
        dragging = it;
        dragStartPos = k.vec2(mp.x, mp.y);
        dragOffset = k.vec2(mp.x - it.pos.x, mp.y - it.pos.y);
        didDrag = false;
        it.z = 200;
        it.opacity = 1.0;
        audioManager.pickup();
        break;
      }
    }
  });

  // ---- Drag-and-drop: mouse move ----
  k.onUpdate(function () {
    if (!dragging) return;
    var mp = k.mousePos();
    var dist = dragStartPos.dist(mp);
    if (dist > 10) {
      didDrag = true;
      dragging.pos.x = mp.x - dragOffset.x;
      dragging.pos.y = mp.y - dragOffset.y;
    }
  });

  // ---- Drag-and-drop: mouse release ----
  k.onMouseRelease(function () {
    if (!dragging) return;

    // Tap without drag → rotate (level 2+)
    if (!didDrag && currentLevel.allowRotation) {
      dragging.currentAngle = (dragging.currentAngle + 90) % 360;
      dragging.angle = dragging.currentAngle;
      dragging.z = dragging.origZ;
      dragging.opacity = 0.92;
      audioManager.rotate();
      dragging = null;
      lastActivityTime = k.time();
      clearHint();
      return;
    }

    // Drag completed → try snap
    if (didDrag) {
      var snapped = trySnap(dragging);
      if (!snapped) {
        bounceBack(dragging);
      }
    } else {
      // Short press with no rotation — restore
      dragging.z = dragging.origZ;
      dragging.opacity = 0.92;
    }

    dragging = null;
  });

  // ---- Snap logic ----
  function trySnap(item) {
    var slots = k.get("slot");
    for (var i = 0; i < slots.length; i++) {
      var slot = slots[i];
      if (slot.filled) continue;
      if (slot.itemId !== item.itemId) continue;

      var dist = item.pos.dist(slot.pos);
      if (dist > currentLevel.snapDistance) continue;

      // Check rotation (level 3)
      if (item.needsRotation && item.currentAngle !== item.targetAngle) {
        audioManager.wrong();
        showRotateHint();
        bounceBack(item);
        return true;
      }

      // Snap into place
      slot.filled = true;
      item.placed = true;
      item.pos.x = slot.pos.x;
      item.pos.y = slot.pos.y;
      item.z = 50;
      item.opacity = 1.0;

      // Match slot rotation
      if (item.targetAngle) {
        item.angle = item.targetAngle;
        item.currentAngle = item.targetAngle;
      }

      // Hide ghost
      slot.opacity = 0;

      placedCount++;
      lastActivityTime = k.time();
      clearHint();

      audioManager.snap();
      $("item-counter").textContent = "\uD83E\uDDF3 " + placedCount + " / " + totalItems;
      showItemPopup(item);

      if (placedCount >= totalItems) {
        levelActive = false;
        setTimeout(function () {
          onLevelComplete();
        }, settings.popupDuration + 300);
      }

      return true;
    }
    return false;
  }

  // ---- Bounce back ----
  function bounceBack(item) {
    audioManager.wrong();
    var origPos = k.vec2(item.origX, item.origY);
    item.tween(
      k.vec2(item.pos.x, item.pos.y),
      origPos,
      0.35,
      function (v) { item.pos = v; },
      k.easings.easeOutBack
    );
    item.z = item.origZ;
    item.opacity = 0.92;
  }

  // ---- Item popup ----
  function showItemPopup(item) {
    $("popup-emoji").textContent = item.emoji;
    $("popup-label").textContent = "\u00a1" + item.label + "!";

    var poseIdx = Math.floor(Math.random() * 6) + 1;
    $("popup-otto").src = "/assets/game/otto/otto-celebrate-" + poseIdx + ".png";

    show("item-popup");

    setTimeout(function () {
      hide("item-popup");
    }, settings.popupDuration);
  }

  // ---- Rotate hint ----
  function showRotateHint() {
    show("rotate-hint");
    setTimeout(function () {
      hide("rotate-hint");
    }, 2000);
  }

  // ---- Hint system (30s idle) ----
  k.onUpdate(function () {
    if (!levelActive || dragging || placedCount >= totalItems) return;
    var elapsed = k.time() - lastActivityTime;
    if (elapsed > settings.hintDelay && !hintItem) {
      var items = k.get("draggable");
      for (var i = 0; i < items.length; i++) {
        if (!items[i].placed) {
          hintItem = items[i];
          break;
        }
      }
    }
  });

  // Pulse hint item
  k.onUpdate(function () {
    if (!hintItem) return;
    if (hintItem.placed) { hintItem = null; return; }
    var pulse = 1 + Math.sin(k.time() * 3) * 0.1;
    hintItem.scale = k.vec2(pulse, pulse);
  });

  function clearHint() {
    if (hintItem) {
      hintItem.scale = k.vec2(1, 1);
      hintItem = null;
    }
  }

  // ---- Level complete ----
  function onLevelComplete() {
    audioManager.celebrate();
    hide("level-indicator");
    hide("item-counter");
    hide("rotate-hint");

    suitcaseCloseAnimation(function () {
      audioManager.victory();
      showVictory();
    });
  }

  // ---- Suitcase closing animation ----
  function suitcaseCloseAnimation(onDone) {
    var sc = currentLevel.suitcase;

    // Add lid
    var lid = k.add([
      k.rect(sc.w, sc.h / 2, { radius: 28 }),
      k.pos(sc.x, sc.y - sc.h),
      k.anchor("center"),
      k.color(61, 123, 176),
      k.z(100),
      k.timer(),
      "suitcase",
    ]);

    lid.tween(
      k.vec2(sc.x, sc.y - sc.h),
      k.vec2(sc.x, sc.y - sc.h / 4),
      0.6,
      function (v) { lid.pos = v; },
      k.easings.easeInQuad
    );

    audioManager.suitcaseClose();
    setTimeout(onDone, settings.closeDuration);
  }

  // ---- Victory screen ----
  function showVictory() {
    var container = $("victory-items");
    container.innerHTML = "";

    currentLevel.items.forEach(function (item, i) {
      var el = document.createElement("div");
      el.className = "victory-item";
      el.textContent = item.emoji;
      el.style.animationDelay = (i * 0.08) + "s";
      container.appendChild(el);
    });

    var poseIdx = Math.floor(Math.random() * 6) + 1;
    $("victory-otto").src = "/assets/game/otto/otto-celebrate-" + poseIdx + ".png";

    show("victory-screen");
    spawnConfetti($("victory-screen"));
  }

  // ---- Confetti ----
  function spawnConfetti(parent) {
    var colors = ["#e26a73", "#ffd76b", "#6bbf8a", "#5a9bd4", "#ffb347", "#c79ee0"];
    for (var i = 0; i < 40; i++) {
      var c = document.createElement("div");
      c.className = "confetti";
      c.style.left = (Math.random() * 100) + "%";
      c.style.top = "-20px";
      c.style.background = colors[Math.floor(Math.random() * colors.length)];
      c.style.width = (8 + Math.random() * 10) + "px";
      c.style.height = (8 + Math.random() * 10) + "px";
      c.style.animationDuration = (1.5 + Math.random() * 2) + "s";
      c.style.animationDelay = (Math.random() * 0.8) + "s";
      parent.appendChild(c);
      (function (el) {
        setTimeout(function () { el.remove(); }, 4000);
      })(c);
    }
  }

})();
```

- [ ] **Step 2: Verify in browser**

Open `http://localhost:<port>/aventuras/maleta/` in browser. Check:
- Loading screen shows, then start screen with 3 level buttons
- Pick Level 1 — suitcase renders on right, 3 items on left
- Drag items toward suitcase — snap when close, bounce when not
- Each snap shows popup with item name + Otto
- After all 3 placed, suitcase lid closes, victory screen appears
- "Otro nivel" returns to start screen

- [ ] **Step 3: Commit**

```bash
git add aventuras/maleta/game.js
git commit -m "feat(maleta): add game.js with drag-drop packing mechanics"
```

---

### Task 5: Update aventuras hub page

**Files:**
- Modify: `aventuras/index.html:86-96`

- [ ] **Step 1: Replace the "coming soon" card with Empaca la Maleta card**

Replace the `<div class="game-card game-card--coming-soon">...</div>` block (lines 86-96) with:

```html
    <a href="/aventuras/maleta/" class="game-card">
      <div class="game-card-art" style="background:linear-gradient(135deg,var(--vest),var(--sun))">
        <img src="/assets/game/otto/otto-celebrate-2.png" alt="Otto empacando" loading="lazy" />
      </div>
      <div class="game-card-body">
        <span class="game-badge">Nuevo</span>
        <h2>Empaca la Maleta</h2>
        <p>Ayuda a Otto a empacar su maleta arrastrando los objetos al lugar correcto.</p>
        <div class="game-meta">
          <span>&#x1F9F3; 3 niveles</span>
          <span>&#x1F4E6; Arrastra y suelta</span>
          <span>&#x1f476; 2&ndash;6 a&ntilde;os</span>
        </div>
      </div>
      <div class="game-card-cta">
        <span class="btn btn-primary">&iexcl;Jugar!</span>
      </div>
    </a>
```

- [ ] **Step 2: Verify hub page**

Open `http://localhost:<port>/aventuras/` — new card should appear in grid, clickable, links to `/aventuras/maleta/`.

- [ ] **Step 3: Commit**

```bash
git add aventuras/index.html
git commit -m "feat(hub): add Empaca la Maleta card to aventuras grid"
```

---

### Task 6: Browser testing checklist

- [ ] **Level 1 (age 2-3)**
  - 3 items render on left, suitcase on right
  - Ghost silhouettes visible inside suitcase (low opacity emojis)
  - Drag item to matching slot → snaps into place + popup + sound
  - Drag item to wrong position → bounces back + gentle sound
  - Tapping item does NOT rotate (rotation disabled for level 1)
  - After 30s idle, one item pulses
  - All 3 placed → lid closes → victory screen with confetti

- [ ] **Level 2 (age 4-5)**
  - 5 items render, medium suitcase
  - Tapping item rotates it 90° with click sound
  - Items can be placed in any rotation (rotation optional, not required)
  - All 5 placed → victory

- [ ] **Level 3 (age 5-6)**
  - 7 items render, smaller suitcase
  - Items with `needsRotation: true` show rotated ghost in suitcase
  - Dropping item with wrong rotation → "Toca para girar" hint + bounce back
  - Rotate item to match ghost orientation → now snaps correctly
  - All 7 placed → victory

- [ ] **Cross-device**
  - Touch drag works on tablet/phone (touchToMouse)
  - Letterbox maintains aspect ratio on different screen sizes
  - Level buttons have adequate touch targets
  - Navbar close button returns to hub

- [ ] **Fix any issues found, then commit**

```bash
git add -A aventuras/maleta/
git commit -m "fix(maleta): polish after browser testing"
```
