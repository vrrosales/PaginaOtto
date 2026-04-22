// config.js — Level data for "Empaca la Maleta"
// Each level: suitcase dimensions, items with positions, difficulty settings

var GAME_CONFIG = {
  levels: [
    {
      id: 1,
      title: "Nivel 1",
      age: "2\u20133 a\u00f1os",
      allowRotation: false,
      snapDistance: 120,
      suitcase: { x: 1320, y: 480, w: 650, h: 500 },
      items: [
        { id: "guitarra", emoji: "\uD83C\uDFB8", label: "Guitarra", size: 80, startX: 250, startY: 320, slotX: 1140, slotY: 380 },
        { id: "dulces",   emoji: "\uD83C\uDF6C", label: "Dulces",   size: 72, startX: 480, startY: 550, slotX: 1400, slotY: 360 },
        { id: "dibujo",   emoji: "\uD83D\uDDBC\uFE0F", label: "Dibujo de mam\u00e1", size: 76, startX: 300, startY: 740, slotX: 1280, slotY: 580 },
      ]
    },
    {
      id: 2,
      title: "Nivel 2",
      age: "4\u20135 a\u00f1os",
      allowRotation: true,
      snapDistance: 100,
      suitcase: { x: 1320, y: 480, w: 580, h: 460 },
      items: [
        { id: "guitarra", emoji: "\uD83C\uDFB8", label: "Guitarra",   size: 72, startX: 180, startY: 260, slotX: 1120, slotY: 340 },
        { id: "dulces",   emoji: "\uD83C\uDF6C", label: "Dulces",     size: 64, startX: 420, startY: 400, slotX: 1380, slotY: 320 },
        { id: "dibujo",   emoji: "\uD83D\uDDBC\uFE0F", label: "Dibujo de mam\u00e1", size: 68, startX: 300, startY: 650, slotX: 1250, slotY: 560 },
        { id: "libro",    emoji: "\uD83D\uDCD6", label: "Librito",    size: 66, startX: 520, startY: 260, slotX: 1460, slotY: 500 },
        { id: "osito",    emoji: "\uD83E\uDDF8", label: "Osito",      size: 70, startX: 160, startY: 520, slotX: 1180, slotY: 540 },
      ]
    },
    {
      id: 3,
      title: "Nivel 3",
      age: "5\u20136 a\u00f1os",
      allowRotation: true,
      snapDistance: 80,
      suitcase: { x: 1320, y: 480, w: 520, h: 430 },
      items: [
        { id: "guitarra", emoji: "\uD83C\uDFB8", label: "Guitarra", size: 64, startX: 150, startY: 200, slotX: 1130, slotY: 340, needsRotation: false, targetAngle: 0 },
        { id: "dulces",   emoji: "\uD83C\uDF6C", label: "Dulces",   size: 56, startX: 380, startY: 350, slotX: 1340, slotY: 310, needsRotation: false, targetAngle: 0 },
        { id: "dibujo",   emoji: "\uD83D\uDDBC\uFE0F", label: "Dibujo de mam\u00e1", size: 60, startX: 520, startY: 200, slotX: 1470, slotY: 360, needsRotation: true, targetAngle: 90 },
        { id: "libro",    emoji: "\uD83D\uDCD6", label: "Librito",  size: 58, startX: 250, startY: 560, slotX: 1200, slotY: 540, needsRotation: false, targetAngle: 0 },
        { id: "osito",    emoji: "\uD83E\uDDF8", label: "Osito",    size: 62, startX: 460, startY: 720, slotX: 1420, slotY: 560, needsRotation: false, targetAngle: 0 },
        { id: "colores",  emoji: "\uD83C\uDFA8", label: "Colores",  size: 56, startX: 140, startY: 720, slotX: 1140, slotY: 460, needsRotation: true, targetAngle: 90 },
        { id: "medias",   emoji: "\uD83E\uDDE6", label: "Medias",   size: 54, startX: 560, startY: 500, slotX: 1480, slotY: 470, needsRotation: false, targetAngle: 0 },
      ]
    },
  ],

  ottoPoses: [
    "/assets/game/otto/otto-celebrate-1.png",
    "/assets/game/otto/otto-celebrate-2.png",
    "/assets/game/otto/otto-celebrate-3.png",
    "/assets/game/otto/otto-celebrate-4.png",
    "/assets/game/otto/otto-celebrate-5.png",
    "/assets/game/otto/otto-celebrate-6.png",
  ],

  settings: {
    popupDuration: 2000,
    hintDelay: 30,
    closeDuration: 1000,
  },
};
