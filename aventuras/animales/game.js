// game.js — Core game logic for "Animales de Venezuela"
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
  var habitats = GAME_CONFIG.habitats;
  var animals = GAME_CONFIG.animals;
  var settings = GAME_CONFIG.settings;

  // ---- Build habitat lookup ----
  var habitatMap = {};
  habitats.forEach(function (h) { habitatMap[h.id] = h; });

  // ---- Load all assets ----
  var totalAssets = habitats.length + 6; // 5 habitats + 6 otto poses
  var loadedAssets = 0;

  function updateLoadBar() {
    loadedAssets++;
    var pct = Math.round((loadedAssets / totalAssets) * 100);
    $("loading-fill").style.width = pct + "%";
  }

  habitats.forEach(function (h) {
    k.loadSprite("habitat-" + h.id, h.background + ext).then(updateLoadBar);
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
    startRound(0);
  });

  // ---- Replay button ----
  $("replay-btn").addEventListener("click", function () {
    audioManager.tap();
    hide("victory-screen");
    startRound(0);
  });

  // ---- Game state ----
  var currentAnimalIndex = 0;
  var wrongCount = 0;
  var discoveredAnimals = [];
  var roundActive = false;

  // ---- Habitat picker buttons ----
  var habitatBtns = document.querySelectorAll(".habitat-btn");
  for (var n = 0; n < habitatBtns.length; n++) {
    (function (btn) {
      btn.addEventListener("click", function () {
        if (!roundActive) return;
        audioManager.habitatTap();
        var habitatId = btn.getAttribute("data-habitat");
        selectHabitat(habitatId);
      });
    })(habitatBtns[n]);
  }

  // ---- Start a round ----
  function startRound(index) {
    currentAnimalIndex = index;
    if (index === 0) discoveredAnimals = [];
    wrongCount = 0;
    roundActive = true;

    var animal = animals[index];

    // Update navbar HUD
    $("progress-counter").textContent = "\uD83D\uDC3E " + (index + 1) + " / " + animals.length;
    show("progress-counter");

    // Update animal card
    $("animal-emoji").textContent = animal.emoji;
    $("animal-name").textContent = animal.name;
    show("animal-card");
    show("habitat-picker");

    // Reset habitat buttons
    for (var i = 0; i < habitatBtns.length; i++) {
      habitatBtns[i].classList.remove("correct", "wrong");
    }

    // Hide overlays
    hide("fact-popup");
    hide("celebration-screen");
    hide("victory-screen");
    hide("hint-bubble");
    hide("try-again");

    // Clear canvas background
    k.destroyAll("scene-bg");
  }

  // ---- Habitat selected ----
  function selectHabitat(habitatId) {
    var animal = animals[currentAnimalIndex];

    if (habitatId === animal.habitat) {
      onCorrectMatch(animal, habitatId);
    } else {
      onWrongMatch(habitatId);
    }
  }

  // ---- Correct match ----
  function onCorrectMatch(animal, habitatId) {
    roundActive = false;
    audioManager.correct(currentAnimalIndex);
    discoveredAnimals.push(animal);

    // Highlight correct habitat button
    for (var i = 0; i < habitatBtns.length; i++) {
      if (habitatBtns[i].getAttribute("data-habitat") === habitatId) {
        habitatBtns[i].classList.add("correct");
      }
    }

    // Show habitat background on canvas
    k.destroyAll("scene-bg");
    k.add([
      k.sprite("habitat-" + habitatId, { width: 1920, height: 960 }),
      k.pos(0, 0),
      k.z(0),
      "scene-bg",
    ]);

    // Show fact popup after brief delay
    setTimeout(function () {
      hide("animal-card");
      hide("habitat-picker");
      hide("hint-bubble");
      showFactPopup(animal, habitatMap[habitatId]);
    }, 600);
  }

  // ---- Wrong match ----
  function onWrongMatch(habitatId) {
    audioManager.wrong();
    wrongCount++;

    // Shake the habitat picker
    var picker = $("habitat-picker");
    picker.classList.add("shake");
    setTimeout(function () {
      picker.classList.remove("shake");
    }, 500);

    // Brief highlight of wrong button
    for (var i = 0; i < habitatBtns.length; i++) {
      if (habitatBtns[i].getAttribute("data-habitat") === habitatId) {
        habitatBtns[i].classList.add("wrong");
        (function (btn) {
          setTimeout(function () { btn.classList.remove("wrong"); }, 800);
        })(habitatBtns[i]);
      }
    }

    // Show try-again toast
    show("try-again");
    setTimeout(function () { hide("try-again"); }, 1500);

    // Show hint after N wrong tries
    if (wrongCount >= settings.hintsAfterWrong) {
      var animal = animals[currentAnimalIndex];
      $("hint-text").textContent = "\uD83D\uDCA1 " + animal.hint;
      show("hint-bubble");
      audioManager.hint();
    }
  }

  // ---- Show fact popup ----
  function showFactPopup(animal, habitat) {
    $("fact-emoji").textContent = animal.emoji;
    $("fact-animal-name").textContent = animal.name;
    $("fact-habitat-name").textContent = habitat.emoji + " " + habitat.name + " \u2014 " + habitat.sceneName;
    $("fact-text").textContent = animal.fact;

    var poseIdx = Math.floor(Math.random() * 6) + 1;
    $("fact-otto").src = "/assets/game/otto/otto-celebrate-" + poseIdx + ".png";

    show("fact-popup");

    setTimeout(function () {
      hide("fact-popup");
      onRoundComplete();
    }, settings.factDuration);
  }

  // ---- Round complete ----
  function onRoundComplete() {
    if (currentAnimalIndex >= animals.length - 1) {
      setTimeout(showVictory, 500);
    } else {
      showCelebration();
    }
  }

  // ---- Celebration between rounds ----
  function showCelebration() {
    audioManager.celebrate();
    var poseIdx = Math.floor(Math.random() * 6) + 1;
    $("celebration-otto").src = "/assets/game/otto/otto-celebrate-" + poseIdx + ".png";

    var nextAnimal = animals[currentAnimalIndex + 1];
    $("celebration-title").textContent = "\u00a1Muy bien!";
    $("celebration-subtitle").textContent = "Siguiente: " + nextAnimal.name + "...";

    show("celebration-screen");
    spawnConfetti($("celebration-screen"));

    setTimeout(function () {
      hide("celebration-screen");
      startRound(currentAnimalIndex + 1);
    }, settings.celebrationDuration);
  }

  // ---- Victory screen ----
  function showVictory() {
    audioManager.victory();
    hide("progress-counter");
    hide("animal-card");
    hide("habitat-picker");
    hide("hint-bubble");

    // Populate album grid
    var container = $("album-grid");
    container.innerHTML = "";
    discoveredAnimals.forEach(function (animal, i) {
      var habitat = habitatMap[animal.habitat];
      var el = document.createElement("div");
      el.className = "album-card";
      el.style.animationDelay = (i * 0.08) + "s";
      el.innerHTML =
        '<span class="album-emoji">' + animal.emoji + '</span>' +
        '<span class="album-name">' + animal.name + '</span>' +
        '<span class="album-habitat">' + habitat.emoji + " " + habitat.name + '</span>';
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
