// config.js — Animal and habitat data for "Animales de Venezuela"
// Loaded before game.js as a plain <script>

var GAME_CONFIG = {
  habitats: [
    { id: "playa",   name: "Playa",    background: "/assets/game/scenes/scene-03", emoji: "\uD83C\uDFD6\uFE0F", sceneName: "Los Roques" },
    { id: "montana", name: "Monta\u00f1as", background: "/assets/game/scenes/scene-06", emoji: "\u26F0\uFE0F",     sceneName: "M\u00e9rida" },
    { id: "selva",   name: "Selva",    background: "/assets/game/scenes/scene-08", emoji: "\uD83C\uDF3F",       sceneName: "Canaima" },
    { id: "llanos",  name: "Llanos",   background: "/assets/game/scenes/scene-07", emoji: "\uD83C\uDF3E",       sceneName: "Los Llanos" },
    { id: "rio",     name: "R\u00edo", background: "/assets/game/scenes/scene-09", emoji: "\uD83C\uDFDE\uFE0F", sceneName: "Delta Amacuro" },
  ],

  animals: [
    {
      name: "Oso Frontino",
      emoji: "\uD83D\uDC3B",
      habitat: "montana",
      fact: "El oso frontino es el \u00fanico oso de Sudam\u00e9rica. \u00a1Vive en los Andes venezolanos!",
      hint: "Vive donde hace fr\u00edo y hay monta\u00f1as altas",
    },
    {
      name: "Guacamaya",
      emoji: "\uD83E\uDD9C",
      habitat: "selva",
      fact: "La guacamaya tiene plumas de muchos colores. \u00a1Le encanta volar en grupo y es muy ruidosa!",
      hint: "Esta ave colorida vive entre muchos \u00e1rboles grandes",
    },
    {
      name: "Tonina",
      emoji: "\uD83D\uDC2C",
      habitat: "rio",
      fact: "La tonina es un delf\u00edn rosado que vive en los r\u00edos. \u00a1Es muy juguetona y curiosa!",
      hint: "Este animal nada en aguas dulces entre la vegetaci\u00f3n",
    },
    {
      name: "Chig\u00fcire",
      emoji: "\uD83E\uDDAB",
      habitat: "llanos",
      fact: "El chig\u00fcire es el roedor m\u00e1s grande del mundo. \u00a1Le encanta nadar y comer pasto!",
      hint: "Este animal grande vive en praderas planas con mucha hierba",
    },
    {
      name: "Cunaguaro",
      emoji: "\uD83D\uDC06",
      habitat: "selva",
      fact: "El cunaguaro es un felino con manchas muy bonitas. \u00a1Es sigiloso y caza de noche!",
      hint: "Este felino silencioso se esconde entre los \u00e1rboles",
    },
    {
      name: "C\u00f3ndor",
      emoji: "\uD83E\uDD85",
      habitat: "montana",
      fact: "El c\u00f3ndor andino tiene las alas m\u00e1s grandes. \u00a1Puede volar muy alto sobre las monta\u00f1as!",
      hint: "Esta ave enorme vuela sobre las cumbres m\u00e1s altas",
    },
    {
      name: "Morrocoy",
      emoji: "\uD83D\uDC22",
      habitat: "llanos",
      fact: "El morrocoy es una tortuga terrestre. \u00a1Lleva su casa a cuestas y camina muy despacio!",
      hint: "Esta tortuga tranquila camina despacio por la hierba",
    },
    {
      name: "Anaconda",
      emoji: "\uD83D\uDC0D",
      habitat: "rio",
      fact: "La anaconda es una de las serpientes m\u00e1s grandes del mundo. \u00a1Vive cerca del agua!",
      hint: "Esta serpiente enorme se esconde cerca del agua",
    },
    {
      name: "Tuc\u00e1n",
      emoji: "\uD83D\uDC26",
      habitat: "selva",
      fact: "El tuc\u00e1n tiene un pico enorme y colorido. \u00a1Lo usa para alcanzar frutas en los \u00e1rboles!",
      hint: "Esta ave de pico grande vive en bosques tropicales",
    },
    {
      name: "Delf\u00edn",
      emoji: "\uD83D\uDC2C",
      habitat: "playa",
      fact: "Los delfines son muy inteligentes y juguetones. \u00a1Les encanta saltar fuera del agua!",
      hint: "Este animal juguet\u00f3n nada en el mar cerca de la costa",
    },
  ],

  ottoPoses: [
    "/assets/game/otto/otto-celebrate-1",
    "/assets/game/otto/otto-celebrate-2",
    "/assets/game/otto/otto-celebrate-3",
    "/assets/game/otto/otto-celebrate-4",
    "/assets/game/otto/otto-celebrate-5",
    "/assets/game/otto/otto-celebrate-6",
  ],

  settings: {
    factDuration: 3500,
    celebrationDuration: 2800,
    hintsAfterWrong: 2,
  },
};
