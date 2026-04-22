// config.js — Scene data for "Cuenta con Otto"
// Each scene: background, question, items with positions, correct answer

var GAME_CONFIG = {
  scenes: [
    {
      id: 1,
      name: "El aeropuerto",
      background: "/assets/game/scenes/scene-01",
      question: "¿Cuántas maletas ves?",
      answer: 3,
      emoji: "🧳",
      items: [
        { x: 25, y: 60 },
        { x: 55, y: 72 },
        { x: 78, y: 58 },
      ]
    },
    {
      id: 2,
      name: "Caracas",
      background: "/assets/game/scenes/scene-02",
      question: "¿Cuántas flores ves?",
      answer: 4,
      emoji: "🌸",
      items: [
        { x: 15, y: 45 },
        { x: 38, y: 62 },
        { x: 65, y: 38 },
        { x: 82, y: 55 },
      ]
    },
    {
      id: 3,
      name: "Los Roques",
      background: "/assets/game/scenes/scene-03",
      question: "¿Cuántas estrellas de mar ves?",
      answer: 5,
      emoji: "⭐",
      items: [
        { x: 12, y: 78 },
        { x: 30, y: 82 },
        { x: 50, y: 75 },
        { x: 68, y: 80 },
        { x: 85, y: 72 },
      ]
    },
    {
      id: 4,
      name: "Médanos de Coro",
      background: "/assets/game/scenes/scene-04",
      question: "¿Cuántos cactus ves?",
      answer: 2,
      emoji: "🌵",
      items: [
        { x: 35, y: 55 },
        { x: 72, y: 48 },
      ]
    },
    {
      id: 5,
      name: "Lago de Maracaibo",
      background: "/assets/game/scenes/scene-05",
      question: "¿Cuántas nubes ves?",
      answer: 6,
      emoji: "☁️",
      items: [
        { x: 10, y: 15 },
        { x: 28, y: 22 },
        { x: 48, y: 10 },
        { x: 65, y: 18 },
        { x: 80, y: 12 },
        { x: 90, y: 25 },
      ]
    },
    {
      id: 6,
      name: "Mérida",
      background: "/assets/game/scenes/scene-06",
      question: "¿Cuántos pájaros ves?",
      answer: 7,
      emoji: "🐦",
      items: [
        { x: 10, y: 20 },
        { x: 25, y: 15 },
        { x: 40, y: 25 },
        { x: 55, y: 12 },
        { x: 68, y: 22 },
        { x: 80, y: 18 },
        { x: 90, y: 28 },
      ]
    },
    {
      id: 7,
      name: "Los Llanos",
      background: "/assets/game/scenes/scene-07",
      question: "¿Cuántas mariposas ves?",
      answer: 8,
      emoji: "🦋",
      items: [
        { x: 8, y: 35 },
        { x: 22, y: 28 },
        { x: 35, y: 42 },
        { x: 48, y: 30 },
        { x: 58, y: 45 },
        { x: 70, y: 32 },
        { x: 82, y: 40 },
        { x: 92, y: 35 },
      ]
    },
    {
      id: 8,
      name: "Canaima",
      background: "/assets/game/scenes/scene-08",
      question: "¿Cuántas ranas ves?",
      answer: 1,
      emoji: "🐸",
      items: [
        { x: 45, y: 70 },
      ]
    },
    {
      id: 9,
      name: "Delta Amacuro",
      background: "/assets/game/scenes/scene-09",
      question: "¿Cuántos peces ves?",
      answer: 9,
      emoji: "🐟",
      items: [
        { x: 8, y: 65 },
        { x: 18, y: 72 },
        { x: 30, y: 60 },
        { x: 42, y: 75 },
        { x: 52, y: 62 },
        { x: 62, y: 70 },
        { x: 72, y: 58 },
        { x: 82, y: 68 },
        { x: 90, y: 65 },
      ]
    },
    {
      id: 10,
      name: "De vuelta a casa",
      background: "/assets/game/scenes/scene-10",
      question: "¿Cuántos corazones ves?",
      answer: 10,
      emoji: "❤️",
      items: [
        { x: 8, y: 20 },
        { x: 20, y: 40 },
        { x: 30, y: 15 },
        { x: 42, y: 55 },
        { x: 52, y: 25 },
        { x: 60, y: 45 },
        { x: 70, y: 18 },
        { x: 78, y: 60 },
        { x: 85, y: 30 },
        { x: 92, y: 50 },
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
    itemSize: 48,
    itemBobSpeed: 1.5,
    itemBobRange: 6,
    popupDuration: 2200,
    celebrationDuration: 2800,
  },
};
