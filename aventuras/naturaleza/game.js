// game.js — Explora la Naturaleza — tap-to-discover nature exploration game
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
  var scenes = GAME_CONFIG.scenes;
  var settings = GAME_CONFIG.settings;
  var badges = GAME_CONFIG.badges;

  // Count total hotspots across all scenes
  var totalHotspots = 0;
  scenes.forEach(function (s) { totalHotspots += s.hotspots.length; });

  // ---- Load all assets ----
  var totalAssets = scenes.length + 6;
  var loadedAssets = 0;

  function updateLoadBar() {
    loadedAssets++;
    var pct = Math.round((loadedAssets / totalAssets) * 100);
    $("loading-fill").style.width = pct + "%";
  }

  scenes.forEach(function (s) {
    k.loadSprite("scene-" + s.id, s.background + ext).then(updateLoadBar);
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

  // ---- Button handlers ----
  $("start-btn").addEventListener("click", function () {
    audioManager.unlock();
    audioManager.tap();
    hide("start-screen");
    startScene(0);
  });

  $("intro-go-btn").addEventListener("click", function () {
    audioManager.tap();
    hide("intro-overlay");
    beginScene();
  });

  $("replay-btn").addEventListener("click", function () {
    audioManager.tap();
    hide("victory-screen");
    totalDiscoveredGlobal = 0;
    badgeEarned = null;
    startScene(0);
  });

  // ---- Game state ----
  var currentSceneIndex = 0;
  var discoveredInScene = 0;
  var totalInScene = 0;
  var totalDiscoveredGlobal = 0;
  var hotspotObjects = [];
  var sceneActive = false;
  var factDismissTimer = null;
  var badgeEarned = null;

  // ---- Start a scene ----
  function startScene(index) {
    currentSceneIndex = index;
    var sceneData = scenes[index];
    discoveredInScene = 0;
    totalInScene = sceneData.hotspots.length;
    hotspotObjects = [];
    sceneActive = false;

    // Hide overlays
    hide("fact-popup");
    hide("celebration-screen");
    hide("victory-screen");
    hide("intro-overlay");
    hide("scene-counter");
    hide("discovery-count");
    hide("total-count");

    // Clear previous scene
    k.destroyAll("scene-bg");
    k.destroyAll("hotspot");
    k.destroyAll("hotspot-glow");

    // Add background
    k.add([
      k.sprite("scene-" + sceneData.id, { width: 1920, height: 960 }),
      k.pos(0, 0),
      k.z(0),
      "scene-bg",
    ]);

    // First scene on fresh game → show intro overlay
    if (index === 0 && totalDiscoveredGlobal === 0) {
      show("intro-overlay");
      return;
    }

    beginScene();
  }

  function beginScene() {
    sceneActive = true;
    var sceneData = scenes[currentSceneIndex];

    // Update HUD
    $("scene-counter").textContent = (currentSceneIndex + 1) + " / " + scenes.length;
    $("discovery-count").textContent = "0 / " + totalInScene;
    $("total-count").textContent = totalDiscoveredGlobal + " / " + totalHotspots;
    show("scene-counter");
    show("discovery-count");
    show("total-count");

    sceneData.hotspots.forEach(function (hotspotData) {
      createHotspot(hotspotData);
    });
  }

  // ---- Create a hotspot game object ----
  function createHotspot(data) {
    var px = (data.x / 100) * 1920;
    var py = (data.y / 100) * 960;
    var radius = settings.hotspotRadius;

    // Visible glowing circle (gold pulsing)
    var glow = k.add([
      k.circle(radius),
      k.pos(px, py),
      k.anchor("center"),
      k.color(255, 215, 0),
      k.opacity(0),
      k.z(5),
      k.timer(),
      "hotspot-glow",
      { discovered: false },
    ]);
    pulseGlow(glow);

    // Outer ring hint
    var ring = k.add([
      k.circle(radius + 8),
      k.pos(px, py),
      k.anchor("center"),
      k.color(255, 255, 255),
      k.opacity(0),
      k.outline(3, k.Color.fromArray([255, 215, 0])),
      k.z(4),
      "hotspot-glow",
      { discovered: false },
    ]);
    pulseRing(ring);

    // Tap zone (generous — 1.5x radius)
    var hotspotObj = k.add([
      k.rect(radius * 3, radius * 3),
      k.pos(px, py),
      k.anchor("center"),
      k.area(),
      k.opacity(0),
      k.z(10),
      "hotspot",
      {
        discovered: false,
        glowRef: glow,
        ringRef: ring,
        data: data,
      },
    ]);

    hotspotObj.onClick(function () {
      if (hotspotObj.discovered || !sceneActive) return;
      onHotspotDiscovered(hotspotObj, glow, ring, data);
    });

    hotspotObjects.push(hotspotObj);
  }

  // ---- Glow pulse — warm visible pulse ----
  function pulseGlow(obj) {
    obj.onUpdate(function () {
      if (obj.discovered) {
        obj.opacity = 0.18;
        return;
      }
      obj.opacity = 0.25 + Math.sin(k.time() * 2.2) * 0.15;
    });
  }

  function pulseRing(obj) {
    obj.onUpdate(function () {
      if (obj.discovered) {
        obj.opacity = 0.12;
        return;
      }
      obj.opacity = 0.15 + Math.sin(k.time() * 2.2 + 0.5) * 0.1;
    });
  }

  // ---- Hotspot discovered handler ----
  function onHotspotDiscovered(obj, glow, ring, data) {
    obj.discovered = true;
    glow.discovered = true;
    ring.discovered = true;
    sceneActive = false;
    discoveredInScene++;
    totalDiscoveredGlobal++;

    audioManager.discover();

    // Change glow to green (discovered state)
    glow.color = k.Color.fromArray([80, 200, 100]);
    ring.outline.color = k.Color.fromArray([80, 200, 100]);

    // Flash effect
    glow.tween(glow.opacity, 0.7, 0.2, function (v) { glow.opacity = v; }, k.easings.easeOutQuad);
    glow.tween(k.vec2(1, 1), k.vec2(1.6, 1.6), 0.4, function (v) { glow.scale = v; }, k.easings.easeOutBack);

    // Update HUD
    $("discovery-count").textContent = discoveredInScene + " / " + totalInScene;
    $("total-count").textContent = totalDiscoveredGlobal + " / " + totalHotspots;

    // Check badge
    checkBadge();

    // Show fact card
    showFactCard(data);
  }

  // ---- Show fact card popup ----
  function showFactCard(data) {
    $("fact-emoji").textContent = data.emoji;
    $("fact-name").textContent = data.name;
    $("fact-text").textContent = data.fact;

    var cat = GAME_CONFIG.categoryLabels[data.category];
    if (cat) {
      $("fact-category").textContent = cat.emoji + " " + cat.label;
      $("fact-category").style.display = "";
    } else {
      $("fact-category").style.display = "none";
    }

    // Random Otto pose
    var poseIdx = Math.floor(Math.random() * 6) + 1;
    $("fact-otto").src = "/assets/game/otto/otto-celebrate-" + poseIdx + ".png";

    show("fact-popup");

    // Auto-dismiss after duration
    if (factDismissTimer) clearTimeout(factDismissTimer);
    factDismissTimer = setTimeout(function () {
      dismissFactCard();
    }, settings.popupDuration);
  }

  function dismissFactCard() {
    if (factDismissTimer) { clearTimeout(factDismissTimer); factDismissTimer = null; }
    hide("fact-popup");

    if (discoveredInScene >= totalInScene) {
      onSceneComplete();
    } else {
      sceneActive = true;
    }
  }

  // Tap popup to dismiss early
  $("fact-popup").addEventListener("click", function () {
    dismissFactCard();
  });

  // ---- Badge system ----
  function checkBadge() {
    var newBadge = null;
    for (var i = 0; i < badges.length; i++) {
      var b = badges[i];
      var threshold = b.threshold === -1 ? totalHotspots : b.threshold;
      if (totalDiscoveredGlobal >= threshold) {
        if (!newBadge || b.level > newBadge.level) {
          newBadge = b;
        }
      }
    }
    if (newBadge && (!badgeEarned || newBadge.level > badgeEarned.level)) {
      badgeEarned = newBadge;
      showBadgeToast(newBadge);
      audioManager.badge();
    }
  }

  function showBadgeToast(badge) {
    $("badge-emoji").textContent = badge.emoji;
    $("badge-text").textContent = "\u00a1" + badge.name + "!";
    show("badge-toast");
    setTimeout(function () {
      hide("badge-toast");
    }, 3000);
  }

  // ---- Scene complete ----
  function onSceneComplete() {
    hide("scene-counter");
    hide("discovery-count");
    hide("total-count");
    audioManager.celebrate();

    if (currentSceneIndex >= scenes.length - 1) {
      setTimeout(function () {
        showVictory();
      }, 500);
    } else {
      showCelebration();
    }
  }

  // ---- Show celebration ----
  function showCelebration() {
    var poseIdx = Math.floor(Math.random() * 6) + 1;
    $("celebration-otto").src = "/assets/game/otto/otto-celebrate-" + poseIdx + ".png";

    var nextScene = scenes[currentSceneIndex + 1];
    $("celebration-title").textContent = "\u00a1Muy bien!";
    $("celebration-subtitle").textContent = "Siguiente: " + nextScene.name + "...";

    show("celebration-screen");
    spawnConfetti($("celebration-screen"));

    setTimeout(function () {
      hide("celebration-screen");
      startScene(currentSceneIndex + 1);
    }, settings.celebrationDuration);
  }

  // ---- Show victory ----
  function showVictory() {
    audioManager.victory();

    // Show stats
    $("victory-discoveries").textContent = totalDiscoveredGlobal + " / " + totalHotspots;

    // Show badge earned
    if (badgeEarned) {
      $("victory-badge-emoji").textContent = badgeEarned.emoji;
      $("victory-badge-name").textContent = badgeEarned.name;
      show("victory-badge");
    }

    // Build category breakdown
    var catCounts = {};
    scenes.forEach(function (s) {
      s.hotspots.forEach(function (h) {
        if (!catCounts[h.category]) catCounts[h.category] = 0;
        catCounts[h.category]++;
      });
    });
    var catGrid = $("victory-categories");
    catGrid.innerHTML = "";
    var labels = GAME_CONFIG.categoryLabels;
    for (var cat in catCounts) {
      if (catCounts.hasOwnProperty(cat) && labels[cat]) {
        var el = document.createElement("div");
        el.className = "victory-cat";
        el.innerHTML = '<span class="victory-cat-emoji">' + labels[cat].emoji + '</span>' +
          '<span class="victory-cat-label">' + labels[cat].label + '</span>' +
          '<span class="victory-cat-count">' + catCounts[cat] + '</span>';
        catGrid.appendChild(el);
      }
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
