// config.js — Level data for "La Maleta de Formas"
// Each level: shapes with type, name, color, slot positions in suitcase

var GAME_CONFIG = {
  levels: [
    {
      id: 1,
      name: "Nivel 1",
      description: "3 formas b\u00e1sicas",
      ageRange: "2\u20133 a\u00f1os",
      shapes: [
        { type: "circle", name: "C\u00edrculo", color: [226, 106, 115], colorName: "rojo" },
        { type: "square", name: "Cuadrado", color: [90, 155, 212], colorName: "azul" },
        { type: "triangle", name: "Tri\u00e1ngulo", color: [107, 191, 138], colorName: "verde" },
      ],
      slotPositions: [
        { x: 50, y: 30 },
        { x: 25, y: 72 },
        { x: 75, y: 72 },
      ],
      shapeSize: 90,
      snapDistance: 110,
      matchColor: false,
    },
    {
      id: 2,
      name: "Nivel 2",
      description: "6 formas",
      ageRange: "4\u20135 a\u00f1os",
      shapes: [
        { type: "circle", name: "C\u00edrculo", color: [226, 106, 115], colorName: "rojo" },
        { type: "square", name: "Cuadrado", color: [90, 155, 212], colorName: "azul" },
        { type: "triangle", name: "Tri\u00e1ngulo", color: [107, 191, 138], colorName: "verde" },
        { type: "star", name: "Estrella", color: [255, 215, 107], colorName: "amarillo" },
        { type: "heart", name: "Coraz\u00f3n", color: [199, 158, 224], colorName: "morado" },
        { type: "rectangle", name: "Rect\u00e1ngulo", color: [255, 179, 71], colorName: "naranja" },
      ],
      slotPositions: [
        { x: 22, y: 28 },
        { x: 50, y: 28 },
        { x: 78, y: 28 },
        { x: 22, y: 72 },
        { x: 50, y: 72 },
        { x: 78, y: 72 },
      ],
      shapeSize: 72,
      snapDistance: 95,
      matchColor: false,
    },
    {
      id: 3,
      name: "Nivel 3",
      description: "Formas y colores",
      ageRange: "5\u20136 a\u00f1os",
      shapes: [
        { type: "circle", name: "C\u00edrculo rojo", color: [226, 106, 115], colorName: "rojo" },
        { type: "circle", name: "C\u00edrculo azul", color: [90, 155, 212], colorName: "azul" },
        { type: "square", name: "Cuadrado verde", color: [107, 191, 138], colorName: "verde" },
        { type: "square", name: "Cuadrado amarillo", color: [255, 215, 107], colorName: "amarillo" },
        { type: "triangle", name: "Tri\u00e1ngulo naranja", color: [255, 179, 71], colorName: "naranja" },
        { type: "triangle", name: "Tri\u00e1ngulo morado", color: [199, 158, 224], colorName: "morado" },
      ],
      slotPositions: [
        { x: 22, y: 28 },
        { x: 50, y: 28 },
        { x: 78, y: 28 },
        { x: 22, y: 72 },
        { x: 50, y: 72 },
        { x: 78, y: 72 },
      ],
      shapeSize: 68,
      snapDistance: 90,
      matchColor: true,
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
    celebrationDuration: 3000,
    shapeNameDuration: 1400,
    hintDelay: 30,
  },
};
