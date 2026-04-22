// game.js — Core game logic for "El Cuento de Otto"
// Depends on: config.js (GAME_CONFIG), audio.js (audioManager)

(function () {
  "use strict";

  // ---- DOM helpers ----
  var $ = function (id) { return document.getElementById(id); };
  var show = function (id) { $(id).classList.remove("hidden"); };
  var hide = function (id) { $(id).classList.add("hidden"); };

  // ---- Initialize Kaplay (ambient background only) ----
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

  var allPanels = GAME_CONFIG.panels;
  var settings = GAME_CONFIG.settings;

  // ---- Load Otto poses for ambient + celebration ----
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

  // ---- Ambient floating book emojis ----
  var bgShapes = [];
  var bookEmojis = ["\uD83D\uDCD6", "\u2728", "\uD83C\uDF1F", "\uD83C\uDF3F", "\uD83E\uDDF3", "\uD83C\uDF19"];
  for (var s = 0; s < 10; s++) {
    var shape = k.add([
      k.text(bookEmojis[s % bookEmojis.length], { size: 24 + Math.random() * 20 }),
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
      if (b.obj.pos.y < -50) {
        b.obj.pos.y = 1010;
        b.obj.pos.x = Math.random() * 1920;
        b.origX = b.obj.pos.x;
      }
    }
  });

  // ---- Game state ----
  var activePanels = [];  // panels for current game (4 or 8)
  var currentOrder = [];  // current panel IDs in display order
  var lockedPositions = {}; // position -> true if locked (correctly placed)
  var difficulty = "full";

  // ---- Difficulty buttons ----
  $("easy-btn").addEventListener("click", function () {
    audioManager.unlock();
    audioManager.tap();
    difficulty = "easy";
    startGame();
  });

  $("full-btn").addEventListener("click", function () {
    audioManager.unlock();
    audioManager.tap();
    difficulty = "full";
    startGame();
  });

  $("replay-btn").addEventListener("click", function () {
    audioManager.tap();
    hide("victory-screen");
    show("start-screen");
  });

  $("check-btn").addEventListener("click", function () {
    audioManager.tap();
    checkOrder();
  });

  // ---- Start game ----
  function startGame() {
    hide("start-screen");

    if (difficulty === "easy") {
      activePanels = allPanels.filter(function (p) {
        return GAME_CONFIG.easyPanelIds.indexOf(p.id) !== -1;
      });
    } else {
      activePanels = allPanels.slice();
    }

    // Scramble panels (Fisher-Yates), ensure not already in order
    do {
      currentOrder = activePanels.map(function (p) { return p.id; });
      shuffleArray(currentOrder);
    } while (isCorrectOrder());

    lockedPositions = {};
    renderCards();
    updateCounter();
    show("gameplay");
    show("panel-counter");
  }

  function shuffleArray(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
  }

  function getPanelById(id) {
    for (var i = 0; i < allPanels.length; i++) {
      if (allPanels[i].id === id) return allPanels[i];
    }
    return null;
  }

  function getCorrectOrder() {
    return activePanels.map(function (p) { return p.id; });
  }

  function isCorrectOrder() {
    var correct = getCorrectOrder();
    for (var i = 0; i < correct.length; i++) {
      if (currentOrder[i] !== correct[i]) return false;
    }
    return true;
  }

  function updateCounter() {
    var locked = 0;
    for (var key in lockedPositions) {
      if (lockedPositions[key]) locked++;
    }
    $("panel-counter").textContent = "\uD83D\uDCD6 " + locked + " / " + activePanels.length + " en orden";
  }

  // ---- Render cards ----
  function renderCards() {
    var strip = $("panel-strip");
    strip.innerHTML = "";

    currentOrder.forEach(function (panelId, idx) {
      var panel = getPanelById(panelId);
      var isLocked = lockedPositions[idx];

      var card = document.createElement("div");
      var isNewlyLocked = newlyLockedIndices.indexOf(idx) !== -1;
      card.className = "panel-card" + (isLocked ? " locked" : "") + (isNewlyLocked ? " just-locked" : "");
      card.setAttribute("data-panel-id", panelId);
      card.setAttribute("data-index", idx);

      if (!isLocked) {
        card.setAttribute("draggable", "true");
      }

      var num = document.createElement("div");
      num.className = "panel-number";
      num.textContent = idx + 1;

      var img = document.createElement("img");
      img.src = panel.thumb;
      img.alt = panel.title;
      img.draggable = false;

      var title = document.createElement("div");
      title.className = "panel-card-title";
      title.textContent = panel.emoji + " " + panel.title;

      card.appendChild(num);
      card.appendChild(img);
      card.appendChild(title);
      strip.appendChild(card);

      if (!isLocked) {
        setupDragEvents(card);
      }
    });
  }

  // ---- Drag and drop (HTML5 + touch fallback) ----
  var dragSourceIndex = null;
  var dragGhost = null;
  var touchDragging = false;

  function setupDragEvents(card) {
    // HTML5 drag events (mouse)
    card.addEventListener("dragstart", function (e) {
      dragSourceIndex = parseInt(card.getAttribute("data-index"));
      card.classList.add("dragging");
      audioManager.pickup();
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", dragSourceIndex);
    });

    card.addEventListener("dragend", function () {
      card.classList.remove("dragging");
      clearDragIndicators();
      dragSourceIndex = null;
    });

    card.addEventListener("dragover", function (e) {
      e.preventDefault();
      e.dataTransfer.dropEffect = "move";
      var targetIdx = parseInt(card.getAttribute("data-index"));
      if (targetIdx === dragSourceIndex || lockedPositions[targetIdx]) return;

      clearDragIndicators();
      if (dragSourceIndex < targetIdx) {
        card.classList.add("drag-over-right");
      } else {
        card.classList.add("drag-over-left");
      }
    });

    card.addEventListener("dragleave", function () {
      card.classList.remove("drag-over-left", "drag-over-right");
    });

    card.addEventListener("drop", function (e) {
      e.preventDefault();
      var targetIdx = parseInt(card.getAttribute("data-index"));
      if (targetIdx === dragSourceIndex || lockedPositions[targetIdx]) return;
      performSwap(dragSourceIndex, targetIdx);
    });

    // Touch drag fallback
    card.addEventListener("touchstart", function (e) {
      if (lockedPositions[parseInt(card.getAttribute("data-index"))]) return;
      e.preventDefault();
      touchDragging = true;
      dragSourceIndex = parseInt(card.getAttribute("data-index"));
      audioManager.pickup();
      card.classList.add("dragging");

      // Create ghost
      dragGhost = card.cloneNode(true);
      dragGhost.className = "drag-ghost";
      dragGhost.style.width = card.offsetWidth + "px";
      document.body.appendChild(dragGhost);
      positionGhost(e.touches[0]);
    }, { passive: false });

    card.addEventListener("touchmove", function (e) {
      if (!touchDragging) return;
      e.preventDefault();
      positionGhost(e.touches[0]);

      // Find card under touch
      var touch = e.touches[0];
      clearDragIndicators();
      var el = document.elementFromPoint(touch.clientX, touch.clientY);
      var targetCard = el ? el.closest(".panel-card") : null;
      if (targetCard && targetCard !== card) {
        var targetIdx = parseInt(targetCard.getAttribute("data-index"));
        if (!lockedPositions[targetIdx]) {
          if (dragSourceIndex < targetIdx) {
            targetCard.classList.add("drag-over-right");
          } else {
            targetCard.classList.add("drag-over-left");
          }
        }
      }
    }, { passive: false });

    card.addEventListener("touchend", function (e) {
      if (!touchDragging) return;
      touchDragging = false;
      card.classList.remove("dragging");
      clearDragIndicators();

      // Hide ghost before elementFromPoint so it doesn't intercept
      if (dragGhost) {
        dragGhost.style.display = "none";
      }

      // Find drop target
      var touch = e.changedTouches[0];
      var el = document.elementFromPoint(touch.clientX, touch.clientY);
      var targetCard = el ? el.closest(".panel-card") : null;

      if (dragGhost) {
        dragGhost.remove();
        dragGhost = null;
      }

      if (targetCard && targetCard !== card) {
        var targetIdx = parseInt(targetCard.getAttribute("data-index"));
        if (!lockedPositions[targetIdx]) {
          performSwap(dragSourceIndex, targetIdx);
        }
      }
      dragSourceIndex = null;
    });

    card.addEventListener("touchcancel", function () {
      touchDragging = false;
      dragSourceIndex = null;
      card.classList.remove("dragging");
      clearDragIndicators();
      if (dragGhost) {
        dragGhost.remove();
        dragGhost = null;
      }
    });
  }

  function positionGhost(touch) {
    if (!dragGhost) return;
    dragGhost.style.left = (touch.clientX - 60) + "px";
    dragGhost.style.top = (touch.clientY - 40) + "px";
  }

  function clearDragIndicators() {
    var cards = document.querySelectorAll(".panel-card");
    for (var i = 0; i < cards.length; i++) {
      cards[i].classList.remove("drag-over-left", "drag-over-right");
    }
  }

  function performSwap(fromIdx, toIdx) {
    audioManager.drop();

    // Swap in currentOrder
    var tmp = currentOrder[fromIdx];
    currentOrder[fromIdx] = currentOrder[toIdx];
    currentOrder[toIdx] = tmp;

    // Check if any newly placed panels are in correct position
    checkAndLockPanels();

    renderCards();
    updateCounter();
  }

  // ---- Check positions + lock correct ones ----
  var newlyLockedIndices = [];

  function checkAndLockPanels() {
    var correct = getCorrectOrder();
    newlyLockedIndices = [];
    for (var i = 0; i < currentOrder.length; i++) {
      if (!lockedPositions[i] && currentOrder[i] === correct[i]) {
        // Sequential locking: all previous must be correct
        var allPreviousCorrect = true;
        for (var j = 0; j < i; j++) {
          if (currentOrder[j] !== correct[j]) {
            allPreviousCorrect = false;
            break;
          }
        }
        if (allPreviousCorrect) {
          lockedPositions[i] = true;
          newlyLockedIndices.push(i);
        }
      }
    }
    if (newlyLockedIndices.length > 0) {
      audioManager.snap();
    }
  }

  // ---- Check full order (button click) ----
  function checkOrder() {
    if (isCorrectOrder()) {
      onOrderComplete();
    } else {
      // Shake instruction text
      var inst = $("instruction");
      inst.textContent = "\uD83E\uDD14 Casi... \u00a1Sigue intentando!";
      inst.style.color = "var(--berry)";
      setTimeout(function () {
        inst.textContent = "Arrastra las p\u00e1ginas para ordenar la historia de Otto";
        inst.style.color = "var(--ink)";
      }, 2000);
    }
  }

  // ---- Order complete → celebration → playback ----
  function onOrderComplete() {
    // Lock all remaining
    for (var i = 0; i < currentOrder.length; i++) {
      lockedPositions[i] = true;
    }
    renderCards();
    updateCounter();

    // Brief pause then celebration
    setTimeout(function () {
      hide("gameplay");
      hide("panel-counter");
      audioManager.celebrate();

      var poseIdx = Math.floor(Math.random() * 6) + 1;
      $("celebration-otto").src = "/assets/game/otto/otto-celebrate-" + poseIdx + ".png";

      show("celebration-screen");
      spawnConfetti($("celebration-screen"));

      setTimeout(function () {
        hide("celebration-screen");
        startPlayback();
      }, settings.celebrationDuration);
    }, 600);
  }

  // ---- Story playback mode ----
  var playbackIndex = 0;

  function startPlayback() {
    playbackIndex = 0;

    // Build progress dots
    var dotsEl = $("playback-dots");
    dotsEl.innerHTML = "";
    for (var i = 0; i < activePanels.length; i++) {
      var dot = document.createElement("div");
      dot.className = "playback-dot" + (i === 0 ? " active" : "");
      dotsEl.appendChild(dot);
    }

    showPlaybackPanel(0);
    show("playback-screen");
  }

  function showPlaybackPanel(idx) {
    playbackIndex = idx;
    var panel = activePanels[idx];

    $("playback-img").src = panel.image;
    $("playback-chapter").textContent = panel.chapter;
    $("playback-title").textContent = panel.emoji + " " + panel.title;
    $("playback-text").textContent = panel.text;

    audioManager.pageTurn();

    // Update dots
    var dots = $("playback-dots").children;
    for (var i = 0; i < dots.length; i++) {
      dots[i].className = "playback-dot";
      if (i < idx) dots[i].classList.add("done");
      if (i === idx) dots[i].classList.add("active");
    }

    // Update nav buttons
    $("playback-prev").style.visibility = idx === 0 ? "hidden" : "visible";
    if (idx === activePanels.length - 1) {
      $("playback-next").textContent = "\u2728 \u00a1Fin!";
    } else {
      $("playback-next").textContent = "Siguiente \u2192";
    }
  }

  $("playback-prev").addEventListener("click", function () {
    audioManager.tap();
    if (playbackIndex > 0) {
      showPlaybackPanel(playbackIndex - 1);
    }
  });

  $("playback-next").addEventListener("click", function () {
    audioManager.tap();
    if (playbackIndex < activePanels.length - 1) {
      showPlaybackPanel(playbackIndex + 1);
    } else {
      // Finished playback → victory
      hide("playback-screen");
      showVictory();
    }
  });

  // ---- Victory ----
  function showVictory() {
    audioManager.victory();

    var container = $("victory-panels");
    container.innerHTML = "";
    activePanels.forEach(function (panel, i) {
      var img = document.createElement("img");
      img.className = "victory-mini";
      img.src = panel.thumb;
      img.alt = panel.title;
      img.style.animationDelay = (i * 0.08) + "s";
      container.appendChild(img);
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
