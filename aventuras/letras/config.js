// config.js — Letter positions, words, and scene configuration
// Loaded before game.js as a plain <script>

var GAME_CONFIG = {
  scenes: [
    {
      id: 1,
      name: "El aeropuerto",
      location: "Venezuela",
      background: "/assets/game/scenes/scene-01",
      intro: true,
      letters: []
    },
    {
      id: 2,
      name: "Caracas",
      location: "Caracas",
      background: "/assets/game/scenes/scene-02",
      letters: [
        { letter: "A", x: 48, y: 55, word: "Abeja",       emoji: "\uD83D\uDC1D" },
        { letter: "B", x: 72, y: 50, word: "Ballena",     emoji: "\uD83D\uDC0B" },
        { letter: "C", x: 16, y: 48, word: "Casa",        emoji: "\uD83C\uDFE0" },
      ]
    },
    {
      id: 3,
      name: "Los Roques",
      location: "Los Roques",
      background: "/assets/game/scenes/scene-03",
      letters: [
        { letter: "D", x: 12, y: 72, word: "Dinosaurio",  emoji: "\uD83E\uDD95" },
        { letter: "E", x: 40, y: 52, word: "Estrella",    emoji: "\u2B50" },
        { letter: "F", x: 58, y: 45, word: "Flor",        emoji: "\uD83C\uDF38" },
      ]
    },
    {
      id: 4,
      name: "M\u00e9danos de Coro",
      location: "M\u00e9danos de Coro",
      background: "/assets/game/scenes/scene-04",
      letters: [
        { letter: "G", x: 10, y: 82, word: "Gato",        emoji: "\uD83D\uDC31" },
        { letter: "H", x: 62, y: 68, word: "Helado",      emoji: "\uD83C\uDF66" },
        { letter: "I", x: 88, y: 65, word: "Iguana",      emoji: "\uD83E\uDD8E" },
      ]
    },
    {
      id: 5,
      name: "Lago de Maracaibo",
      location: "Lago de Maracaibo",
      background: "/assets/game/scenes/scene-05",
      letters: [
        { letter: "J", x: 55, y: 58, word: "Jirafa",      emoji: "\uD83E\uDD92" },
        { letter: "K", x: 62, y: 62, word: "Koala",       emoji: "\uD83D\uDC28" },
        { letter: "L", x: 72, y: 35, word: "Le\u00f3n",   emoji: "\uD83E\uDD81" },
      ]
    },
    {
      id: 6,
      name: "M\u00e9rida",
      location: "M\u00e9rida",
      background: "/assets/game/scenes/scene-06",
      letters: [
        { letter: "M", x: 22, y: 68, word: "Mariposa",    emoji: "\uD83E\uDD8B" },
        { letter: "N", x: 50, y: 48, word: "Nube",        emoji: "\u2601\uFE0F" },
        { letter: "\u00d1", x: 45, y: 55, word: "\u00d1and\u00fa", emoji: "\uD83E\uDDA4" },
      ]
    },
    {
      id: 7,
      name: "Los Llanos",
      location: "Llanos Venezolanos",
      background: "/assets/game/scenes/scene-07",
      letters: [
        { letter: "O", x: 65, y: 62, word: "Oso",         emoji: "\uD83D\uDC3B" },
        { letter: "P", x: 80, y: 52, word: "P\u00e1jaro", emoji: "\uD83D\uDC26" },
        { letter: "Q", x: 42, y: 62, word: "Queso",       emoji: "\uD83E\uDDC0" },
      ]
    },
    {
      id: 8,
      name: "Canaima",
      location: "Canaima",
      background: "/assets/game/scenes/scene-08",
      letters: [
        { letter: "R", x: 22, y: 72, word: "Rana",        emoji: "\uD83D\uDC38" },
        { letter: "S", x: 75, y: 35, word: "Sol",         emoji: "\u2600\uFE0F" },
        { letter: "T", x: 68, y: 75, word: "Tortuga",     emoji: "\uD83D\uDC22" },
      ]
    },
    {
      id: 9,
      name: "Delta Amacuro",
      location: "Delta Amacuro",
      background: "/assets/game/scenes/scene-09",
      letters: [
        { letter: "U", x: 15, y: 65, word: "Uva",         emoji: "\uD83C\uDF47" },
        { letter: "V", x: 38, y: 72, word: "Vaca",        emoji: "\uD83D\uDC04" },
        { letter: "W", x: 52, y: 55, word: "Waffle",      emoji: "\uD83E\uDDC7" },
      ]
    },
    {
      id: 10,
      name: "De vuelta a casa",
      location: "Venezuela",
      background: "/assets/game/scenes/scene-10",
      letters: [
        { letter: "X", x: 25, y: 68, word: "Xil\u00f3fono", emoji: "\uD83C\uDFB5" },
        { letter: "Y", x: 45, y: 75, word: "Yogur",       emoji: "\uD83E\uDD5B" },
        { letter: "Z", x: 62, y: 72, word: "Zapato",      emoji: "\uD83D\uDC5F" },
      ]
    },
  ],

  // Otto celebration poses (randomly chosen on letter found)
  ottoPoses: [
    "/assets/game/otto/otto-celebrate-1",
    "/assets/game/otto/otto-celebrate-2",
    "/assets/game/otto/otto-celebrate-3",
    "/assets/game/otto/otto-celebrate-4",
    "/assets/game/otto/otto-celebrate-5",
    "/assets/game/otto/otto-celebrate-6",
  ],

  settings: {
    letterSize: 72,
    letterOpacityHidden: 0.40,
    letterOpacityFound: 1.0,
    popupDuration: 2500,
    celebrationDuration: 3000,
    tapTargetPadding: 20,
  },
};
