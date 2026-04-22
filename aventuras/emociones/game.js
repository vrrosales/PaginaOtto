// game.js — Core game logic for "¿Cómo se siente Otto?"
// Depends on: config.js (GAME_CONFIG), audio.js (audioManager)

(function () {
  "use strict";

  // ---- DOM helpers ----
  var $ = function (id) { return document.getElementById(id); };
  var show = function (id) { $(id).classList.remove("hidden"); };
  var hide = function (id) { $(id).classList.add("hidden"); };

  // ---- Initialize Kaplay (ambient background) ----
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

  var poses = GAME_CONFIG.poses;
  var scenarios = GAME_CONFIG.scenarios;
  var settings = GAME_CONFIG.settings;

  // ---- Load assets ----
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

  // ---- Ambient background: floating shapes ----
  var bgShapes = [];
  var shapeEmojis = ["\u2764\ufe0f", "\u2b50", "\ud83c\udf1f", "\ud83d\udc9b", "\ud83d\udc9c", "\ud83e\udde1"];
  for (var s = 0; s < 12; s++) {
    var shape = k.add([
      k.text(shapeEmojis[s % shapeEmojis.length], { size: 28 + Math.random() * 24 }),
      k.pos(Math.random() * 1920, Math.random() * 960),
      k.opacity(0.06 + Math.random() * 0.05),
      k.anchor("center"),
      k.z(0),
      "bg-shape",
    ]);
    bgShapes.push({
      obj: shape,
      speed: 15 + Math.random() * 25,
      drift: Math.random() * Math.PI * 2,
      origX: shape.pos.x,
    });
  }

  k.onUpdate(function () {
    for (var i = 0; i < bgShapes.length; i++) {
      var b = bgShapes[i];
      b.obj.pos.y -= b.speed * k.dt();
      b.obj.pos.x = b.origX + Math.sin(k.time() * 0.5 + b.drift) * 40;
      if (b.obj.pos.y < -60) {
        b.obj.pos.y = 1020;
        b.obj.pos.x = Math.random() * 1920;
        b.origX = b.obj.pos.x;
      }
    }
  });

  // ---- Game state ----
  var currentIndex = 0;
  var sceneActive = false;
  var unlockedEmotions = {};
  var totalUnlocked = 0;

  // ---- Build pose grid (HTML cards) ----
  var poseGrid = $("pose-grid");
  poses.forEach(function (pose) {
    var card = document.createElement("div");
    card.className = "pose-card";
    card.setAttribute("data-pose-id", pose.id);

    var img = document.createElement("img");
    img.src = pose.image;
    img.alt = pose.label;
    img.draggable = false;

    var lbl = document.createElement("span");
    lbl.className = "catchphrase";
    lbl.textContent = pose.catchphrase;

    card.appendChild(img);
    card.appendChild(lbl);

    card.addEventListener("click", function () {
      if (!sceneActive) return;
      audioManager.tap();
      onPoseSelected(pose.id);
    });

    poseGrid.appendChild(card);
  });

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
    unlockedEmotions = {};
    totalUnlocked = 0;
    show("gameplay");
    startScenario(0);
  });

  // ---- Start scenario ----
  function startScenario(index) {
    currentIndex = index;
    var scenario = scenarios[index];
    sceneActive = true;

    $("scenario-counter").textContent = "\ud83d\udcad " + (index + 1) + " / " + scenarios.length;
    $("emotion-counter").textContent = "\ud83d\udc9d " + totalUnlocked + " / 6";
    show("scenario-counter");
    show("emotion-counter");

    $("situation-text").textContent = scenario.situation;

    var cards = poseGrid.querySelectorAll(".pose-card");
    for (var i = 0; i < cards.length; i++) {
      cards[i].classList.remove("correct", "wrong", "dimmed");
    }
  }

  // ---- Pose selection ----
  function onPoseSelected(poseId) {
    var scenario = scenarios[currentIndex];
    sceneActive = false;

    if (scenario.validPoses.indexOf(poseId) !== -1) {
      onCorrect(poseId, scenario);
    } else {
      onWrong(poseId, scenario);
    }
  }

  function onCorrect(poseId, scenario) {
    audioManager.correct();

    var card = poseGrid.querySelector('[data-pose-id="' + poseId + '"]');
    if (card) card.classList.add("correct");

    var allCards = poseGrid.querySelectorAll(".pose-card");
    for (var i = 0; i < allCards.length; i++) {
      if (allCards[i] !== card) allCards[i].classList.add("dimmed");
    }

    var pose = getPose(poseId);
    var isNew = !unlockedEmotions[pose.label];
    if (isNew) {
      unlockedEmotions[pose.label] = true;
      totalUnlocked++;
      $("emotion-counter").textContent = "\ud83d\udc9d " + totalUnlocked + " / 6";
      audioManager.cardUnlock();
    }

    $("feedback-otto").src = pose.image;
    $("feedback-emotion").textContent = pose.label;
    $("feedback-emotion").style.color = pose.color;
    $("feedback-explanation").textContent = scenario.explanation;

    if (isNew) {
      show("feedback-unlock");
    } else {
      hide("feedback-unlock");
    }

    show("feedback-popup");

    setTimeout(function () {
      hide("feedback-popup");
      advance();
    }, settings.popupDuration);
  }

  function onWrong(poseId, scenario) {
    audioManager.nudge();

    var card = poseGrid.querySelector('[data-pose-id="' + poseId + '"]');
    if (card) {
      card.classList.add("wrong");
      setTimeout(function () { card.classList.remove("wrong"); }, 500);
    }

    $("nudge-text").textContent = "Puede ser, pero Otto se siente m\u00e1s bien " + scenario.bestEmotion + "...";
    show("nudge-popup");

    setTimeout(function () {
      hide("nudge-popup");
      sceneActive = true;
    }, settings.nudgeDuration);
  }

  // ---- Advance ----
  function advance() {
    if (currentIndex >= scenarios.length - 1) {
      setTimeout(showVictory, 400);
    } else if ((currentIndex + 1) % 4 === 0) {
      showCelebration();
    } else {
      startScenario(currentIndex + 1);
    }
  }

  function showCelebration() {
    audioManager.celebrate();
    hide("scenario-counter");
    hide("emotion-counter");

    var poseIdx = Math.floor(Math.random() * 6) + 1;
    $("celebration-otto").src = "/assets/game/otto/otto-celebrate-" + poseIdx + ".png";
    $("celebration-title").textContent = "\u00a1Muy bien!";
    $("celebration-subtitle").textContent = "\u00a1Conoces muy bien las emociones de Otto!";

    hide("gameplay");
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
    hide("emotion-counter");

    var container = $("victory-emotions");
    container.innerHTML = "";
    poses.forEach(function (pose, i) {
      var div = document.createElement("div");
      div.className = "victory-emotion";
      div.style.animationDelay = (i * 0.1) + "s";

      var img = document.createElement("img");
      img.src = pose.image;
      img.alt = pose.label;

      var span = document.createElement("span");
      span.textContent = pose.label;
      span.style.color = pose.color;

      div.appendChild(img);
      div.appendChild(span);
      container.appendChild(div);
    });

    show("victory-screen");
    spawnConfetti($("victory-screen"));
  }

  // ---- Helpers ----
  function getPose(id) {
    for (var i = 0; i < poses.length; i++) {
      if (poses[i].id === id) return poses[i];
    }
    return poses[0];
  }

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
