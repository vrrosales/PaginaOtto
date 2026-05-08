// config.js — Word data with syllable breakdowns for Silabas Viajeras
// Loaded before game.js as a plain <script>

var GAME_CONFIG = {
  levels: [
    {
      id: 1,
      name: "F\u00e1cil",
      emoji: "\u2b50",
      description: "Palabras de 2 s\u00edlabas",
      words: [
        { word: "GATO",  syllables: ["GA", "TO"],   distractors: ["ME"],  emoji: "\uD83D\uDC31", hint: "\u00bfQu\u00e9 animal dice miau?" },
        { word: "LUNA",  syllables: ["LU", "NA"],   distractors: ["PE"],  emoji: "\uD83C\uDF19", hint: "Brilla en la noche" },
        { word: "NUBE",  syllables: ["NU", "BE"],   distractors: ["RA"],  emoji: "\u2601\ufe0f", hint: "Est\u00e1 en el cielo" },
        { word: "RANA",  syllables: ["RA", "NA"],   distractors: ["LO"],  emoji: "\uD83D\uDC38", hint: "Salta y dice croac" },
        { word: "MAPA",  syllables: ["MA", "PA"],   distractors: ["TI"],  emoji: "\uD83D\uDDFA\ufe0f", hint: "Muestra los caminos" },
        { word: "CASA",  syllables: ["CA", "SA"],   distractors: ["RI"],  emoji: "\uD83C\uDFE0", hint: "Donde vive Otto" },
        { word: "PLAYA", syllables: ["PLA", "YA"],  distractors: ["DO"],  emoji: "\uD83C\uDFD6\ufe0f", hint: "Arena y mar" },
        { word: "AGUA",  syllables: ["A", "GUA"],   distractors: ["FE"],  emoji: "\uD83D\uDCA7", hint: "La bebemos todos los d\u00edas" },
      ]
    },
    {
      id: 2,
      name: "Normal",
      emoji: "\u2b50\u2b50",
      description: "Palabras de 3 s\u00edlabas",
      words: [
        { word: "MALETA",   syllables: ["MA", "LE", "TA"],   distractors: ["RO", "SI"],  emoji: "\uD83E\uDDF3",    hint: "Otto la lleva siempre" },
        { word: "AMIGO",    syllables: ["A", "MI", "GO"],    distractors: ["NE", "PA"],  emoji: "\uD83E\uDD1D",    hint: "Alguien especial" },
        { word: "GUITARRA", syllables: ["GUI", "TA", "RRA"], distractors: ["LO", "PE"],  emoji: "\uD83C\uDFB8",    hint: "Otto toca m\u00fasica con ella" },
        { word: "TORTUGA",  syllables: ["TOR", "TU", "GA"],  distractors: ["ME", "LI"],  emoji: "\uD83D\uDC22",    hint: "Camina muy lento" },
        { word: "ESTRELLA", syllables: ["ES", "TRE", "LLA"], distractors: ["NO", "FI"],  emoji: "\u2b50",          hint: "Brilla en el cielo de noche" },
        { word: "PL\u00c1TANO",  syllables: ["PL\u00c1", "TA", "NO"],  distractors: ["RE", "SI"],  emoji: "\uD83C\uDF4C", hint: "Una fruta amarilla" },
        { word: "COLIBR\u00cd",  syllables: ["CO", "LI", "BR\u00cd"], distractors: ["MA", "TE"],  emoji: "\uD83D\uDC26", hint: "Un p\u00e1jaro muy peque\u00f1o" },
        { word: "MONTA\u00d1A",  syllables: ["MON", "TA", "\u00d1A"], distractors: ["RE", "LO"],  emoji: "\uD83C\uDFD4\ufe0f", hint: "Muy alta, con nieve arriba" },
      ]
    },
    {
      id: 3,
      name: "Dif\u00edcil",
      emoji: "\u2b50\u2b50\u2b50",
      description: "Palabras de 4 s\u00edlabas",
      words: [
        { word: "MARIPOSA",  syllables: ["MA", "RI", "PO", "SA"],  distractors: ["TE"],  emoji: "\uD83E\uDD8B",   hint: "Vuela y tiene alas de colores" },
        { word: "VENEZUELA", syllables: ["VE", "NE", "ZUE", "LA"], distractors: ["SO"],  emoji: "\uD83C\uDDFB\uD83C\uDDEA", hint: "El pa\u00eds de Otto" },
        { word: "CHOCOLATE", syllables: ["CHO", "CO", "LA", "TE"], distractors: ["RI"],  emoji: "\uD83C\uDF6B",   hint: "\u00a1Dulce y delicioso!" },
        { word: "AVENTURA",  syllables: ["A", "VEN", "TU", "RA"],  distractors: ["ME"],  emoji: "\uD83C\uDF1F",   hint: "Un viaje emocionante" },
        { word: "BICICLETA", syllables: ["BI", "CI", "CLE", "TA"], distractors: ["NO"],  emoji: "\uD83D\uDEB2",   hint: "Tiene dos ruedas" },
        { word: "COCODRILO", syllables: ["CO", "CO", "DRI", "LO"], distractors: ["MA"],  emoji: "\uD83D\uDC0A",   hint: "Un reptil grande con muchos dientes" },
      ]
    }
  ],

  settings: {
    popupDuration: 2200,
    celebrationDuration: 2500,
  },
};
