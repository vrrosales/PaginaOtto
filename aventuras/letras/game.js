// game.js — Core game logic using Kaplay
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

  // ---- Load all assets ----
  var totalAssets = scenes.length + 6; // scenes + 6 otto poses
  var loadedAssets = 0;

  function updateLoadBar() {
    loadedAssets++;
    var pct = Math.round((loadedAssets / totalAssets) * 100);
    $("loading-fill").style.width = pct + "%";
  }

  // Load scene backgrounds
  scenes.forEach(function (s) {
    k.loadSprite("scene-" + s.id, s.background + ext).then(updateLoadBar);
  });

  // Load Otto poses (PNG for transparency)
  for (var i = 1; i <= 6; i++) {
    k.loadSprite("otto-" + i, "/assets/game/otto/otto-celebrate-" + i + ".png").then(updateLoadBar);
  }

  // Wait for all assets then show start screen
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
    startScene(0);
  });

  // ---- Intro "Empecemos" button ----
  $("intro-go-btn").addEventListener("click", function () {
    audioManager.tap();
    hide("intro-overlay");
    startScene(1);  // skip to first gameplay scene
  });

  // ---- Replay button ----
  $("replay-btn").addEventListener("click", function () {
    audioManager.tap();
    hide("victory-screen");
    startScene(0);
  });

  // ---- Game state ----
  var currentSceneIndex = 0;
  var foundInScene = 0;
  var totalInScene = 0;
  var totalFoundGlobal = 0;
  var allLettersFound = [];
  var letterObjects = [];
  var sceneActive = false;

  // ---- Start a scene ----
  function startScene(index) {
    currentSceneIndex = index;
    var sceneData = scenes[index];
    foundInScene = 0;
    totalInScene = sceneData.letters.length;
    letterObjects = [];
    sceneActive = false;

    // Hide all overlays
    hide("letter-popup");
    hide("celebration-screen");
    hide("victory-screen");
    hide("intro-overlay");
    hide("scene-counter");
    hide("letter-count");

    // Clear previous scene
    k.destroyAll("scene-bg");
    k.destroyAll("letter");
    k.destroyAll("letter-glow");
    k.destroyAll("hint-arrow");

    // Add background
    k.add([
      k.sprite("scene-" + sceneData.id, { width: 1920, height: 960 }),
      k.pos(0, 0),
      k.z(0),
      "scene-bg",
    ]);

    // Intro scene — show overlay with description + "Empecemos" button
    if (sceneData.intro) {
      show("intro-overlay");
      return;
    }

    // Gameplay scene — show HUD + letters
    sceneActive = true;
    var gameplayIndex = index;  // scene counter excludes intro
    $("scene-counter").textContent = gameplayIndex + " / " + (scenes.length - 1);
    $("letter-count").textContent = "0 / " + totalInScene;
    show("scene-counter");
    show("letter-count");

    sceneData.letters.forEach(function (letterData) {
      createLetter(letterData);
    });
  }

  // ---- Create a letter game object ----
  // Letters are already drawn in the illustrations — we only create
  // invisible tap zones + a subtle shimmer hint over their positions.
  function createLetter(data) {
    var px = (data.x / 100) * 1920;
    var py = (data.y / 100) * 960;
    var tapSize = settings.letterSize;

    // Subtle shimmer hint so kids know something is tappable
    var glow = k.add([
      k.circle(tapSize * 0.6),
      k.pos(px, py),
      k.anchor("center"),
      k.color(255, 255, 255),
      k.opacity(0),
      k.z(5),
      k.timer(),
      "letter-glow",
      { letterChar: data.letter },
    ]);
    pulseGlow(glow);

    // Invisible tap zone — no rendered letter
    var letterObj = k.add([
      k.rect(tapSize * 1.4, tapSize * 1.4),
      k.pos(px, py),
      k.anchor("center"),
      k.area(),
      k.opacity(0),
      k.z(10),
      k.timer(),
      "letter",
      {
        letterChar: data.letter,
        word: data.word,
        emoji: data.emoji,
        found: false,
      },
    ]);

    letterObj.onClick(function () {
      if (letterObj.found || !sceneActive) return;
      onLetterFound(letterObj, glow, data);
    });

    letterObjects.push(letterObj);
  }

  // ---- Glow pulse — gentle shimmer ----
  function pulseGlow(obj) {
    obj.onUpdate(function () {
      obj.opacity = 0.12 + Math.sin(k.time() * 2.5) * 0.08;
    });
  }

  // ---- Letter found handler ----
  function onLetterFound(obj, glow, data) {
    obj.found = true;
    sceneActive = false;
    foundInScene++;
    totalFoundGlobal++;
    allLettersFound.push(data.letter);

    // Audio
    audioManager.found();

    // Flash a highlight ring where the letter was found
    glow.tween(glow.opacity, 0.6, 0.2, function (v) { glow.opacity = v; }, k.easings.easeOutQuad);
    glow.tween(k.vec2(1, 1), k.vec2(1.8, 1.8), 0.4, function (v) { glow.scale = v; }, k.easings.easeOutBack);
    glow.tween(0.6, 0, 0.6, function (v) { glow.opacity = v; }, k.easings.easeInQuad);

    // Update HUD
    $("letter-count").textContent = foundInScene + " / " + totalInScene;

    // Show popup
    showLetterPopup(data);
  }

  // ---- Show letter popup ----
  function showLetterPopup(data) {
    $("popup-letter").textContent = data.letter;
    $("popup-word").textContent = data.letter + " de " + data.word;
    $("popup-emoji").textContent = data.emoji;

    // Random Otto pose
    var poseIdx = Math.floor(Math.random() * 6) + 1;
    $("popup-otto").src = "/assets/game/otto/otto-celebrate-" + poseIdx + ".png";

    show("letter-popup");

    // Auto-dismiss
    setTimeout(function () {
      hide("letter-popup");

      // Check if all letters in scene found
      if (foundInScene >= totalInScene) {
        onSceneComplete();
      } else {
        sceneActive = true;
      }
    }, settings.popupDuration);
  }

  // ---- Scene complete ----
  function onSceneComplete() {
    hide("scene-counter");
    hide("letter-count");
    audioManager.celebrate();

    if (currentSceneIndex >= scenes.length - 1) {
      // All scenes done → victory
      setTimeout(function () {
        showVictory();
      }, 500);
    } else {
      // Show celebration, then next scene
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

    // Populate letter grid
    var container = $("victory-letters");
    container.innerHTML = "";
    var alphabet = "ABCDEFGHIJKLMN\u00d1OPQRSTUVWXYZ";
    for (var i = 0; i < alphabet.length; i++) {
      var el = document.createElement("div");
      el.className = "victory-letter";
      el.textContent = alphabet[i];
      el.style.animationDelay = (i * 0.04) + "s";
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
      // Cleanup after animation
      (function (el) {
        setTimeout(function () { el.remove(); }, 4000);
      })(c);
    }
  }

})();
