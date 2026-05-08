// game.js — Core game logic for "Traza el Camino"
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

  // ---- Math helpers ----
  function dist(a, b) {
    var dx = a.x - b.x, dy = a.y - b.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  function distToSegment(p, v, w) {
    var l2 = (w.x - v.x) * (w.x - v.x) + (w.y - v.y) * (w.y - v.y);
    if (l2 === 0) return dist(p, v);
    var t = ((p.x - v.x) * (w.x - v.x) + (p.y - v.y) * (w.y - v.y)) / l2;
    t = Math.max(0, Math.min(1, t));
    return dist(p, { x: v.x + t * (w.x - v.x), y: v.y + t * (w.y - v.y) });
  }

  function distToPolyline(p, pts) {
    var min = Infinity;
    for (var i = 1; i < pts.length; i++) {
      var d = distToSegment(p, pts[i - 1], pts[i]);
      if (d < min) min = d;
    }
    return min;
  }

  function pct(coord) {
    return { x: (coord.x / 100) * 1920, y: (coord.y / 100) * 960 };
  }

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

  // ---- Load all assets ----
  var totalAssets = levels.length + 6;
  var loadedAssets = 0;

  function updateLoadBar() {
    loadedAssets++;
    var pctLoaded = Math.round((loadedAssets / totalAssets) * 100);
    $("loading-fill").style.width = pctLoaded + "%";
  }

  levels.forEach(function (lvl) {
    k.loadSprite("scene-" + lvl.id, lvl.background + ext).then(updateLoadBar);
  });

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

  // ---- Start button ----
  $("start-btn").addEventListener("click", function () {
    audioManager.unlock();
    audioManager.tap();
    hide("start-screen");
    startLevel(0);
  });

  // ---- Replay button ----
  $("replay-btn").addEventListener("click", function () {
    audioManager.tap();
    hide("victory-screen");
    startLevel(0);
  });

  // ---- Retry button ----
  $("retry-btn").addEventListener("click", function () {
    audioManager.tap();
    clearDrawing();
  });

  // ---- Game state ----
  var currentLevelIndex = 0;
  var gameState = "idle"; // idle | drawing | walking | complete
  var drawnPoints = [];
  var waypoints = []; // converted to canvas px
  var corridorWidth = 160;
  var guideOpacity = 0.8;
  var startPx = { x: 0, y: 0 };
  var endPx = { x: 0, y: 0 };
  var sparkles = [];
  var sparkleCounter = 0;
  var walkProgress = 0;
  var walkOtto = null;
  var ottoSprite = null;
  var hintTimer = null;
  var strayThrottle = 0;

  // ---- Colors ----
  var LINE_COLOR = { r: 226, g: 106, b: 115 };      // berry
  var LINE_COLOR_STRAY = { r: 200, g: 80, b: 90 };   // darker berry
  var GUIDE_COLOR = { r: 90, g: 155, b: 212 };        // vest
  var SPARKLE_COLORS = [
    { r: 226, g: 106, b: 115 },
    { r: 255, g: 215, b: 107 },
    { r: 107, g: 191, b: 138 },
    { r: 90, g: 155, b: 212 },
    { r: 255, g: 179, b: 71 },
    { r: 199, g: 158, b: 224 },
  ];

  // ---- Start a level ----
  function startLevel(index) {
    currentLevelIndex = index;
    var lvl = levels[index];
    gameState = "idle";
    drawnPoints = [];
    sparkles = [];
    sparkleCounter = 0;
    walkProgress = 0;
    strayThrottle = 0;

    // Convert waypoints to canvas px
    waypoints = lvl.waypoints.map(pct);
    corridorWidth = lvl.corridorWidth;
    guideOpacity = lvl.guideOpacity;
    startPx = pct(lvl.start);
    endPx = pct(lvl.end);

    // Update navbar HUD
    $("level-counter").textContent = "📍 " + (index + 1) + " / " + levels.length;
    show("level-counter");

    // Update prompt
    $("prompt-text").textContent = lvl.prompt;
    $("prompt-emoji").textContent = lvl.emoji;
    show("prompt-bar");
    show("retry-btn");

    // Hide overlays
    hide("arrival-popup");
    hide("celebration-screen");
    hide("victory-screen");
    hide("hint-msg");

    // Clear previous scene objects
    k.destroyAll("scene-bg");
    k.destroyAll("otto-start");
    k.destroyAll("end-marker");
    k.destroyAll("obstacle-marker");
    k.destroyAll("walk-otto");

    if (ottoSprite) { ottoSprite.destroy(); ottoSprite = null; }
    if (walkOtto) { walkOtto.destroy(); walkOtto = null; }

    // Add background
    k.add([
      k.sprite("scene-" + lvl.id, { width: 1920, height: 960 }),
      k.pos(0, 0),
      k.z(0),
      "scene-bg",
    ]);

    // Add obstacle markers (levels 7+)
    lvl.obstacles.forEach(function (obs) {
      var op = pct(obs);
      k.add([
        k.text(obs.emoji, { size: obs.r * 1.2 }),
        k.pos(op.x, op.y),
        k.anchor("center"),
        k.opacity(0.6),
        k.z(3),
        "obstacle-marker",
      ]);
    });

    // Add Otto at start
    var poseIdx = 1; // "¡Allá voy!" pose
    ottoSprite = k.add([
      k.sprite("otto-" + poseIdx, { width: settings.ottoSize, height: settings.ottoSize }),
      k.pos(startPx.x, startPx.y),
      k.anchor("center"),
      k.z(20),
      "otto-start",
    ]);

    // Bob Otto gently
    var ottoOrigY = startPx.y;
    ottoSprite.onUpdate(function () {
      if (gameState === "idle") {
        ottoSprite.pos.y = ottoOrigY + Math.sin(k.time() * 2) * 6;
      }
    });

    // Add end marker (emoji + pulsing glow)
    k.add([
      k.circle(settings.endMarkerSize * 0.9),
      k.pos(endPx.x, endPx.y),
      k.anchor("center"),
      k.color(255, 215, 107),
      k.opacity(0.4),
      k.z(4),
      "end-marker",
      { _pulse: true },
    ]);

    k.add([
      k.text(lvl.emoji, { size: settings.endMarkerSize }),
      k.pos(endPx.x, endPx.y),
      k.anchor("center"),
      k.z(5),
      "end-marker",
    ]);

    // Show hint after 3s idle
    clearTimeout(hintTimer);
    hintTimer = setTimeout(function () {
      if (gameState === "idle") show("hint-msg");
    }, 3000);
  }

  // ---- Clear drawn path ----
  function clearDrawing() {
    drawnPoints = [];
    sparkles = [];
    sparkleCounter = 0;
    gameState = "idle";

    // Reset Otto position
    if (ottoSprite) {
      ottoSprite.pos.x = startPx.x;
      ottoSprite.pos.y = startPx.y;
      ottoSprite.hidden = false;
    }
    if (walkOtto) { walkOtto.destroy(); walkOtto = null; }

    clearTimeout(hintTimer);
    hintTimer = setTimeout(function () {
      if (gameState === "idle") show("hint-msg");
    }, 3000);
  }

  // ---- Drawing mechanics via onUpdate ----
  var wasMouseDown = false;

  k.onUpdate(function () {
    var mouseDown = k.isMouseDown();
    var mp = k.mousePos();

    // Pulse end marker glow
    var markers = k.get("end-marker");
    markers.forEach(function (m) {
      if (m._pulse) {
        m.opacity = 0.3 + Math.sin(k.time() * 3) * 0.2;
        m.scale = k.vec2(1 + Math.sin(k.time() * 2) * 0.1);
      }
    });

    // Decay sparkles
    var now = Date.now();
    sparkles = sparkles.filter(function (s) { return now - s.born < settings.sparkleLife; });

    if (gameState === "idle" && mouseDown && !wasMouseDown) {
      // Resume from last point if path exists, or start fresh from Otto
      if (drawnPoints.length > 0) {
        var lastPt = drawnPoints[drawnPoints.length - 1];
        if (dist(mp, lastPt) < settings.startRadius) {
          gameState = "drawing";
          audioManager.pickup();
          hide("hint-msg");
          clearTimeout(hintTimer);
        }
      }
      if (gameState === "idle" && dist(mp, startPx) < settings.startRadius) {
        gameState = "drawing";
        drawnPoints = [{ x: mp.x, y: mp.y }];
        audioManager.pickup();
        hide("hint-msg");
        clearTimeout(hintTimer);
      }
    }

    if (gameState === "drawing") {
      if (mouseDown) {
        var last = drawnPoints[drawnPoints.length - 1];
        var d = dist(mp, last);
        if (d > 5) {
          drawnPoints.push({ x: mp.x, y: mp.y });

          // Sparkle
          sparkleCounter++;
          if (sparkleCounter % Math.max(1, Math.floor(settings.sparkleInterval / 3)) === 0) {
            addSparkle(mp.x, mp.y);
          }
          if (sparkleCounter % 12 === 0) {
            audioManager.draw();
          }

          // Corridor check (visual feedback only, don't block)
          var dCorridor = distToPolyline(mp, waypoints);
          if (dCorridor > corridorWidth) {
            strayThrottle++;
            if (strayThrottle % 30 === 1) {
              audioManager.stray();
            }
          } else {
            strayThrottle = 0;
          }
        }

        // Check if reached end zone
        if (dist(mp, endPx) < settings.endRadius) {
          gameState = "complete";
          hide("prompt-bar");
          hide("retry-btn");
          audioManager.arrive();
          startWalking();
        }
      } else {
        // Mouse released before reaching end
        if (drawnPoints.length > 3) {
          var lastPt = drawnPoints[drawnPoints.length - 1];
          if (dist(lastPt, endPx) >= settings.endRadius) {
            // Show "keep going" hint
            $("hint-msg").textContent = "¡Sigue dibujando hasta " + levels[currentLevelIndex].emoji + "!";
            show("hint-msg");
            setTimeout(function () { hide("hint-msg"); }, 2000);
            // Don't reset — let them continue drawing
            gameState = "idle";
          }
        } else {
          gameState = "idle";
        }
      }
    }

    // Walking animation
    if (gameState === "walking" && walkOtto && drawnPoints.length > 0) {
      var totalFrames = settings.walkDuration * 60;
      var step = drawnPoints.length / totalFrames;
      walkProgress += step;
      var idx = Math.min(Math.floor(walkProgress), drawnPoints.length - 1);

      walkOtto.pos.x = drawnPoints[idx].x;
      walkOtto.pos.y = drawnPoints[idx].y;

      // Bob while walking
      walkOtto.pos.y += Math.sin(k.time() * 8) * 4;

      // Footstep sounds
      if (Math.floor(walkProgress) % 15 === 0 && Math.floor(walkProgress) !== Math.floor(walkProgress - step)) {
        audioManager.step();
      }

      // Add sparkles along walk
      if (Math.floor(walkProgress) % 6 === 0) {
        addSparkle(drawnPoints[idx].x, drawnPoints[idx].y);
      }

      if (idx >= drawnPoints.length - 1) {
        gameState = "arrived";
        onLevelComplete();
      }
    }

    wasMouseDown = mouseDown;
  });

  // ---- Add sparkle particle ----
  function addSparkle(x, y) {
    var col = SPARKLE_COLORS[Math.floor(Math.random() * SPARKLE_COLORS.length)];
    sparkles.push({
      x: x + (Math.random() - 0.5) * 20,
      y: y + (Math.random() - 0.5) * 20,
      size: settings.sparkleSize * (0.5 + Math.random() * 0.8),
      color: col,
      born: Date.now(),
    });
  }

  // ---- Start Otto walking along drawn path ----
  function startWalking() {
    gameState = "walking";
    walkProgress = 0;

    // Hide start Otto
    if (ottoSprite) ottoSprite.hidden = true;

    // Create walking Otto
    var poseIdx = 1;
    walkOtto = k.add([
      k.sprite("otto-" + poseIdx, { width: settings.ottoSize, height: settings.ottoSize }),
      k.pos(drawnPoints[0].x, drawnPoints[0].y),
      k.anchor("center"),
      k.z(25),
      "walk-otto",
    ]);
  }

  // ---- Drawing render ----
  k.onDraw(function () {
    // Draw guide line (dashed)
    if (waypoints.length > 1 && guideOpacity > 0 && (gameState === "idle" || gameState === "drawing")) {
      for (var i = 1; i < waypoints.length; i++) {
        drawDashedLine(
          waypoints[i - 1], waypoints[i],
          settings.guideDashLen, settings.guideGapLen,
          settings.guideLineWidth,
          k.rgb(GUIDE_COLOR.r, GUIDE_COLOR.g, GUIDE_COLOR.b),
          guideOpacity
        );
      }
    }

    // Draw the user's line
    if (drawnPoints.length > 1) {
      for (var j = 1; j < drawnPoints.length; j++) {
        var p1 = drawnPoints[j - 1];
        var p2 = drawnPoints[j];
        var inCorridor = distToPolyline(p2, waypoints) <= corridorWidth;
        var col = inCorridor ? LINE_COLOR : LINE_COLOR_STRAY;

        k.drawLine({
          p1: k.vec2(p1.x, p1.y),
          p2: k.vec2(p2.x, p2.y),
          width: settings.drawLineWidth,
          color: k.rgb(col.r, col.g, col.b),
          opacity: 0.85,
        });
      }

      // Draw rounded caps at line joints for smooth look
      for (var m = 0; m < drawnPoints.length; m += 3) {
        var pt = drawnPoints[m];
        var inC = distToPolyline(pt, waypoints) <= corridorWidth;
        var c = inC ? LINE_COLOR : LINE_COLOR_STRAY;
        k.drawCircle({
          pos: k.vec2(pt.x, pt.y),
          radius: settings.drawLineWidth / 2,
          color: k.rgb(c.r, c.g, c.b),
          opacity: 0.85,
        });
      }
    }

    // Draw sparkles
    var now = Date.now();
    for (var s = 0; s < sparkles.length; s++) {
      var sp = sparkles[s];
      var age = (now - sp.born) / settings.sparkleLife;
      var alpha = 1 - age;
      var sz = sp.size * (1 - age * 0.5);
      k.drawCircle({
        pos: k.vec2(sp.x, sp.y),
        radius: sz,
        color: k.rgb(sp.color.r, sp.color.g, sp.color.b),
        opacity: alpha * 0.7,
      });
    }

    // Draw start zone indicator (pulsing circle) when idle
    if (gameState === "idle" && drawnPoints.length === 0) {
      var pulseAlpha = 0.15 + Math.sin(k.time() * 3) * 0.1;
      k.drawCircle({
        pos: k.vec2(startPx.x, startPx.y),
        radius: settings.startRadius,
        color: k.rgb(107, 191, 138),
        opacity: pulseAlpha,
      });
    }
  });

  // ---- Draw dashed line ----
  function drawDashedLine(p1, p2, dashLen, gapLen, width, color, opacity) {
    var dx = p2.x - p1.x, dy = p2.y - p1.y;
    var len = Math.sqrt(dx * dx + dy * dy);
    if (len < 1) return;
    var nx = dx / len, ny = dy / len;
    var pos = 0;
    while (pos < len) {
      var end = Math.min(pos + dashLen, len);
      k.drawLine({
        p1: k.vec2(p1.x + nx * pos, p1.y + ny * pos),
        p2: k.vec2(p1.x + nx * end, p1.y + ny * end),
        width: width,
        color: color,
        opacity: opacity,
      });
      pos = end + gapLen;
    }
  }

  // ---- Level complete ----
  function onLevelComplete() {
    var lvl = levels[currentLevelIndex];

    // Show arrival popup
    var poseIdx = Math.floor(Math.random() * 6) + 1;
    $("arrival-otto").src = "/assets/game/otto/otto-celebrate-" + poseIdx + ".png";
    $("arrival-emoji").textContent = lvl.emoji;
    $("arrival-text").textContent = lvl.arrival;
    show("arrival-popup");

    setTimeout(function () {
      hide("arrival-popup");
      if (currentLevelIndex >= levels.length - 1) {
        setTimeout(showVictory, 500);
      } else {
        showCelebration();
      }
    }, settings.popupDuration);
  }

  // ---- Celebration between levels ----
  function showCelebration() {
    audioManager.celebrate();
    var poseIdx = Math.floor(Math.random() * 6) + 1;
    $("celebration-otto").src = "/assets/game/otto/otto-celebrate-" + poseIdx + ".png";

    var nextLevel = levels[currentLevelIndex + 1];
    $("celebration-title").textContent = "¡Muy bien!";
    $("celebration-subtitle").textContent = "Siguiente: " + nextLevel.name + "...";

    show("celebration-screen");
    spawnConfetti($("celebration-screen"));

    setTimeout(function () {
      hide("celebration-screen");
      startLevel(currentLevelIndex + 1);
    }, settings.celebrationDuration);
  }

  // ---- Victory screen ----
  function showVictory() {
    audioManager.victory();
    hide("level-counter");
    hide("prompt-bar");
    hide("retry-btn");

    // Populate level grid
    var container = $("victory-levels");
    container.innerHTML = "";
    var emojis = ["✈️", "🏛️", "🌴", "🏜️", "🏠", "⛰️", "🦫", "💧", "🛶", "🏡"];
    for (var i = 0; i < levels.length; i++) {
      var el = document.createElement("div");
      el.className = "victory-level";
      el.textContent = emojis[i] || "✓";
      el.style.animationDelay = (i * 0.08) + "s";
      container.appendChild(el);
    }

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
