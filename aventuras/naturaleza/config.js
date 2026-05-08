// config.js — Scene hotspots, nature facts, and badge configuration
// Loaded before game.js as a plain <script>

var GAME_CONFIG = {
  scenes: [
    {
      id: 1,
      name: "El aeropuerto",
      location: "Venezuela",
      background: "/assets/game/scenes/scene-01",
      hotspots: [
        {
          id: "airport-clouds",
          x: 30, y: 20,
          name: "Las nubes",
          emoji: "\u2601\uFE0F",
          category: "clima",
          fact: "Las nubes viajan por el cielo como Otto viaja por Venezuela. \u00a1Se mueven con el viento!"
        },
        {
          id: "airport-sun",
          x: 78, y: 15,
          name: "El sol tropical",
          emoji: "\u2600\uFE0F",
          category: "clima",
          fact: "En Venezuela hace mucho sol casi todo el a\u00f1o. \u00a1El sol nos da calor y luz para crecer!"
        },
        {
          id: "airport-trees",
          x: 18, y: 65,
          name: "Los \u00e1rboles",
          emoji: "\uD83C\uDF33",
          category: "planta",
          fact: "Los \u00e1rboles dan sombra fresquita y aire limpio. Sus hojas son verdes gracias a la clorofila."
        }
      ]
    },
    {
      id: 2,
      name: "Caracas",
      location: "Caracas",
      background: "/assets/game/scenes/scene-02",
      hotspots: [
        {
          id: "caracas-avila",
          x: 35, y: 25,
          name: "El \u00c1vila",
          emoji: "\uD83C\uDFD4\uFE0F",
          category: "lugar",
          fact: "Esta monta\u00f1a se llama Waraira Repano. \u00a1Protege a Caracas como un gran guardi\u00e1n verde!"
        },
        {
          id: "caracas-turpial",
          x: 72, y: 38,
          name: "El turpial",
          emoji: "\uD83D\uDC26",
          category: "animal",
          fact: "El turpial es el ave nacional de Venezuela. Tiene plumas amarillas y negras muy bonitas."
        },
        {
          id: "caracas-araguaney",
          x: 22, y: 70,
          name: "El araguaney",
          emoji: "\uD83C\uDF3C",
          category: "planta",
          fact: "El araguaney es el \u00e1rbol nacional. En mayo se llena de flores amarillas como el sol."
        },
        {
          id: "caracas-mariposas",
          x: 55, y: 52,
          name: "Las mariposas",
          emoji: "\uD83E\uDD8B",
          category: "animal",
          fact: "En Caracas viven muchas mariposas de colores. \u00a1Les encanta visitar las flores del jard\u00edn!"
        }
      ]
    },
    {
      id: 3,
      name: "Los Roques",
      location: "Los Roques",
      background: "/assets/game/scenes/scene-03",
      hotspots: [
        {
          id: "roques-coral",
          x: 45, y: 78,
          name: "El arrecife de coral",
          emoji: "\uD83E\uDEB8",
          category: "ecosistema",
          fact: "Los corales parecen plantas, \u00a1pero son animalitos! Muchos peces de colores viven entre ellos."
        },
        {
          id: "roques-tortuga",
          x: 70, y: 60,
          name: "La tortuga marina",
          emoji: "\uD83D\uDC22",
          category: "animal",
          fact: "Las tortugas marinas nadan en el mar de Los Roques. \u00a1Pueden vivir m\u00e1s de 100 a\u00f1os!"
        },
        {
          id: "roques-pelicano",
          x: 25, y: 28,
          name: "El pel\u00edcano",
          emoji: "\uD83E\uDDA4",
          category: "animal",
          fact: "Los pel\u00edcanos tienen un pico grande con una bolsa. \u00a1La usan para atrapar peces del mar!"
        },
        {
          id: "roques-agua",
          x: 50, y: 45,
          name: "El agua turquesa",
          emoji: "\uD83C\uDF0A",
          category: "ecosistema",
          fact: "El mar de Los Roques es azul turquesa porque la arena es blanca y el agua es muy clarita."
        }
      ]
    },
    {
      id: 4,
      name: "M\u00e9danos de Coro",
      location: "M\u00e9danos de Coro",
      background: "/assets/game/scenes/scene-04",
      hotspots: [
        {
          id: "coro-dunas",
          x: 60, y: 50,
          name: "Las dunas de arena",
          emoji: "\uD83C\uDFDC\uFE0F",
          category: "lugar",
          fact: "Los m\u00e9danos son monta\u00f1as de arena que el viento mueve. \u00a1Cambian de forma cada d\u00eda!"
        },
        {
          id: "coro-cardon",
          x: 20, y: 55,
          name: "El card\u00f3n",
          emoji: "\uD83C\uDF35",
          category: "planta",
          fact: "El card\u00f3n es un cactus gigante de Venezuela. \u00a1Puede crecer m\u00e1s alto que una casa!"
        },
        {
          id: "coro-viento",
          x: 45, y: 22,
          name: "El viento del desierto",
          emoji: "\uD83D\uDCA8",
          category: "clima",
          fact: "En los m\u00e9danos sopla mucho viento. \u00a1Es el viento quien esculpe las dunas de arena!"
        }
      ]
    },
    {
      id: 5,
      name: "Lago de Maracaibo",
      location: "Lago de Maracaibo",
      background: "/assets/game/scenes/scene-05",
      hotspots: [
        {
          id: "maracaibo-relampago",
          x: 30, y: 18,
          name: "El Rel\u00e1mpago del Catatumbo",
          emoji: "\u26A1",
          category: "clima",
          fact: "\u00a1Aqu\u00ed hay rel\u00e1mpagos casi todas las noches! Es el lugar con m\u00e1s rayos del mundo entero."
        },
        {
          id: "maracaibo-lago",
          x: 50, y: 55,
          name: "El lago",
          emoji: "\uD83D\uDCA7",
          category: "lugar",
          fact: "El Lago de Maracaibo es el lago m\u00e1s grande de Sudam\u00e9rica. \u00a1Es enorme!"
        },
        {
          id: "maracaibo-palafitos",
          x: 75, y: 65,
          name: "Los palafitos",
          emoji: "\uD83C\uDFE0",
          category: "lugar",
          fact: "Los palafitos son casitas construidas sobre el agua con pilotes de madera. \u00a1Qu\u00e9 divertido vivir sobre el agua!"
        },
        {
          id: "maracaibo-palmera",
          x: 15, y: 48,
          name: "La palma de coco",
          emoji: "\uD83C\uDF34",
          category: "planta",
          fact: "Las palmas de coco crecen cerca del lago. \u00a1El coco tiene agua dulce y rica adentro!"
        }
      ]
    },
    {
      id: 6,
      name: "M\u00e9rida",
      location: "M\u00e9rida",
      background: "/assets/game/scenes/scene-06",
      hotspots: [
        {
          id: "merida-andes",
          x: 45, y: 20,
          name: "Los Andes venezolanos",
          emoji: "\uD83C\uDFD4\uFE0F",
          category: "lugar",
          fact: "Las monta\u00f1as de M\u00e9rida son muy altas. \u00a1Algunas tienen nieve en la punta!"
        },
        {
          id: "merida-frailejon",
          x: 30, y: 55,
          name: "El frailej\u00f3n",
          emoji: "\uD83C\uDF3F",
          category: "planta",
          fact: "El frailej\u00f3n vive en las monta\u00f1as altas y guarda agua como una esponja. \u00a1Es una planta muy especial!"
        },
        {
          id: "merida-bosque",
          x: 70, y: 40,
          name: "El bosque nublado",
          emoji: "\uD83C\uDF2B\uFE0F",
          category: "ecosistema",
          fact: "En las monta\u00f1as hay bosques cubiertos de nubes. \u00a1Se llaman bosques nublados y son m\u00e1gicos!"
        },
        {
          id: "merida-condor",
          x: 80, y: 22,
          name: "El c\u00f3ndor",
          emoji: "\uD83E\uDD85",
          category: "animal",
          fact: "El c\u00f3ndor es un ave enorme que vuela sobre los Andes. \u00a1Sus alas abiertas miden casi 3 metros!"
        }
      ]
    },
    {
      id: 7,
      name: "Los Llanos",
      location: "Llanos Venezolanos",
      background: "/assets/game/scenes/scene-07",
      hotspots: [
        {
          id: "llanos-sabana",
          x: 50, y: 42,
          name: "La sabana",
          emoji: "\uD83C\uDF3E",
          category: "ecosistema",
          fact: "Los Llanos son praderas enormes y planas. \u00a1Se pueden ver los animales desde muy lejos!"
        },
        {
          id: "llanos-moriche",
          x: 72, y: 55,
          name: "La palma moriche",
          emoji: "\uD83C\uDF34",
          category: "planta",
          fact: "La palma moriche crece cerca del agua. Los llaneros la llaman \u2018el \u00e1rbol de la vida\u2019."
        },
        {
          id: "llanos-chiguire",
          x: 25, y: 72,
          name: "El chig\u00fcire",
          emoji: "\uD83E\uDDAB",
          category: "animal",
          fact: "El chig\u00fcire es el roedor m\u00e1s grande del mundo. \u00a1Le encanta nadar en los r\u00edos!"
        },
        {
          id: "llanos-garza",
          x: 18, y: 38,
          name: "La garza",
          emoji: "\uD83E\uDDA2",
          category: "animal",
          fact: "Las garzas son aves blancas y elegantes. Caminan por el agua buscando peces para comer."
        }
      ]
    },
    {
      id: 8,
      name: "Canaima",
      location: "Canaima",
      background: "/assets/game/scenes/scene-08",
      hotspots: [
        {
          id: "canaima-salto",
          x: 35, y: 30,
          name: "El Salto \u00c1ngel",
          emoji: "\uD83D\uDCA7",
          category: "lugar",
          fact: "\u00a1El Salto \u00c1ngel es la cascada m\u00e1s alta del mundo! El agua cae desde un tepuy alt\u00edsimo."
        },
        {
          id: "canaima-tepuyes",
          x: 72, y: 20,
          name: "Los tepuyes",
          emoji: "\u26F0\uFE0F",
          category: "lugar",
          fact: "Los tepuyes son monta\u00f1as con la cima plana. \u00a1Son tan antiguos como los dinosaurios!"
        },
        {
          id: "canaima-orquidea",
          x: 78, y: 65,
          name: "La orqu\u00eddea",
          emoji: "\uD83C\uDF3A",
          category: "planta",
          fact: "La orqu\u00eddea es la flor nacional de Venezuela. En Canaima crecen muchas de distintos colores."
        },
        {
          id: "canaima-selva",
          x: 22, y: 72,
          name: "La selva tropical",
          emoji: "\uD83C\uDF33",
          category: "ecosistema",
          fact: "La selva de Canaima tiene miles de plantas y animales. \u00a1Es uno de los lugares m\u00e1s m\u00e1gicos del planeta!"
        },
        {
          id: "canaima-rio",
          x: 50, y: 82,
          name: "El r\u00edo de aguas oscuras",
          emoji: "\uD83C\uDFDE\uFE0F",
          category: "ecosistema",
          fact: "Los r\u00edos de Canaima tienen agua color t\u00e9. \u00a1Es por las hojas de los \u00e1rboles de la selva!"
        }
      ]
    },
    {
      id: 9,
      name: "Delta Amacuro",
      location: "Delta Amacuro",
      background: "/assets/game/scenes/scene-09",
      hotspots: [
        {
          id: "delta-orinoco",
          x: 50, y: 48,
          name: "El r\u00edo Orinoco",
          emoji: "\uD83C\uDFDE\uFE0F",
          category: "lugar",
          fact: "El Orinoco es uno de los r\u00edos m\u00e1s grandes del mundo. \u00a1Tiene m\u00e1s de 2.000 kil\u00f3metros!"
        },
        {
          id: "delta-manglar",
          x: 20, y: 60,
          name: "Los manglares",
          emoji: "\uD83C\uDF3F",
          category: "ecosistema",
          fact: "Los manglares son \u00e1rboles que crecen en el agua salada. \u00a1Sus ra\u00edces parecen piernas!"
        },
        {
          id: "delta-tonina",
          x: 65, y: 55,
          name: "La tonina",
          emoji: "\uD83D\uDC2C",
          category: "animal",
          fact: "La tonina es un delf\u00edn que vive en los r\u00edos. \u00a1Algunos son de color rosado!"
        },
        {
          id: "delta-warao",
          x: 80, y: 70,
          name: "Los warao",
          emoji: "\uD83D\uDEF6",
          category: "lugar",
          fact: "Los warao son personas que viven en el delta. \u00a1Son expertos navegando en canoas por los r\u00edos!"
        }
      ]
    },
    {
      id: 10,
      name: "De vuelta a casa",
      location: "Venezuela",
      background: "/assets/game/scenes/scene-10",
      hotspots: [
        {
          id: "casa-ceiba",
          x: 35, y: 45,
          name: "La ceiba",
          emoji: "\uD83C\uDF33",
          category: "planta",
          fact: "La ceiba es un \u00e1rbol enorme y sagrado. \u00a1Puede crecer tan alto como un edificio de 20 pisos!"
        },
        {
          id: "casa-cacao",
          x: 70, y: 60,
          name: "El cacao",
          emoji: "\uD83C\uDF6B",
          category: "planta",
          fact: "El cacao crece en Venezuela y es famoso en todo el mundo. \u00a1Con sus semillas se hace el chocolate!"
        },
        {
          id: "casa-atardecer",
          x: 50, y: 18,
          name: "El atardecer venezolano",
          emoji: "\uD83C\uDF05",
          category: "clima",
          fact: "Los atardeceres de Venezuela son famosos por sus colores naranja, rosa y morado. \u00a1Son preciosos!"
        }
      ]
    }
  ],

  ottoPoses: [
    "/assets/game/otto/otto-celebrate-1",
    "/assets/game/otto/otto-celebrate-2",
    "/assets/game/otto/otto-celebrate-3",
    "/assets/game/otto/otto-celebrate-4",
    "/assets/game/otto/otto-celebrate-5",
    "/assets/game/otto/otto-celebrate-6"
  ],

  categoryLabels: {
    planta:     { label: "Planta",     emoji: "\uD83C\uDF3F" },
    clima:      { label: "Clima",      emoji: "\uD83C\uDF26\uFE0F" },
    lugar:      { label: "Lugar",      emoji: "\uD83C\uDFD4\uFE0F" },
    ecosistema: { label: "Ecosistema", emoji: "\uD83C\uDF0E" },
    animal:     { label: "Animal",     emoji: "\uD83D\uDC3E" }
  },

  badges: [
    { level: 1, threshold: 10, name: "Explorador Novato",     emoji: "\uD83E\uDD49" },
    { level: 2, threshold: 20, name: "Explorador Aventurero", emoji: "\uD83E\uDD48" },
    { level: 3, threshold: -1, name: "Gran Explorador",       emoji: "\uD83E\uDD47" }
  ],

  settings: {
    hotspotRadius: 45,
    popupDuration: 4000,
    celebrationDuration: 3000,
  }
};
