/* Times, months, dates and levels of La torre del reloj. Every spoken line comes from here, so tools/record-es.py
   can record them all. Clock time T is minutes from midnight (0 to 1439). */
const NUM = "cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte veintiuno veintidós veintitrés veinticuatro veinticinco veintiséis veintisiete veintiocho veintinueve treinta".split(" ");
export const num = (n) => (n <= 30 ? NUM[n] : `treinta y ${NUM[n - 30]}`);
export const MONTHS = "enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre".split(" ");
export const MONTHS_EN = "January February March April May June July August September October November December".split(" ");
export const DAYS_IN = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
export const SEASONS = { invierno: "winter", primavera: "spring", "verano": "summer", "otoño": "autumn" };
export const season = (m) => ["invierno", "invierno", "primavera", "primavera", "primavera", "verano", "verano", "verano", "otoño", "otoño", "otoño", "invierno"][m];
export const PART = { am: { es: "de la mañana", en: "in the morning" }, pm: { es: "de la tarde", en: "in the afternoon" }, night: { es: "de la noche", en: "at night" } };
export const part = (T) => { const h = Math.floor(T / 60); return h >= 6 && h < 12 ? "am" : h >= 12 && h < 20 ? "pm" : "night"; };

const HOUR = (h) => (h === 1 ? "la una" : `las ${num(h)}`);
const AFTER = { 5: "cinco", 10: "diez", 15: "cuarto", 20: "veinte", 25: "veinticinco", 30: "media" };
/* "Son las tres menos cuarto." In Latin America the minutes to the hour are also said "Faltan quince para las tres." */
export function timeText(T, v = "es", withPart = false) {
  const min = ((T % 60) + 60) % 60, h = (Math.floor(T / 60) % 12) || 12, tail = withPart ? ` ${PART[part(T)].es}` : "";
  if (min > 30) {
    const next = (h % 12) + 1, left = 60 - min;
    if (v === "latam") return `Faltan ${num(left)} para ${HOUR(next)}${tail}.`;
    return `${next === 1 ? "Es" : "Son"} ${HOUR(next)} menos ${AFTER[left]}${tail}.`;
  }
  return `${h === 1 ? "Es" : "Son"} ${HOUR(h)}${min ? ` y ${AFTER[min]}` : ""}${tail}.`;
}
const H12 = (h) => h % 12 || 12;
export function timeEn(T, withPart = false) {
  const min = T % 60, h = H12(Math.floor(T / 60)), tail = withPart ? ` ${PART[part(T)].en}` : "";
  const m = min === 0 ? `${h} o'clock` : min === 15 ? `quarter past ${h}` : min === 30 ? `half past ${h}` : min === 45 ? `quarter to ${H12(h + 1)}` : min < 30 ? `${min} past ${h}` : `${60 - min} to ${H12(h + 1)}`;
  return `It is ${m}${tail}.`;
}
export const dayText = (d, v) => (d === 1 && v === "latam" ? "primero" : num(d));
export const dateText = (d, m, v) => `el ${dayText(d, v)} de ${MONTHS[m]}`;
export const cap = (s) => s[0].toUpperCase() + s.slice(1);

export const SAYS = {
  gracias: { es: "¡Gracias!", en: "Thank you!" },
  no: { es: "Todavía no.", en: "Not yet." },
  am: { es: "Eso es de la mañana.", en: "That is in the morning." },
  pm: { es: "Eso es de la tarde.", en: "That is in the afternoon." },
  night: { es: "Eso es de la noche.", en: "That is at night." },
  fiesta: { es: "¡Qué fiesta! San Juan baila toda la noche.", en: "What a party! San Juan dances all night." }
};
export const tx = (p, v) => (v === "latam" && p.latam) || p.es;

const H = (h, m = 0) => h * 60 + m;
/* spots on the plaza: pan(adería), cole (school), helado, musica, fiesta */
const t = (spot, why, en, at) => ({ type: "time", spot, why, en, at });
const mo = (spot, why, en, month) => ({ type: "month", spot, why, en, month });
const se = (spot, why, en, sea) => ({ type: "season", spot, why, en, season: sea });
const da = (spot, why, en, day, month) => ({ type: "date", spot, why, en, day, month });
const both = (spot, why, en, day, month, at) => ({ type: "party", spot, why, en, day, month, at });

export const LEVELS = [
  { title: "En punto", sub: "Turn the great clock to the hour.", tasks: [
    t("pan", "¡A abrir la panadería!", "Time to open the bakery!", H(7)),
    t("cole", "¡Que empiece la clase!", "Let class begin!", H(9)),
    t("helado", "¡Hora de los helados!", "Ice cream time!", H(13)),
    t("musica", "¡Que suene la música!", "Let the music play!", H(17))] },
  { title: "Y cuarto, y media", sub: "Quarters and halves.", tasks: [
    t("cole", "¡Al recreo!", "Break time!", H(10, 30)),
    t("pan", "¡Sale el pan caliente!", "The warm bread is coming out!", H(8, 15)),
    t("helado", "¡Llega el carrito!", "The cart is arriving!", H(14, 30)),
    t("musica", "¡A ensayar los tambores!", "Drum practice!", H(16, 15))] },
  { title: "Menos cuarto", sub: "Counting to the next hour.", tasks: [
    t("pan", "¡Al horno!", "Into the oven!", H(6, 45)),
    t("cole", "¡Suena el timbre!", "The bell is ringing!", H(8, 50)),
    t("helado", "¡Otro helado!", "Another ice cream!", H(15, 40)),
    t("musica", "¡El concierto!", "The concert!", H(18, 55))] },
  { title: "Mañana, tarde, noche", sub: "Spin the hands and watch the sky.", part: true, tasks: [
    t("pan", "¡Buenos días! Abrimos.", "Good morning! We open.", H(7, 30)),
    t("helado", "Merienda en la plaza.", "A snack in the square.", H(16, 30)),
    t("musica", "Concierto bajo la luna.", "A concert under the moon.", H(21)),
    t("fiesta", "Encendemos las luces.", "We switch on the lights.", H(20, 15))] },
  { title: "Los meses", sub: "Turn the calendar and change the season.", tasks: [
    mo("fiesta", "Mi cumpleaños es en julio.", "My birthday is in July.", 6),
    se("helado", "Quiero ver la primavera.", "I want to see spring.", "primavera"),
    mo("musica", "El festival es en enero.", "The festival is in January.", 0),
    se("cole", "Ahora, el otoño.", "Now, autumn.", "otoño")] },
  { title: "La gran fiesta", sub: "Set the date and the hour, by ear.", ear: true, part: true, tasks: [
    da("cole", "La excursión es el tres de mayo.", "The school trip is on the third of May.", 3, 4),
    da("pan", "El pan de fiesta es para el veintidós de agosto.", "The party bread is for the twenty-second of August.", 22, 7),
    t("musica", "¡La última canción!", "The last song!", H(23, 45)),
    both("fiesta", "La fiesta es el quince de diciembre.", "The party is on the fifteenth of December.", 15, 11, H(20, 30))] }
];
