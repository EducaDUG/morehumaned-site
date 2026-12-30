/* The Spanish of La Plaza Mayor. es = Spain form, latam only where Latin America differs, en = meaning.
   Each level: phrases taught first, then visits. A visit is a list of turns with one person.
   Turn: { say (what they say), pick: [right, wrong, wrong] as [phrase, why-not] } or { flag: "id" } (walk to that flag)
   or { weather: "sun"|"rain"|"cold"|"hot" } (look at the sky and answer). */
const p = (es, en, latam) => ({ es, en, ...(latam ? { latam } : {}) });
export const PH = {
  hola: p("¡Hola!", "Hello!"), dias: p("Buenos días.", "Good morning."), tardes: p("Buenas tardes.", "Good afternoon."), noches: p("Buenas noches.", "Good evening / good night."),
  adios: p("Adiós.", "Goodbye."), luego: p("Hasta luego.", "See you later."), gracias: p("Gracias.", "Thank you."), favor: p("Por favor.", "Please."),
  llamas: p("¿Cómo te llamas?", "What is your name? (friendly)"), llama: p("¿Cómo se llama usted?", "What is your name? (polite)"), mellamo: p("Me llamo {name}.", "My name is {name}."),
  quetal: p("¿Qué tal?", "How is it going?", "¿Cómo te va?"), bien: p("Muy bien, gracias.", "Very well, thank you."),
  estas: p("¿Cómo estás?", "How are you? (tú)"), esta: p("¿Cómo está usted?", "How are you? (usted)"), estais: p("¿Cómo estáis?", "How are you all?", "¿Cómo están?"),
  estoybien: p("Estoy bien.", "I am well."), regular: p("Regular.", "So-so."), mal: p("Estoy mal.", "I am not well."),
  eresde: p("¿De dónde eres?", "Where are you from? (tú)"), esde: p("¿De dónde es usted?", "Where are you from? (usted)"), soyde: p("Soy de {from}.", "I am from {from}."),
  gusto: p("Mucho gusto.", "Nice to meet you."),
  noentiendo: p("No entiendo.", "I don't understand."), repita: p("Repita, por favor.", "Say that again, please."), comose: p("¿Cómo se dice “book”?", "How do you say “book”?"), libro: p("Libro.", "Book."),
  aseo: p("¿Puedo ir al aseo?", "May I go to the toilet?", "¿Puedo ir al baño?"), hoylunes: p("Hoy es lunes.", "Today is Monday."), mananamartes: p("Mañana es martes.", "Tomorrow is Tuesday."),
  si: p("¿Sí?", "Yes? (your teacher sees your hand up)"),
  quetiempo: p("¿Qué tiempo hace?", "What is the weather like?"), sol: p("Hace sol.", "It is sunny."), llueve: p("Está lloviendo.", "It is raining."), frio: p("Hace frío.", "It is cold."), calor: p("Hace calor.", "It is hot.")
};
export const COUNTRIES = { mx: "México", ar: "Argentina", co: "Colombia", pe: "Perú", es: "España", cl: "Chile" };
const t = (say, ...pick) => ({ say, pick });
export const LEVELS = [
  { title: "Good morning", sky: "morning", sub: "Say hello, give your name, say goodbye.", teach: ["hola", "dias", "llamas", "mellamo", "quetal", "bien", "luego"],
    visits: [
      { who: "lucia", turns: [t("llamas", ["mellamo"], ["bien", "That answers “how are you”. Lucía asked your name."], ["luego", "That says goodbye. You have only just met!"])] },
      { who: "carmen", turns: [t("dias", ["dias"], ["noches", "Noches is for the evening. Look at the morning sun."], ["adios", "Say hello back first."])] },
      { who: "pablo", turns: [{ say: ["hola", "quetal"], pick: [["bien"], ["mellamo", "Pablo asked how it is going, not your name."], ["noches", "It is still morning."]] }, t("luego", ["luego"], ["hola", "He is leaving. Say goodbye."], ["llamas", "He is leaving. Say goodbye."])] }
    ] },
  { title: "Tú or usted?", sky: "afternoon", sub: "Friends get tú. Older people and strangers get usted.", teach: ["tardes", "esta", "estas", "estais", "estoybien", "regular", "gracias"],
    visits: [
      { who: "manuel", turns: [t("tardes", ["esta"], ["estas", "Don Manuel is older and you have just met. Use usted."], ["estais", "That is for more than one person."]), t(["estoybien", "gracias"], ["luego"], ["llamas", "Too familiar, and he is about to read. Say goodbye."], ["mal", "He told you he is well."])] },
      { who: "sofia", turns: [t("hola", ["estas"], ["esta", "Sofía is a child. Tú is right."], ["estais", "That is for more than one person."]), t("regular", ["gracias"], ["estoybien", "She said “so-so”. She did not ask about you."], ["noches", "It is still afternoon."])] },
      { who: "gemelos", turns: [t("hola", ["estais"], ["estas", "There are two of them."], ["esta", "There are two of them, and they are friends your age."])] },
      { who: "carmen", turns: [t("llama", ["mellamo"], ["estoybien", "She asked your name, politely."], ["tardes", "You answer with your name."])] }
    ] },
  { title: "Where are you from?", sky: "evening", sub: "Listen to each traveller, then walk to their flag.", teach: ["noches", "eresde", "esde", "soyde", "gusto"], country: true,
    visits: [
      { who: "diana", turns: [t("noches", ["eresde"], ["llama", "Diana is your age. Use tú."], ["adios", "You have only just met."]), { flag: "mx" }] },
      { who: "mateo", turns: [t("noches", ["eresde"], ["esta", "That asks how he is, politely."], ["luego", "Stay and chat."]), { flag: "ar" }] },
      { who: "rosa", turns: [t("noches", ["esde"], ["eresde", "Señora Rosa is older. Use usted."], ["estais", "She is one person."]), { flag: "pe" }] },
      { who: "lucia", turns: [t("eresde", ["soyde"], ["mellamo", "She asked where you are from."], ["bien", "She asked where you are from."]), t("gusto", ["gusto"], ["repita", "You understood her!"], ["mal", "Say you are pleased to meet her."])] }
    ] },
  { title: "In class", sky: "morning", sub: "Ask for help, say the day and report the weather.", teach: ["noentiendo", "repita", "comose", "libro", "aseo", "hoylunes", "mananamartes", "quetiempo"],
    visits: [
      { who: "elena", turns: [{ say: ["dias"], fast: true, pick: [["repita"], ["adios", "Stay! Ask her to say it again."], ["libro", "Ask her to say it again."]] }, t("dias", ["dias"], ["noches", "It is morning."], ["luego", "Class has just started."])] },
      { who: "sofia", turns: [t("comose", ["libro"], ["noentiendo", "You know this one: the thing you read."], ["gracias", "She asked for a word."])] },
      { who: "elena", turns: [t("hoylunes", ["mananamartes"], ["hoylunes", "That is today again. She wants tomorrow."], ["noches", "Say which day tomorrow is."])] },
      { who: "pablo", turns: [{ weather: "rain" }, { weather: "sun" }, { weather: "cold" }, { weather: "hot" }] },
      { who: "elena", turns: [t("si", ["aseo"], ["libro", "You need to leave the room for a moment."], ["noches", "Ask if you may go."])] }
    ] }
];
export const WEATHER = { sun: "sol", rain: "llueve", cold: "frio", hot: "calor" };
export const WHO = {
  lucia: { name: "Lucía", female: true, at: [-6, -3], skin: 0xf0c29a, top: 0x2a9ab0, legs: 0x2a3050, hair: 0x4a2414, h: 1 },
  carmen: { name: "Señora Carmen", female: true, at: [11, -9], skin: 0xe8b088, top: 0xc23b6a, legs: 0x5a2a3a, hair: 0xb8b8c0, h: 0.96, stall: true },
  pablo: { name: "Pablo", at: [-12, 8], skin: 0xd99a70, top: 0x3f8a46, legs: 0x3a4a6a, hair: 0x241008, h: 1.02 },
  manuel: { name: "Don Manuel", at: [-10, -10], skin: 0xe0a880, top: 0x6a5a48, legs: 0x3a342c, hair: 0xe8e8ee, h: 0.94, hat: true },
  sofia: { name: "Sofía", female: true, at: [9, 7], skin: 0xf2c8a0, top: 0xffb02a, legs: 0x7a3a8a, hair: 0x6a3418, h: 0.72 },
  gemelos: { name: "Álex and Dani", at: [2, -13], skin: 0xc88a60, top: 0xe8552b, legs: 0x223a5a, hair: 0x1a0c06, h: 0.95, twin: true },
  diana: { name: "Diana", female: true, at: [13, 2], skin: 0xc08060, top: 0x20a070, legs: 0x1a2a4a, hair: 0x140804, h: 0.98 },
  mateo: { name: "Mateo", at: [-13, -1], skin: 0xf0c29a, top: 0x6aa8e8, legs: 0x2a2a3a, hair: 0x8a5a24, h: 1.03 },
  rosa: { name: "Señora Rosa", female: true, at: [-3, 13], skin: 0xb87850, top: 0x8a3ac0, legs: 0x3a2a4a, hair: 0x9a9aa4, h: 0.92, hat: true },
  elena: { name: "Profesora Elena", female: true, at: [3, -6], skin: 0xe8b890, top: 0x2a4a9a, legs: 0x20243a, hair: 0x2a1208, h: 1.02 }
};
