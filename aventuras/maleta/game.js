// game.js — Core game logic for "Empaca la Maleta"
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

  // ---- Ambient background: floating suitcase/travel emojis ----
  var bgShapes = [];
  var shapeEmojis = ["🧳", "✈️", "🗺️", "⭐", "🌟", "🎒", "🌈", "🎶", "💫", "🌸"];
  for (var s = 0; s < 10; s++) {
    var bgShape = k.add([
      k.text(shapeEmojis[s % shapeEmojis.length], { size: 24 + Math.random() * 20 }),
      k.pos(Math.random() * 1920, Math.random() * 960 + 100),
      k.opacity(0.06 + Math.random() * 0.05),
      k.anchor("center"),
      k.z(0),
      "bg-shape",
    ]);
    bgShapes.push({
      obj: bgShape,
      speed: 12 + Math.random() * 20,
      drift: Math.random() * Math.PI * 2,
      origX: bgShape.pos.x,
    });
  }

  k.onUpdate(function () {
    for (var bi = 0; bi < bgShapes.length; bi++) {
      var b = bgShapes[bi];
      b.obj.pos.y -= b.speed * k.dt();
      b.obj.pos.x = b.origX + Math.sin(k.time() * 0.4 + b.drift) * 35;
      if (b.obj.pos.y < -60) {
        b.obj.pos.y = 1020;
        b.obj.pos.x = Math.random() * 1920;
        b.origX = b.obj.pos.x;
      }
    }
  });

  // ---- Level selection ----
  var levelBtns = document.querySelectorAll(".level-btn");
  for (var lb = 0; lb < levelBtns.length; lb++) {
    (function (btn) {
      btn.addEventListener("click", function () {
        audioManager.unlock();
        audioManager.tap();
        var lvlNum = parseInt(btn.getAttribute("data-level"), 10);
        hide("start-screen");
        startLevel(lvlNum - 1);
      });
    })(levelBtns[lb]);
  }

  // ---- Replay button ----
  $("replay-btn").addEventListener("click", function () {
    audioManager.tap();
    hide("victory-screen");
    // Clear victory items
    $("victory-items").innerHTML = "";
    // Return to start screen
    show("start-screen");
  });

  // ---- Game state ----
  var currentLevel = null;
  var itemObjects = [];     // array of item state objects
  var dragging = null;      // currently dragged item state
  var dragStart = null;     // k.vec2 where drag began
  var didDrag = false;      // did the pointer move enough to count as drag
  var placedCount = 0;
  var totalItems = 0;
  var hintTimer = 0;
  var hintActive = false;
  var hintObj = null;       // item state being hinted
  var hintCancel = null;    // cancel handle for hint onUpdate
  var popupActive = false;
  var lidObj = null;        // suitcase lid rect for close animation

  // ---- Start a level ----
  function startLevel(index) {
    currentLevel = levels[index];
    itemObjects = [];
    dragging = null;
    dragStart = null;
    didDrag = false;
    placedCount = 0;
    totalItems = currentLevel.items.length;
    hintTimer = 0;
    hintActive = false;
    hintObj = null;
    popupActive = false;
    lidObj = null;

    // Hide overlays
    hide("item-popup");
    hide("rotate-hint");
    hide("victory-screen");

    // Update HUD
    $("level-indicator").textContent = currentLevel.title;
    $("item-counter").textContent = "\uD83E\uDDF3 0 / " + totalItems;
    show("level-indicator");
    show("item-counter");

    // Clear previous level objects
    k.destroyAll("suitcase-part");
    k.destroyAll("ghost");
    k.destroyAll("item");

    // Draw suitcase
    drawSuitcase(currentLevel.suitcase);

    // Draw ghost silhouettes inside suitcase
    currentLevel.items.forEach(function (itemData) {
      createGhost(itemData);
    });

    // Create draggable items
    currentLevel.items.forEach(function (itemData) {
      createItem(itemData);
    });
  }

  // ---- Draw suitcase ----
  function drawSuitcase(sc) {
    var x = sc.x;
    var y = sc.y;
    var w = sc.w;
    var h = sc.h;
    var hw = w / 2;
    var hh = h / 2;

    // Shadow
    k.add([
      k.rect(w + 16, h + 16, { radius: 22 }),
      k.pos(x, y),
      k.anchor("center"),
      k.color(0, 0, 0),
      k.opacity(0.12),
      k.z(1),
      "suitcase-part",
    ]);

    // Body (vest blue)
    k.add([
      k.rect(w, h, { radius: 18 }),
      k.pos(x, y),
      k.anchor("center"),
      k.color(61, 123, 176),
      k.opacity(1),
      k.z(2),
      "suitcase-part",
    ]);

    // Interior (cream)
    k.add([
      k.rect(w - 40, h - 40, { radius: 12 }),
      k.pos(x, y),
      k.anchor("center"),
      k.color(255, 246, 228),
      k.opacity(1),
      k.z(3),
      "suitcase-part",
    ]);

    // Handle (brown bar on top)
    k.add([
      k.rect(100, 20, { radius: 10 }),
      k.pos(x, y - hh - 10),
      k.anchor("center"),
      k.color(106, 69, 48),
      k.opacity(1),
      k.z(2),
      "suitcase-part",
    ]);

    // Left latch (purple)
    k.add([
      k.rect(22, 34, { radius: 5 }),
      k.pos(x - 60, y),
      k.anchor("center"),
      k.color(130, 80, 180),
      k.opacity(1),
      k.z(4),
      "suitcase-part",
    ]);

    // Right latch (purple)
    k.add([
      k.rect(22, 34, { radius: 5 }),
      k.pos(x + 60, y),
      k.anchor("center"),
      k.color(130, 80, 180),
      k.opacity(1),
      k.z(4),
      "suitcase-part",
    ]);

    // Center seam line (border between lid and body)
    k.add([
      k.rect(w - 8, 4),
      k.pos(x, y - 10),
      k.anchor("center"),
      k.color(90, 155, 212),
      k.opacity(0.5),
      k.z(4),
      "suitcase-part",
    ]);

    // Lid rect — stored for close animation, hidden until suitcase closes
    lidObj = k.add([
      k.rect(w, hh + 18, { radius: [18, 18, 0, 0] }),
      k.pos(x, y - hh - (hh + 18) / 2),
      k.anchor("center"),
      k.color(61, 123, 176),
      k.opacity(0),
      k.z(100),
      k.timer(),
      "suitcase-part",
    ]);
  }

  // ---- Create ghost silhouette ----
  function createGhost(itemData) {
    var ghostObj = k.add([
      k.text(itemData.emoji, { size: itemData.size }),
      k.pos(itemData.slotX, itemData.slotY),
      k.anchor("center"),
      k.opacity(0.18),
      k.z(4),
      k.rotate(itemData.targetAngle || 0),
      "ghost",
      { itemId: itemData.id },
    ]);
    return ghostObj;
  }

  // ---- Create draggable item ----
  function createItem(itemData) {
    var state = {
      id: itemData.id,
      emoji: itemData.emoji,
      label: itemData.label,
      size: itemData.size,
      origX: itemData.startX,
      origY: itemData.startY,
      currentAngle: 0,
      needsRotation: itemData.needsRotation || false,
      targetAngle: itemData.targetAngle || 0,
      placed: false,
      obj: null,
    };

    state.obj = k.add([
      k.text(itemData.emoji, { size: itemData.size }),
      k.pos(itemData.startX, itemData.startY),
      k.anchor("center"),
      k.rotate(0),
      k.opacity(1),
      k.z(10),
      k.area(),
      k.timer(),
      "item",
      { stateRef: state },
    ]);

    itemObjects.push(state);
    return state;
  }

  // ---- Drag mechanics ----
  k.onMousePress(function () {
    if (popupActive) return;

    var mp = k.mousePos();

    // Find the topmost unplaced item under the cursor
    var found = null;
    var foundDist = Infinity;

    for (var i = itemObjects.length - 1; i >= 0; i--) {
      var st = itemObjects[i];
      if (st.placed) continue;
      var d = mp.dist(st.obj.pos);
      var hitRadius = st.size * 0.8;
      if (d < hitRadius && d < foundDist) {
        found = st;
        foundDist = d;
      }
    }

    if (found) {
      dragging = found;
      dragStart = k.vec2(mp.x, mp.y);
      didDrag = false;
      audioManager.pickup();
      // Bring to front
      dragging.obj.z = 20;
    }
  });

  k.onUpdate(function () {
    // Drag update
    if (dragging) {
      var mp = k.mousePos();
      var dist = mp.dist(dragStart);
      if (dist > 10) {
        didDrag = true;
      }
      if (didDrag) {
        dragging.obj.pos.x = mp.x;
        dragging.obj.pos.y = mp.y;
      }
    }

    // Hint timer: advance only when not dragging and game is active
    if (!dragging && !popupActive && placedCount < totalItems) {
      hintTimer += k.dt();
      if (hintTimer >= settings.hintDelay && !hintActive) {
        activateHint();
      }
    }
  });

  k.onMouseRelease(function () {
    if (!dragging) return;

    var st = dragging;
    dragging = null;

    if (!didDrag) {
      // Tap — rotate if allowed
      if (currentLevel.allowRotation) {
        st.currentAngle = (st.currentAngle + 90) % 360;
        st.obj.angle = st.currentAngle;
        audioManager.rotate();
      }
      st.obj.z = 10;
      return;
    }

    // Dragged — try to snap
    trySnap(st);
  });

  // ---- Try snapping item to its slot ----
  function trySnap(st) {
    var itemPos = st.obj.pos;
    var dist = itemPos.dist(k.vec2(getSlotX(st.id), getSlotY(st.id)));

    if (dist <= currentLevel.snapDistance) {
      // Check rotation requirement
      if (st.needsRotation && !anglesMatch(st.currentAngle, st.targetAngle)) {
        // Wrong angle — show hint and bounce back
        showRotateHint();
        audioManager.wrong();
        bounceBack(st);
        return;
      }

      // Snap!
      snapToSlot(st);
    } else {
      // Too far — bounce back
      audioManager.wrong();
      bounceBack(st);
    }
  }

  function getSlotX(itemId) {
    for (var i = 0; i < currentLevel.items.length; i++) {
      if (currentLevel.items[i].id === itemId) return currentLevel.items[i].slotX;
    }
    return 0;
  }

  function getSlotY(itemId) {
    for (var i = 0; i < currentLevel.items.length; i++) {
      if (currentLevel.items[i].id === itemId) return currentLevel.items[i].slotY;
    }
    return 0;
  }

  function anglesMatch(a, b) {
    return ((a % 360) + 360) % 360 === ((b % 360) + 360) % 360;
  }

  // ---- Snap item into its slot ----
  function snapToSlot(st) {
    st.placed = true;
    st.obj.z = 6;

    // Tween to slot position
    var slotX = getSlotX(st.id);
    var slotY = getSlotY(st.id);
    st.obj.tween(
      st.obj.pos,
      k.vec2(slotX, slotY),
      0.25,
      function (v) { st.obj.pos = v; },
      k.easings.easeOutBack
    );

    // Set final rotation
    st.obj.angle = st.targetAngle;

    // Fade ghost
    var ghosts = k.get("ghost");
    for (var i = 0; i < ghosts.length; i++) {
      if (ghosts[i].itemId === st.id) {
        ghosts[i].opacity = 0;
        break;
      }
    }

    audioManager.snap();

    placedCount++;
    $("item-counter").textContent = "\uD83E\uDDF3 " + placedCount + " / " + totalItems;

    // Reset hint timer
    hintTimer = 0;
    deactivateHint();

    // Show item popup
    showItemPopup(st);
  }

  // ---- Bounce item back to origin ----
  function bounceBack(st) {
    st.obj.z = 10;
    st.obj.tween(
      st.obj.pos,
      k.vec2(st.origX, st.origY),
      0.5,
      function (v) { st.obj.pos = v; },
      k.easings.easeOutBack
    );
  }

  // ---- Show item placement popup ----
  function showItemPopup(st) {
    popupActive = true;

    $("popup-emoji").textContent = st.emoji;
    $("popup-label").textContent = "\u00a1" + st.label + "!";

    var poseIdx = Math.floor(Math.random() * 6) + 1;
    $("popup-otto").src = "/assets/game/otto/otto-celebrate-" + poseIdx + ".png";

    show("item-popup");

    setTimeout(function () {
      hide("item-popup");
      popupActive = false;

      // Check if all items placed
      if (placedCount >= totalItems) {
        onAllItemsPlaced();
      }
    }, settings.popupDuration);
  }

  // ---- Show rotate hint ----
  function showRotateHint() {
    show("rotate-hint");
    setTimeout(function () {
      hide("rotate-hint");
    }, 2000);
  }

  // ---- Hint system ----
  function activateHint() {
    // Find first unplaced item
    for (var i = 0; i < itemObjects.length; i++) {
      if (!itemObjects[i].placed) {
        hintObj = itemObjects[i];
        break;
      }
    }
    if (!hintObj) return;
    hintActive = true;

    // Pulse scale oscillation — store cancel handle
    hintCancel = hintObj.obj.onUpdate(function () {
      if (!hintActive || hintObj.placed) return;
      var scale = 1 + Math.sin(k.time() * 5) * 0.12;
      hintObj.obj.scale = k.vec2(scale, scale);
    });
  }

  function deactivateHint() {
    if (hintCancel) {
      hintCancel();
      hintCancel = null;
    }
    if (hintObj && hintObj.obj) {
      hintObj.obj.scale = k.vec2(1, 1);
    }
    hintActive = false;
    hintObj = null;
  }

  // ---- All items placed — close suitcase ----
  function onAllItemsPlaced() {
    audioManager.celebrate();
    hide("rotate-hint");

    // Animate lid closing: make visible and tween down
    if (lidObj) {
      var sc = currentLevel.suitcase;
      var startY = sc.y - sc.h / 2 - (sc.h / 2 + 18) / 2;
      var closedY = sc.y;
      lidObj.opacity = 1;
      lidObj.pos = k.vec2(sc.x, startY);
      lidObj.tween(
        k.vec2(sc.x, startY),
        k.vec2(sc.x, closedY),
        settings.closeDuration / 1000,
        function (v) { lidObj.pos = v; },
        k.easings.easeInQuad
      );
    }

    setTimeout(function () {
      audioManager.suitcaseClose();
    }, settings.closeDuration * 0.6);

    setTimeout(function () {
      showVictory();
    }, settings.closeDuration + 400);
  }

  // ---- Victory screen ----
  function showVictory() {
    audioManager.victory();
    hide("item-counter");
    hide("level-indicator");

    // Populate victory items row
    var container = $("victory-items");
    container.innerHTML = "";
    currentLevel.items.forEach(function (itemData, idx) {
      var div = document.createElement("div");
      div.className = "victory-item";
      div.style.animationDelay = (idx * 0.08) + "s";
      div.textContent = itemData.emoji;
      container.appendChild(div);
    });

    var poseIdx = Math.floor(Math.random() * 6) + 1;
    $("victory-otto").src = "/assets/game/otto/otto-celebrate-" + poseIdx + ".png";

    show("victory-screen");
    spawnConfetti($("victory-screen"));
  }

  // ---- Confetti spawner ----
  function spawnConfetti(parent) {
    var colors = ["#e26a73", "#ffd76b", "#6bbf8a", "#5a9bd4", "#ffb347", "#c79ee0"];
    for (var ci = 0; ci < 40; ci++) {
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
