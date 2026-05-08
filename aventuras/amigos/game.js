// game.js — Core game logic for "Amigos del Camino"
// Depends on: config.js (GAME_CONFIG), audio.js (audioManager)

(function () {
  "use strict";

  // ---- DOM helpers ----
  var $ = function (id) { return document.getElementById(id); };
  var show = function (id) { $(id).classList.remove("hidden"); };
  var hide = function (id) { $(id).classList.add("hidden"); };

  // ---- WebP detection ----
  var _supportsWebP = null;
  function imgExt() {
    if (_supportsWebP !== null) return _supportsWebP ? ".webp" : ".jpg";
    var c = document.createElement("canvas");
    _supportsWebP = c.toDataURL("image/webp").indexOf("data:image/webp") === 0;
    return _supportsWebP ? ".webp" : ".jpg";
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

  var scenarios = GAME_CONFIG.scenarios;
  var settings = GAME_CONFIG.settings;
  var ext = imgExt();

  // ---- Load assets ----
  var sceneBgs = {};
  scenarios.forEach(function (s) {
    sceneBgs[s.id] = true;
  });
  var uniqueScenes = Object.keys(sceneBgs).length;
  var totalAssets = uniqueScenes + 6; // scene bgs + 6 Otto poses
  var loadedAssets = 0;

  function updateLoadBar() {
    loadedAssets++;
    var pct = Math.round((loadedAssets / totalAssets) * 100);
    $("loading-fill").style.width = pct + "%";
  }

  // Load scene backgrounds (deduplicated)
  var loadedScenes = {};
  scenarios.forEach(function (s) {
    if (loadedScenes[s.id]) return;
    loadedScenes[s.id] = true;
    k.loadSprite("scene-" + s.id, s.scene + ext).then(updateLoadBar);
  });

  // Load Otto poses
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
  var currentIndex = 0;
  var sceneActive = false;
  var starsEarned = 0;
  var earnedStars = [];

  // ---- Ambient background: floating hearts/stars ----
  var bgShapes = [];
  var shapeEmojis = ["\u2764\ufe0f", "\u2b50", "\ud83d\udc9b", "\ud83d\udc9c", "\ud83e\udec2", "\ud83c\udf1f", "\ud83d\udc9a", "\ud83d\udc96"];
  for (var s = 0; s < 10; s++) {
    var shape = k.add([
      k.text(shapeEmojis[s % shapeEmojis.length], { size: 24 + Math.random() * 20 }),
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
    for (var j = 0; j < bgShapes.length; j++) {
      var b = bgShapes[j];
      b.obj.pos.y -= b.speed * k.dt();
      b.obj.pos.x = b.origX + Math.sin(k.time() * 0.4 + b.drift) * 35;
      if (b.obj.pos.y < -60) {
        b.obj.pos.y = 1020;
        b.obj.pos.x = Math.random() * 1920;
        b.origX = b.obj.pos.x;
      }
    }
  });

  // ---- Scene background display ----
  var currentBg = null;

  function showSceneBg(scenarioId) {
    if (currentBg) currentBg.destroy();
    currentBg = k.add([
      k.sprite("scene-" + scenarioId, { width: 1920, height: 960 }),
      k.pos(0, 0),
      k.z(1),
      "scene-bg",
    ]);
  }

  // ---- Buttons ----
  $("start-btn").addEventListener("click", function () {
    audioManager.unlock();
    audioManager.tap();
    hide("start-screen");
    show("gameplay");
    startScenario(0);
  });

  $("replay-btn").addEventListener("click", function () {
    audioManager.tap();
    hide("victory-screen");
    currentIndex = 0;
    starsEarned = 0;
    earnedStars = [];
    show("gameplay");
    startScenario(0);
  });

  // ---- Start scenario ----
  function startScenario(index) {
    currentIndex = index;
    var scenario = scenarios[index];
    sceneActive = true;

    // Update navbar counters
    $("scenario-counter").textContent = "\u2b50 " + (index + 1) + " / " + scenarios.length;
    $("star-counter").textContent = "\ud83c\udf1f " + starsEarned + " / 8";
    show("scenario-counter");
    show("star-counter");

    // Show scene background on canvas
    showSceneBg(scenario.id);

    // Set narration and situation text
    $("narration-text").textContent = scenario.narration;
    $("situation-text").textContent = scenario.situation;

    // Build choice buttons
    var container = $("choices-container");
    container.innerHTML = "";

    scenario.choices.forEach(function (choice) {
      var btn = document.createElement("button");
      btn.className = "choice-btn";
      btn.setAttribute("data-choice-id", choice.id);

      var emoji = document.createElement("span");
      emoji.className = "choice-emoji";
      emoji.textContent = choice.emoji;

      var text = document.createElement("span");
      text.textContent = choice.text;

      btn.appendChild(emoji);
      btn.appendChild(text);

      btn.addEventListener("click", function () {
        if (!sceneActive) return;
        audioManager.tap();
        onChoiceSelected(choice, scenario);
      });

      container.appendChild(btn);
    });
  }

  // ---- Choice selection ----
  function onChoiceSelected(choice, scenario) {
    sceneActive = false;
    audioManager.kindChoice();

    // Highlight selected, dim others
    var btns = $("choices-container").querySelectorAll(".choice-btn");
    for (var i = 0; i < btns.length; i++) {
      if (btns[i].getAttribute("data-choice-id") === choice.id) {
        btns[i].classList.add("selected");
      } else {
        btns[i].classList.add("dimmed");
      }
    }

    // Show outcome after brief pause
    setTimeout(function () {
      showOutcome(choice, scenario);
    }, 600);
  }

  // ---- Outcome popup ----
  function showOutcome(choice, scenario) {
    audioManager.outcome();
    hide("gameplay");

    $("outcome-otto").src = "/assets/game/otto/otto-celebrate-" + choice.ottoEmotion + ".png";
    $("outcome-text").textContent = choice.outcome;

    show("outcome-popup");

    setTimeout(function () {
      hide("outcome-popup");
      showStar(scenario);
    }, settings.outcomeDuration);
  }

  // ---- Star reward ----
  function showStar(scenario) {
    audioManager.starEarned();
    starsEarned++;
    earnedStars.push({
      name: scenario.starName,
      emoji: scenario.starEmoji,
    });

    $("star-counter").textContent = "\ud83c\udf1f " + starsEarned + " / 8";

    $("star-emoji").textContent = scenario.starEmoji;
    $("star-label").textContent = scenario.starName;

    show("star-popup");
    spawnConfetti($("star-popup"));

    setTimeout(function () {
      hide("star-popup");
      advance();
    }, settings.starDuration);
  }

  // ---- Advance ----
  function advance() {
    if (currentIndex >= scenarios.length - 1) {
      setTimeout(showVictory, 400);
    } else if ((currentIndex + 1) % 4 === 0) {
      showCelebration();
    } else {
      show("gameplay");
      startScenario(currentIndex + 1);
    }
  }

  function showCelebration() {
    audioManager.celebrate();
    hide("scenario-counter");
    hide("star-counter");

    var poseIdx = Math.floor(Math.random() * 6) + 1;
    $("celebration-otto").src = "/assets/game/otto/otto-celebrate-" + poseIdx + ".png";
    $("celebration-title").textContent = "\u00a1Qu\u00e9 buen amigo eres!";
    $("celebration-subtitle").textContent = starsEarned + " estrellas de amistad recolectadas";

    show("celebration-screen");
    spawnConfetti($("celebration-screen"));

    setTimeout(function () {
      hide("celebration-screen");
      show("gameplay");
      startScenario(currentIndex + 1);
    }, settings.celebrationDuration);
  }

  function showVictory() {
    audioManager.victory();
    hide("gameplay");
    hide("scenario-counter");
    hide("star-counter");

    // Build constellation
    var container = $("constellation");
    container.innerHTML = "";

    earnedStars.forEach(function (star, i) {
      var div = document.createElement("div");
      div.className = "constellation-star";
      div.style.animationDelay = (i * 0.12) + "s";

      var icon = document.createElement("span");
      icon.className = "star-icon";
      icon.textContent = star.emoji;

      var name = document.createElement("span");
      name.className = "star-name";
      name.textContent = star.name;

      div.appendChild(icon);
      div.appendChild(name);
      container.appendChild(div);
    });

    show("victory-screen");
    spawnConfetti($("victory-screen"));
  }

  // ---- Confetti ----
  function spawnConfetti(parent) {
    var colors = ["#e26a73", "#ffd76b", "#6bbf8a", "#5a9bd4", "#ffb347", "#c79ee0"];
    for (var j = 0; j < 40; j++) {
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
