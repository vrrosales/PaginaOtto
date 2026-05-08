// game.js — Core game logic for "La Maleta de Formas"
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

  // ---- Suitcase layout constants ----
  var SUIT = {
    x: 1400,
    y: 490,
    w: 720,
    h: 650,
    padX: 30,
    padY: 40,
  };
  SUIT.innerW = SUIT.w - SUIT.padX * 2;
  SUIT.innerH = SUIT.h - SUIT.padY * 2 - 20;
  SUIT.innerX = SUIT.x;
  SUIT.innerY = SUIT.y + 15;

  // ---- Shape pool area (left side) ----
  var POOL = { x: 80, y: 100, w: 840, h: 760 };

  // ---- Load Otto poses ----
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

  // ---- Game state ----
  var currentLevel = null;
  var gameActive = false;
  var shapesPlaced = 0;
  var totalShapes = 0;
  var dragging = null;
  var dragOffX = 0;
  var dragOffY = 0;
  var lastInteractionTime = 0;
  var hintShown = false;

  // ---- Level buttons ----
  $("level-1-btn").addEventListener("click", function () {
    audioManager.unlock(); audioManager.tap();
    startLevel(0);
  });
  $("level-2-btn").addEventListener("click", function () {
    audioManager.unlock(); audioManager.tap();
    startLevel(1);
  });
  $("level-3-btn").addEventListener("click", function () {
    audioManager.unlock(); audioManager.tap();
    startLevel(2);
  });

  // ---- Replay / back ----
  $("replay-btn").addEventListener("click", function () {
    audioManager.tap();
    hide("victory-screen");
    show("start-screen");
  });

  // ---- Shape geometry helpers ----
  function triPoints(size) {
    var h = size * 0.866;
    return [
      k.vec2(0, -h * 0.6),
      k.vec2(-size / 2, h * 0.4),
      k.vec2(size / 2, h * 0.4),
    ];
  }

  function starPoints(size) {
    var pts = [];
    var R = size / 2;
    var r = R * 0.38;
    for (var i = 0; i < 10; i++) {
      var angle = (i * Math.PI / 5) - Math.PI / 2;
      var radius = (i % 2 === 0) ? R : r;
      pts.push(k.vec2(Math.cos(angle) * radius, Math.sin(angle) * radius));
    }
    return pts;
  }

  function heartPoints(size) {
    var pts = [];
    var sc = size / 32;
    for (var i = 0; i < 28; i++) {
      var t = (i / 28) * Math.PI * 2;
      var sinT = Math.sin(t);
      var x = sc * 16 * sinT * sinT * sinT;
      var y = -sc * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      pts.push(k.vec2(x, y - sc * 2));
    }
    return pts;
  }

  // Returns Kaplay shape component for a given type
  function shapeComp(type, size) {
    switch (type) {
      case "circle":    return k.circle(size / 2);
      case "square":    return k.rect(size, size, { radius: 6 });
      case "triangle":  return k.polygon(triPoints(size));
      case "star":      return k.polygon(starPoints(size));
      case "heart":     return k.polygon(heartPoints(size));
      case "rectangle": return k.rect(size * 1.4, size * 0.85, { radius: 6 });
      default:          return k.circle(size / 2);
    }
  }

  // ---- Start a level ----
  function startLevel(levelIndex) {
    currentLevel = levels[levelIndex];
    shapesPlaced = 0;
    totalShapes = currentLevel.shapes.length;
    gameActive = true;
    dragging = null;
    lastInteractionTime = k.time();
    hintShown = false;

    hide("start-screen");
    hide("victory-screen");
    hide("celebration-screen");
    hide("shape-toast");

    // Update navbar
    $("progress-counter").textContent = "\uD83E\uDDE9 0 / " + totalShapes;
    show("progress-counter");

    // Clear canvas
    k.destroyAll("suitcase");
    k.destroyAll("slot");
    k.destroyAll("draggable");
    k.destroyAll("placed");
    k.destroyAll("hint-glow");
    k.destroyAll("lid");
    k.destroyAll("bg-deco");

    // Draw background decoration
    drawBackground();

    // Draw suitcase
    drawSuitcase();

    // Create slots inside suitcase
    currentLevel.shapes.forEach(function (shape, idx) {
      var pos = currentLevel.slotPositions[idx];
      createSlot(shape, pos, idx);
    });

    // Scatter draggable shapes on left side
    var positions = getPoolPositions(totalShapes);
    var shuffled = shuffle(currentLevel.shapes.slice());
    shuffled.forEach(function (shape, idx) {
      createDraggableShape(shape, positions[idx], idx);
    });
  }

  // ---- Background decoration ----
  function drawBackground() {
    // Soft gradient floor
    k.add([
      k.rect(1920, 200, { radius: 0 }),
      k.pos(0, 760),
      k.color(232, 220, 200),
      k.opacity(0.5),
      k.z(0),
      "bg-deco",
    ]);

    // Label on left: "Formas"
    k.add([
      k.text("Arrastra las formas", { size: 28, font: "sans-serif" }),
      k.pos(460, 50),
      k.anchor("center"),
      k.color(106, 69, 48),
      k.opacity(0.4),
      k.z(0),
      "bg-deco",
    ]);
  }

  // ---- Draw suitcase ----
  function drawSuitcase() {
    // Shadow
    k.add([
      k.rect(SUIT.w + 16, SUIT.h + 16, { radius: 28 }),
      k.pos(SUIT.x + 8, SUIT.y + 10),
      k.anchor("center"),
      k.color(60, 40, 30),
      k.opacity(0.12),
      k.z(1),
      "suitcase",
    ]);

    // Body
    k.add([
      k.rect(SUIT.w, SUIT.h, { radius: 24 }),
      k.pos(SUIT.x, SUIT.y),
      k.anchor("center"),
      k.color(90, 155, 212),
      k.z(2),
      "suitcase",
    ]);

    // Interior
    k.add([
      k.rect(SUIT.innerW, SUIT.innerH, { radius: 14 }),
      k.pos(SUIT.innerX, SUIT.innerY),
      k.anchor("center"),
      k.color(220, 238, 255),
      k.z(3),
      "suitcase",
    ]);

    // Handle
    k.add([
      k.rect(130, 26, { radius: 13 }),
      k.pos(SUIT.x, SUIT.y - SUIT.h / 2 - 16),
      k.anchor("center"),
      k.color(61, 123, 176),
      k.z(4),
      "suitcase",
    ]);

    // Left clasp
    k.add([
      k.rect(36, 18, { radius: 4 }),
      k.pos(SUIT.x - 120, SUIT.y - SUIT.h / 2 + 10),
      k.anchor("center"),
      k.color(255, 215, 107),
      k.z(4),
      "suitcase",
    ]);

    // Right clasp
    k.add([
      k.rect(36, 18, { radius: 4 }),
      k.pos(SUIT.x + 120, SUIT.y - SUIT.h / 2 + 10),
      k.anchor("center"),
      k.color(255, 215, 107),
      k.z(4),
      "suitcase",
    ]);

    // Decorative strap
    k.add([
      k.rect(SUIT.w - 20, 6, { radius: 3 }),
      k.pos(SUIT.x, SUIT.y - SUIT.h / 2 + 35),
      k.anchor("center"),
      k.color(61, 123, 176),
      k.opacity(0.5),
      k.z(4),
      "suitcase",
    ]);
  }

  // ---- Create slot (silhouette inside suitcase) ----
  function createSlot(shapeData, pos, idx) {
    var sx = SUIT.innerX - SUIT.innerW / 2 + (pos.x / 100) * SUIT.innerW;
    var sy = SUIT.innerY - SUIT.innerH / 2 + (pos.y / 100) * SUIT.innerH;
    var size = currentLevel.shapeSize;

    var comps = [
      shapeComp(shapeData.type, size),
      k.pos(sx, sy),
      k.anchor("center"),
      k.color(shapeData.color[0], shapeData.color[1], shapeData.color[2]),
      k.opacity(0.18),
      k.outline(3, { r: shapeData.color[0], g: shapeData.color[1], b: shapeData.color[2] }),
      k.z(5),
      "slot",
      {
        shapeType: shapeData.type,
        shapeColorName: shapeData.colorName,
        matchColor: currentLevel.matchColor,
        filled: false,
        snapDist: currentLevel.snapDistance,
        slotIndex: idx,
      },
    ];

    k.add(comps);
  }

  // ---- Pool positions for draggable shapes ----
  function getPoolPositions(count) {
    var positions = [];
    var cols = count <= 3 ? 1 : 2;
    var rows = Math.ceil(count / cols);
    var cellW = POOL.w / cols;
    var cellH = POOL.h / rows;

    for (var i = 0; i < count; i++) {
      var col = i % cols;
      var row = Math.floor(i / cols);
      var x = POOL.x + cellW * col + cellW / 2;
      var y = POOL.y + cellH * row + cellH / 2;
      // Small random jitter
      x += (Math.random() - 0.5) * cellW * 0.25;
      y += (Math.random() - 0.5) * cellH * 0.2;
      positions.push({ x: x, y: y });
    }
    return positions;
  }

  // ---- Shuffle array (Fisher-Yates) ----
  function shuffle(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  // ---- Create draggable shape ----
  function createDraggableShape(shapeData, pos, idx) {
    var size = currentLevel.shapeSize;

    var obj = k.add([
      shapeComp(shapeData.type, size),
      k.pos(pos.x, pos.y),
      k.anchor("center"),
      k.area({ cursor: "grab" }),
      k.scale(1),
      k.color(shapeData.color[0], shapeData.color[1], shapeData.color[2]),
      k.opacity(1),
      k.outline(2, { r: 0, g: 0, b: 0, opacity: 0.12 }),
      k.z(20 + idx),
      "draggable",
      {
        shapeType: shapeData.type,
        shapeName: shapeData.name,
        shapeColorName: shapeData.colorName,
        origX: pos.x,
        origY: pos.y,
        returning: false,
      },
    ]);

    // Gentle idle bob
    var bobOff = Math.random() * Math.PI * 2;
    var bobCancel = obj.onUpdate(function () {
      if (!obj.returning && dragging !== obj) {
        obj.pos.y = obj.origY + Math.sin(k.time() * 1.2 + bobOff) * 5;
      }
    });
    obj._bobCancel = bobCancel;
  }

  // ---- Drag and drop ----
  k.onMousePress(function () {
    if (!gameActive) return;
    var mp = k.mousePos();
    var shapes = k.get("draggable");

    // Pick topmost shape under cursor
    var best = null;
    var bestZ = -1;
    for (var i = 0; i < shapes.length; i++) {
      if (shapes[i].returning) continue;
      if (shapes[i].hasPoint(mp) && shapes[i].z > bestZ) {
        best = shapes[i];
        bestZ = shapes[i].z;
      }
    }

    if (best) {
      dragging = best;
      dragOffX = mp.x - best.pos.x;
      dragOffY = mp.y - best.pos.y;
      best.z = 150;
      best.scale = k.vec2(1.1, 1.1);
      audioManager.pickup();
      resetHint();
    }
  });

  k.onMouseMove(function () {
    if (!dragging) return;
    var mp = k.mousePos();
    dragging.pos.x = mp.x - dragOffX;
    dragging.pos.y = mp.y - dragOffY;
  });

  k.onMouseRelease(function () {
    if (!dragging) return;
    dragging.scale = k.vec2(1, 1);
    checkDrop(dragging);
    dragging = null;
    lastInteractionTime = k.time();
  });

  // ---- Check drop target ----
  function checkDrop(shape) {
    var slots = k.get("slot");
    var matchedSlot = null;
    var closestDist = Infinity;

    for (var i = 0; i < slots.length; i++) {
      var s = slots[i];
      if (s.filled) continue;
      var dist = shape.pos.dist(s.pos);
      if (dist > s.snapDist) continue;
      if (s.shapeType !== shape.shapeType) continue;
      if (s.matchColor && s.shapeColorName !== shape.shapeColorName) continue;
      if (dist < closestDist) {
        closestDist = dist;
        matchedSlot = s;
      }
    }

    if (matchedSlot) {
      doSnap(shape, matchedSlot);
    } else {
      // Check if near any unfilled slot (wrong match feedback)
      var nearSlot = false;
      for (var j = 0; j < slots.length; j++) {
        if (!slots[j].filled && shape.pos.dist(slots[j].pos) < slots[j].snapDist * 1.3) {
          nearSlot = true;
          break;
        }
      }
      if (nearSlot) {
        audioManager.wrong();
      }
      returnToOrigin(shape);
    }
  }

  // ---- Snap shape into slot ----
  function doSnap(shape, slot) {
    // Stop bob animation
    if (shape._bobCancel) shape._bobCancel.cancel();
    shape.unuse("draggable");
    shape.use(k.z(50));
    slot.filled = true;

    // Animate to slot position
    var sx = shape.pos.x, sy = shape.pos.y;
    var ex = slot.pos.x, ey = slot.pos.y;
    var dur = 0.18;
    var elapsed = 0;

    var moveCancel = shape.onUpdate(function () {
      elapsed += k.dt();
      var t = Math.min(elapsed / dur, 1);
      shape.pos.x = sx + (ex - sx) * t;
      shape.pos.y = sy + (ey - sy) * t;
      if (t >= 1) {
        moveCancel.cancel();
        popAnimation(shape);
      }
    });

    audioManager.snap();
    shapesPlaced++;
    updateProgress();

    // Show shape name toast
    setTimeout(function () {
      showShapeName(shape.shapeName);
      audioManager.shapeName();
    }, 200);

    // Check completion
    if (shapesPlaced >= totalShapes) {
      gameActive = false;
      setTimeout(onAllPacked, 1400);
    }
  }

  // ---- Pop scale animation ----
  function popAnimation(shape) {
    var dur = 0.28;
    var elapsed = 0;
    var cancel = shape.onUpdate(function () {
      elapsed += k.dt();
      var t = Math.min(elapsed / dur, 1);
      var s = 1 + 0.18 * Math.sin(t * Math.PI);
      shape.scale = k.vec2(s, s);
      if (t >= 1) {
        shape.scale = k.vec2(1, 1);
        cancel.cancel();
      }
    });
  }

  // ---- Return shape to original position ----
  function returnToOrigin(shape) {
    shape.returning = true;
    shape.z = 20;
    var sx = shape.pos.x, sy = shape.pos.y;
    var ex = shape.origX, ey = shape.origY;
    var dur = 0.35;
    var elapsed = 0;

    var cancel = shape.onUpdate(function () {
      elapsed += k.dt();
      var t = Math.min(elapsed / dur, 1);
      // easeOutBack
      var c1 = 1.70158, c3 = c1 + 1;
      var e = 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
      shape.pos.x = sx + (ex - sx) * e;
      shape.pos.y = sy + (ey - sy) * e;
      if (t >= 1) {
        shape.pos.x = ex;
        shape.pos.y = ey;
        shape.returning = false;
        cancel.cancel();
      }
    });
  }

  // ---- Progress update ----
  function updateProgress() {
    $("progress-counter").textContent = "\uD83E\uDDE9 " + shapesPlaced + " / " + totalShapes;
  }

  // ---- Shape name toast ----
  function showShapeName(name) {
    $("shape-toast-text").textContent = "\u00a1" + name + "!";
    show("shape-toast");
    setTimeout(function () {
      hide("shape-toast");
    }, settings.shapeNameDuration);
  }

  // ---- Hint system (30s idle) ----
  function resetHint() {
    lastInteractionTime = k.time();
    hintShown = false;
    k.destroyAll("hint-glow");
  }

  k.onUpdate(function () {
    if (!gameActive || hintShown) return;
    if (k.time() - lastInteractionTime > settings.hintDelay) {
      showHint();
      hintShown = true;
    }
  });

  function showHint() {
    var shapes = k.get("draggable");
    if (shapes.length === 0) return;
    var target = shapes[0];

    var glow = k.add([
      k.circle(currentLevel.shapeSize * 0.7),
      k.pos(target.pos.x, target.pos.y),
      k.anchor("center"),
      k.color(255, 215, 107),
      k.opacity(0),
      k.z(target.z - 1),
      "hint-glow",
    ]);

    glow.onUpdate(function () {
      glow.pos.x = target.pos.x;
      glow.pos.y = target.pos.y;
      glow.opacity = 0.2 + Math.sin(k.time() * 3.5) * 0.15;
    });
  }

  // ---- All shapes packed ----
  function onAllPacked() {
    audioManager.closeSuitcase();
    closeSuitcaseAnimation();
  }

  // ---- Suitcase closing animation ----
  function closeSuitcaseAnimation() {
    // Lid slides down over interior
    var lid = k.add([
      k.rect(SUIT.innerW + 10, SUIT.innerH + 10, { radius: 14 }),
      k.pos(SUIT.innerX, SUIT.innerY - SUIT.innerH / 2 - 5),
      k.anchor("top"),
      k.color(90, 155, 212),
      k.scale(1, 0),
      k.z(100),
      "lid",
    ]);

    var elapsed = 0;
    var dur = 0.6;
    var cancel = lid.onUpdate(function () {
      elapsed += k.dt();
      var t = Math.min(elapsed / dur, 1);
      lid.scale = k.vec2(1, t);
      if (t >= 1) {
        cancel.cancel();
        // Brief pause then celebrate
        setTimeout(function () {
          showCelebration();
        }, 400);
      }
    });
  }

  // ---- Celebration screen ----
  function showCelebration() {
    audioManager.celebrate();
    var poseIdx = Math.floor(Math.random() * 6) + 1;
    $("celebration-otto").src = "/assets/game/otto/otto-celebrate-" + poseIdx + ".png";
    show("celebration-screen");
    spawnConfetti($("celebration-screen"));

    setTimeout(function () {
      hide("celebration-screen");
      showVictory();
    }, settings.celebrationDuration);
  }

  // ---- Victory screen ----
  function showVictory() {
    audioManager.victory();
    hide("progress-counter");

    // Show unlocked shapes grid
    var container = $("victory-shapes");
    container.innerHTML = "";
    var shapeEmojis = {
      circle: "\u25cf",
      square: "\u25a0",
      triangle: "\u25b2",
      star: "\u2605",
      heart: "\u2665",
      rectangle: "\u25ac",
    };
    currentLevel.shapes.forEach(function (s, i) {
      var el = document.createElement("div");
      el.className = "victory-shape";
      el.textContent = shapeEmojis[s.type] || "\u25cf";
      el.style.color = "rgb(" + s.color.join(",") + ")";
      el.style.animationDelay = (i * 0.08) + "s";
      container.appendChild(el);
    });

    show("victory-screen");
    spawnConfetti($("victory-screen"));
  }

  // ---- Confetti spawner ----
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
