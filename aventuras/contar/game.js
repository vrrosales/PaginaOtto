// game.js — Core game logic for "Cuenta con Otto"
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

  // ---- Start button ----
  $("start-btn").addEventListener("click", function () {
    audioManager.unlock();
    audioManager.tap();
    hide("start-screen");
    startScene(0);
  });

  // ---- Replay button ----
  $("replay-btn").addEventListener("click", function () {
    audioManager.tap();
    hide("victory-screen");
    startScene(0);
  });

  // ---- Game state ----
  var currentSceneIndex = 0;
  var sceneActive = false;
  var selectedNumber = null;

  // ---- Number picker ----
  var numberBtns = document.querySelectorAll(".number-btn");
  for (var n = 0; n < numberBtns.length; n++) {
    (function (btn) {
      btn.addEventListener("click", function () {
        if (!sceneActive) return;
        audioManager.numberTap();
        var num = parseInt(btn.getAttribute("data-num"), 10);
        selectNumber(num, btn);
      });
    })(numberBtns[n]);
  }

  // ---- Confirm button ----
  $("confirm-btn").addEventListener("click", function () {
    if (!sceneActive || selectedNumber === null) return;
    checkAnswer(selectedNumber);
  });

  function selectNumber(num, btn) {
    selectedNumber = num;
    // Visual highlight
    for (var i = 0; i < numberBtns.length; i++) {
      numberBtns[i].classList.remove("selected");
    }
    btn.classList.add("selected");
    $("confirm-btn").classList.remove("disabled");
  }

  // ---- Start a scene ----
  function startScene(index) {
    currentSceneIndex = index;
    var sceneData = scenes[index];
    sceneActive = true;
    selectedNumber = null;

    // Update navbar HUD
    $("scene-counter").textContent = "📍 " + (index + 1) + " / " + scenes.length;
    show("scene-counter");

    // Update question
    $("question-text").textContent = sceneData.question;
    $("question-emoji").textContent = sceneData.emoji;
    show("question-bar");

    // Reset number picker
    for (var i = 0; i < numberBtns.length; i++) {
      numberBtns[i].classList.remove("selected");
    }
    $("confirm-btn").classList.add("disabled");
    show("number-picker");

    // Hide overlays
    hide("result-popup");
    hide("celebration-screen");
    hide("victory-screen");

    // Clear previous scene objects
    k.destroyAll("scene-bg");
    k.destroyAll("item");
    k.destroyAll("item-glow");
    k.destroyAll("item-highlight");

    // Add background
    k.add([
      k.sprite("scene-" + sceneData.id, { width: 1920, height: 960 }),
      k.pos(0, 0),
      k.z(0),
      "scene-bg",
    ]);

    // Add countable items (emoji rendered as text on canvas)
    sceneData.items.forEach(function (item, idx) {
      createItem(item, sceneData.emoji, idx);
    });
  }

  // ---- Create a countable item ----
  function createItem(data, emoji, idx) {
    var px = (data.x / 100) * 1920;
    var py = (data.y / 100) * 960;
    var size = settings.itemSize;

    // Glow circle behind item
    var glow = k.add([
      k.circle(size * 0.6),
      k.pos(px, py),
      k.anchor("center"),
      k.color(255, 215, 107),
      k.opacity(0),
      k.z(5),
      "item-glow",
    ]);

    // Subtle pulse on glow
    glow.onUpdate(function () {
      glow.opacity = 0.12 + Math.sin(k.time() * 2 + idx) * 0.08;
    });

    // The item emoji
    var itemObj = k.add([
      k.text(emoji, { size: size }),
      k.pos(px, py),
      k.anchor("center"),
      k.opacity(0.55),
      k.z(10),
      "item",
      { index: idx },
    ]);

    // Bob animation
    var origY = py;
    var offset = Math.random() * Math.PI * 2;
    itemObj.onUpdate(function () {
      itemObj.pos.y = origY + Math.sin(k.time() * settings.itemBobSpeed + offset) * settings.itemBobRange;
    });
  }

  // ---- Check answer ----
  function checkAnswer(num) {
    var sceneData = scenes[currentSceneIndex];
    sceneActive = false;

    if (num === sceneData.answer) {
      onCorrectAnswer(sceneData);
    } else {
      onWrongAnswer();
    }
  }

  // ---- Correct answer ----
  function onCorrectAnswer(sceneData) {
    audioManager.correct();
    hide("number-picker");
    hide("question-bar");

    // Highlight all items — make them fully visible with glow
    var items = k.get("item");
    var glows = k.get("item-glow");

    items.forEach(function (item, i) {
      item.opacity = 1.0;
      audioManager.reveal(i, items.length);
    });

    glows.forEach(function (glow) {
      glow.opacity = 0.5;
      glow.onUpdate(function () {
        glow.opacity = 0.4 + Math.sin(k.time() * 3) * 0.15;
      });
    });

    // Show result popup
    var poseIdx = Math.floor(Math.random() * 6) + 1;
    $("result-otto").src = "/assets/game/otto/otto-celebrate-" + poseIdx + ".png";
    $("result-number").textContent = sceneData.answer;
    $("result-text").textContent = "¡" + sceneData.answer + " " + getItemWord(sceneData) + "!";
    show("result-popup");

    setTimeout(function () {
      hide("result-popup");
      onSceneComplete();
    }, settings.popupDuration);
  }

  function getItemWord(sceneData) {
    // Extract the noun from the question "¿Cuántas X ves?"
    var match = sceneData.question.match(/¿Cuánt[oa]s?\s+(.+)\s+ves\?/);
    return match ? match[1] : "cosas";
  }

  // ---- Wrong answer ----
  function onWrongAnswer() {
    audioManager.wrong();

    // Shake the number picker
    var picker = $("number-picker");
    picker.classList.add("shake");
    setTimeout(function () {
      picker.classList.remove("shake");
    }, 500);

    // Show try-again message
    $("try-again").classList.remove("hidden");
    setTimeout(function () {
      $("try-again").classList.add("hidden");
    }, 1500);

    // Reset selection, allow retry
    selectedNumber = null;
    for (var i = 0; i < numberBtns.length; i++) {
      numberBtns[i].classList.remove("selected");
    }
    $("confirm-btn").classList.add("disabled");
    sceneActive = true;
  }

  // ---- Scene complete ----
  function onSceneComplete() {
    if (currentSceneIndex >= scenes.length - 1) {
      setTimeout(showVictory, 500);
    } else {
      showCelebration();
    }
  }

  // ---- Celebration between scenes ----
  function showCelebration() {
    audioManager.celebrate();
    var poseIdx = Math.floor(Math.random() * 6) + 1;
    $("celebration-otto").src = "/assets/game/otto/otto-celebrate-" + poseIdx + ".png";

    var nextScene = scenes[currentSceneIndex + 1];
    $("celebration-title").textContent = "¡Muy bien!";
    $("celebration-subtitle").textContent = "Siguiente: " + nextScene.name + "...";

    show("celebration-screen");
    spawnConfetti($("celebration-screen"));

    setTimeout(function () {
      hide("celebration-screen");
      startScene(currentSceneIndex + 1);
    }, settings.celebrationDuration);
  }

  // ---- Victory screen ----
  function showVictory() {
    audioManager.victory();
    hide("scene-counter");
    hide("question-bar");
    hide("number-picker");

    // Populate number grid 1–10
    var container = $("victory-numbers");
    container.innerHTML = "";
    for (var i = 1; i <= 10; i++) {
      var el = document.createElement("div");
      el.className = "victory-number";
      el.textContent = i;
      el.style.animationDelay = (i * 0.06) + "s";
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
