// config.js — Story panel data for "El Cuento de Otto"
// Loaded before game.js as a plain <script>

var GAME_CONFIG = {
  panels: [
    {
      id: 1,
      title: "Hab\u00eda una vez un perezoso\u2026",
      chapter: "Cap\u00edtulo 1",
      text: "Otto viv\u00eda en lo alto de un \u00e1rbol muy antiguo, donde el sol entraba entre las hojas como gotitas de miel.",
      thumb: "/assets/game/spreads/spread-1-2-thumb.jpg",
      image: "/assets/game/spreads/spread-1-2.jpg",
      emoji: "\uD83C\uDF33",
    },
    {
      id: 2,
      title: "Un d\u00eda sinti\u00f3 algo nuevo\u2026",
      chapter: "Cap\u00edtulo 2",
      text: "Era una cosquilla en la tripa. Otto la reconoci\u00f3 enseguida: eran ganas de aventura.",
      thumb: "/assets/game/spreads/spread-2-3-thumb.jpg",
      image: "/assets/game/spreads/spread-2-3.jpg",
      emoji: "\u2728",
    },
    {
      id: 3,
      title: "Prepar\u00f3 su maleta con cuidado",
      chapter: "Cap\u00edtulo 3",
      text: "Meti\u00f3 una guitarra peque\u00f1a, tres caramelos y un dibujo que le hab\u00eda hecho su mam\u00e1.",
      thumb: "/assets/game/spreads/spread-4-5-thumb.jpg",
      image: "/assets/game/spreads/spread-4-5.jpg",
      emoji: "\uD83E\uDDF3",
    },
    {
      id: 4,
      title: "Sali\u00f3 a caminar despacito",
      chapter: "Cap\u00edtulo 4",
      text: "Los perezosos no tienen prisa. Cada hoja, cada piedra, cada nube merec\u00eda mirarse con calma.",
      thumb: "/assets/game/spreads/spread-6-7-thumb.jpg",
      image: "/assets/game/spreads/spread-6-7.jpg",
      emoji: "\uD83C\uDF3F",
    },
    {
      id: 5,
      title: "Encontr\u00f3 un amigo con alas",
      chapter: "Cap\u00edtulo 5",
      text: "Un colibr\u00ed bajito y colorido se par\u00f3 en su nariz. \u2014\u00bfA d\u00f3nde vas, amigo perezoso? \u2014le pregunt\u00f3.",
      thumb: "/assets/game/spreads/spread-8-9-thumb.jpg",
      image: "/assets/game/spreads/spread-8-9.jpg",
      emoji: "\uD83D\uDC26",
    },
    {
      id: 6,
      title: "Cantaron juntos bajo la luna",
      chapter: "Cap\u00edtulo 6",
      text: "Otto sac\u00f3 su guitarra peque\u00f1ita. La noche se llen\u00f3 de estrellas y de canciones lentas.",
      thumb: "/assets/game/spreads/spread-10-11-thumb.jpg",
      image: "/assets/game/spreads/spread-10-11.jpg",
      emoji: "\uD83C\uDF19",
    },
    {
      id: 7,
      title: "Aprendi\u00f3 que viajar es so\u00f1ar",
      chapter: "Cap\u00edtulo 7",
      text: "No hacen falta alas ni barcos. A veces basta con abrir la maleta del coraz\u00f3n.",
      thumb: "/assets/game/spreads/spread-12-13-thumb.jpg",
      image: "/assets/game/spreads/spread-12-13.jpg",
      emoji: "\uD83D\uDCAD",
    },
    {
      id: 8,
      title: "Y volvi\u00f3 a casa con el coraz\u00f3n lleno",
      chapter: "Final",
      text: "Otto regres\u00f3 al \u00e1rbol de siempre. Pero ya nada era igual: su maleta peque\u00f1a ahora guardaba un mundo enorme.",
      thumb: "/assets/game/spreads/spread-14-15-thumb.jpg",
      image: "/assets/game/spreads/spread-14-15.jpg",
      emoji: "\uD83C\uDFE0",
    },
  ],

  // Easy mode uses panels 1, 3, 5, 8 (beginning, preparation, friend, ending)
  easyPanelIds: [1, 3, 5, 8],

  ottoPoses: [
    "/assets/game/otto/otto-celebrate-1",
    "/assets/game/otto/otto-celebrate-2",
    "/assets/game/otto/otto-celebrate-3",
    "/assets/game/otto/otto-celebrate-4",
    "/assets/game/otto/otto-celebrate-5",
    "/assets/game/otto/otto-celebrate-6",
  ],

  settings: {
    playbackInterval: 5000,
    celebrationDuration: 3000,
    lockGlowDuration: 600,
  },
};
