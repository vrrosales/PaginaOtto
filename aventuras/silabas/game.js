// game.js — Silabas Viajeras: drag-and-drop syllable word builder
// Depends on: config.js (GAME_CONFIG), audio.js (audioManager)

(function () {
  "use strict";

  // ---- WebP support check ----
  var _supportsWebP = null;
  function imgExt() {
    if (_supportsWebP !== null) return _supportsWebP ? ".webp" : ".jpg";
    var c = document.createElement("canvas");
    _supportsWebP = c.toDataURL("image/webp").indexOf("data:image/webp") === 0;
    return _supportsWebP ? ".webp" : ".jpg";
  }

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

  var ext = imgExt();
  var levels = GAME_CONFIG.levels;
  var settings = GAME_CONFIG.settings;

  // ---- Dimensions ----
  var PILL_W = 170;
  var PILL_H = 100;
  var SLOT_W = 180;
  var SLOT_H = 110;

  var PILL_COLORS = [
    [226, 106, 115],  // berry
    [90, 155, 212],   // blue
    [107, 170, 130],  // green
    [210, 140, 60],   // orange
    [165, 130, 200],  // purple
    [70, 150, 170],   // teal
  ];

  // ---- Load all assets ----
  var totalAssets = 10 + 6; // 10 scenes + 6 otto poses
  var loadedAssets = 0;

  function updateLoadBar() {
    loadedAssets++;
    $("loading-fill").style.width = Math.round((loadedAssets / totalAssets) * 100) + "%";
  }

  for (var i = 1; i <= 10; i++) {
    var num = i < 10 ? "0" + i : "" + i;
    k.loadSprite("scene-" + i, "/assets/game/scenes/scene-" + num + ext).then(updateLoadBar);
  }
  for (var i = 1; i <= 6; i++) {
    k.loadSprite("otto-" + i, "/assets/game/otto/otto-celebrate-" + i + ".png").then(updateLoadBar);
  }

  // Wait for all assets + web fonts
  k.onLoad(function () {
    var ready = function () {
      $("loading-fill").style.width = "100%";
      setTimeout(function () {
        hide("loading-screen");
        show("start-screen");
      }, 400);
    };
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(ready);
    } else {
      ready();
    }
  });

  // ---- Game state ----
  var currentLevel = 0;
  var currentWordIndex = 0;
  var words = [];
  var filledSlots = 0;
  var totalSlots = 0;
  var gameActive = false;
  var dragging = null;
  var dragOffset = k.vec2(0, 0);

  // ---- Level selection ----
  var levelBtns = document.querySelectorAll(".level-btn");
  for (var i = 0; i < levelBtns.length; i++) {
    (function (btn) {
      btn.addEventListener("click", function () {
        audioManager.unlock();
        audioManager.tap();
        currentLevel = parseInt(btn.dataset.level, 10);
        words = levels[currentLevel].words;
        currentWordIndex = 0;
        hide("start-screen");
        startWord(0);
      });
    })(levelBtns[i]);
  }

  // ---- Replay button ----
  $("replay-btn").addEventListener("click", function () {
    audioManager.tap();
    hide("victory-screen");
    show("start-screen");
  });

  // ---- Shuffle (Fisher-Yates) ----
  function shuffle(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  // ---- Hit test (AABB) ----
  function hitTest(objPos, point, halfW, halfH) {
    return point.x >= objPos.x - halfW && point.x <= objPos.x + halfW &&
           point.y >= objPos.y - halfH && point.y <= objPos.y + halfH;
  }

  // ---- Overlap test (two AABBs) ----
  function rectsOverlap(aPos, aHW, aHH, bPos, bHW, bHH) {
    return Math.abs(aPos.x - bPos.x) < (aHW + bHW) &&
           Math.abs(aPos.y - bPos.y) < (aHH + bHH);
  }

  // ---- Start a word round ----
  function startWord(index) {
    currentWordIndex = index;
    filledSlots = 0;
    gameActive = false;
    dragging = null;

    // Clear canvas
    k.destroyAll("bg");
    k.destroyAll("slot");
    k.destroyAll("slot-border");
    k.destroyAll("pill");

    var wordData = words[index];
    var numSyl = wordData.syllables.length;
    totalSlots = numSyl;

    // Update navbar
    $("word-counter").textContent = (index + 1) + " / " + words.length;
    show("word-counter");

    // Update HTML hint
    $("hint-emoji").textContent = wordData.emoji;
    $("hint-text").textContent = wordData.hint || "";
    show("word-hint");

    // Decorative scene background (low opacity)
    var sceneId = (index % 10) + 1;
    k.add([
      k.sprite("scene-" + sceneId, { width: 1920, height: 960 }),
      k.pos(0, 0), k.z(0), k.opacity(0.2), "bg",
    ]);
    // Cream overlay for readability
    k.add([
      k.rect(1920, 960),
      k.pos(0, 0), k.color(255, 246, 228), k.opacity(0.65), k.z(1), "bg",
    ]);

    // ---- Create slots ----
    var slotGap = 24;
    var totalSlotW = numSyl * SLOT_W + (numSyl - 1) * slotGap;
    var slotStartX = (1920 - totalSlotW) / 2 + SLOT_W / 2;
    var slotY = 440;

    for (var i = 0; i < numSyl; i++) {
      var sx = slotStartX + i * (SLOT_W + slotGap);

      // Border rect (behind slot)
      k.add([
        k.rect(SLOT_W + 6, SLOT_H + 6, { radius: 22 }),
        k.pos(sx, slotY), k.anchor("center"),
        k.color(181, 165, 144), k.opacity(0.85), k.z(4),
        "slot-border",
      ]);

      // Slot fill
      k.add([
        k.rect(SLOT_W, SLOT_H, { radius: 20 }),
        k.pos(sx, slotY), k.anchor("center"),
        k.color(240, 232, 218), k.opacity(0.9), k.z(5),
        "slot",
        { slotIndex: i, filled: false, expected: wordData.syllables[i] },
      ]);
    }

    // ---- Create syllable pills ----
    var pool = wordData.syllables.concat(wordData.distractors);
    pool = shuffle(pool.slice()); // shuffle a copy

    var pillGap = 28;
    var totalPillW = pool.length * PILL_W + (pool.length - 1) * pillGap;

    if (totalPillW > 1700) {
      // Two rows if too wide
      var half = Math.ceil(pool.length / 2);
      createPillRow(pool.slice(0, half), 680, 0);
      createPillRow(pool.slice(half), 800, half);
    } else {
      createPillRow(pool, 720, 0);
    }

    // Small delay before enabling interaction (let player orient)
    setTimeout(function () { gameActive = true; }, 300);
  }

  function createPillRow(pills, y, colorOffset) {
    var pillGap = 28;
    var totalW = pills.length * PILL_W + (pills.length - 1) * pillGap;
    var startX = (1920 - totalW) / 2 + PILL_W / 2;

    for (var j = 0; j < pills.length; j++) {
      var px = startX + j * (PILL_W + pillGap);
      var color = PILL_COLORS[(j + colorOffset) % PILL_COLORS.length];

      var pill = k.add([
        k.rect(PILL_W, PILL_H, { radius: 20 }),
        k.pos(px, y),
        k.anchor("center"),
        k.color(color[0], color[1], color[2]),
        k.timer(),
        k.z(20),
        k.opacity(1),
        "pill",
        {
          syllableText: pills[j],
          locked: false,
          originPos: k.vec2(px, y),
        },
      ]);

      // Text label as child (follows parent automatically)
      pill.add([
        k.text(pills[j], { size: 42, font: "Fredoka, sans-serif" }),
        k.anchor("center"),
        k.color(255, 255, 255),
      ]);
    }
  }

  // ---- Drag system ----
  k.onMousePress(function () {
    if (!gameActive || dragging) return;
    var pos = k.mousePos();
    var pills = k.get("pill");
    // Check in reverse draw order (topmost first)
    for (var i = pills.length - 1; i >= 0; i--) {
      var p = pills[i];
      if (p.locked) continue;
      if (hitTest(p.pos, pos, PILL_W / 2, PILL_H / 2)) {
        dragging = p;
        dragOffset = k.vec2(pos.x - p.pos.x, pos.y - p.pos.y);
        p.z = 100;
        audioManager.tap();
        break;
      }
    }
  });

  k.onMouseMove(function () {
    if (!dragging) return;
    var pos = k.mousePos();
    dragging.pos.x = pos.x - dragOffset.x;
    dragging.pos.y = pos.y - dragOffset.y;
  });

  k.onMouseRelease(function () {
    if (!dragging) return;
    var pill = dragging;
    dragging = null;

    var slots = k.get("slot");
    var snapped = false;

    for (var i = 0; i < slots.length; i++) {
      var s = slots[i];
      if (s.filled) continue;
      if (rectsOverlap(pill.pos, PILL_W / 2, PILL_H / 2, s.pos, SLOT_W / 2, SLOT_H / 2)) {
        if (pill.syllableText === s.expected) {
          snapToSlot(pill, s);
          snapped = true;
        } else {
          audioManager.buzz();
          returnToOrigin(pill);
          snapped = true;
        }
        break;
      }
    }

    if (!snapped) {
      returnToOrigin(pill);
    }
  });

  // ---- Snap pill into slot ----
  function snapToSlot(pill, slot) {
    pill.locked = true;
    slot.filled = true;
    filledSlots++;

    var fromPos = k.vec2(pill.pos.x, pill.pos.y);
    var toPos = k.vec2(slot.pos.x, slot.pos.y);

    pill.tween(fromPos, toPos, 0.2, function (v) {
      pill.pos.x = v.x;
      pill.pos.y = v.y;
    }, k.easings.easeOutBack);

    pill.color = k.rgb(107, 191, 138); // green
    pill.z = 15;

    audioManager.snap();

    if (filledSlots >= totalSlots) {
      gameActive = false;
      setTimeout(function () { onWordComplete(); }, 500);
    }
  }

  // ---- Return pill to original position ----
  function returnToOrigin(pill) {
    var fromPos = k.vec2(pill.pos.x, pill.pos.y);
    var toPos = k.vec2(pill.originPos.x, pill.originPos.y);

    pill.tween(fromPos, toPos, 0.3, function (v) {
      pill.pos.x = v.x;
      pill.pos.y = v.y;
    }, k.easings.easeOutBack);

    pill.z = 20;
  }

  // ---- Word completed ----
  function onWordComplete() {
    var wordData = words[currentWordIndex];

    hide("word-hint");
    audioManager.found();

    // Show word popup
    $("popup-emoji").textContent = wordData.emoji;
    $("popup-word").textContent = "\u00a1" + wordData.word + "!";
    var poseIdx = Math.floor(Math.random() * 6) + 1;
    $("popup-otto").src = "/assets/game/otto/otto-celebrate-" + poseIdx + ".png";
    show("word-popup");

    setTimeout(function () {
      hide("word-popup");

      if (currentWordIndex >= words.length - 1) {
        // All words done
        showCelebration(function () { showVictory(); });
      } else {
        showCelebration(function () { startWord(currentWordIndex + 1); });
      }
    }, settings.popupDuration);
  }

  // ---- Celebration between words ----
  function showCelebration(callback) {
    var poseIdx = Math.floor(Math.random() * 6) + 1;
    $("celebration-otto").src = "/assets/game/otto/otto-celebrate-" + poseIdx + ".png";
    $("celebration-title").textContent = "\u00a1Muy bien!";

    if (currentWordIndex < words.length - 1) {
      $("celebration-subtitle").textContent = "Siguiente palabra...";
    } else {
      $("celebration-subtitle").textContent = "\u00a1Terminaste todas las palabras!";
    }

    show("celebration-screen");
    audioManager.celebrate();
    spawnConfetti($("celebration-screen"));

    setTimeout(function () {
      hide("celebration-screen");
      if (callback) callback();
    }, settings.celebrationDuration);
  }

  // ---- Victory screen ----
  function showVictory() {
    hide("word-counter");
    hide("word-hint");
    audioManager.victory();

    var container = $("victory-words");
    container.innerHTML = "";
    words.forEach(function (w, i) {
      var el = document.createElement("div");
      el.className = "victory-word";
      el.textContent = w.emoji + " " + w.word;
      el.style.animationDelay = (i * 0.08) + "s";
      container.appendChild(el);
    });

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
