import * as A from 'astronomy-engine';
import { details, life } from './details.js';

export const DAY = 864e5;
export const SIGNS = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
export const PLANETS = ['Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'];
export const GLYPH = { Sun: '☉', Moon: '☽', Mercury: '☿', Venus: '♀', Mars: '♂', Jupiter: '♃', Saturn: '♄', Uranus: '♅', Neptune: '♆', Pluto: '♇' };
// shortcut: one 3° orb for every aspect; astrologers use wider, planet-specific orbs. Widen if the site feels too quiet.
const ORB = 3;
// Traditional dignities, as sign indexes into SIGNS.
export const DETRIMENT = { Sun: [10], Moon: [9], Mercury: [8, 11], Venus: [0, 7], Mars: [1, 6], Jupiter: [2, 5], Saturn: [3, 4] };
export const FALL = { Sun: [6], Moon: [7], Mercury: [11], Venus: [5], Mars: [3], Jupiter: [9], Saturn: [0] };
export const MALEFICS = ['Mars', 'Saturn'];
// Which eighth of daylight is Rahu Kalam, indexed by Date.getDay() (Sunday = 0).
const RAHU_PART = [8, 2, 7, 5, 6, 4, 3];

export const WHY = {
  'retrograde:Mercury': 'Mercury, messenger of the gods, runs communication, travel and contracts. Right now it looks like it is moonwalking backward across the sky, which astrologers say breaks all three. That reply-all? Mercury. The delayed flight? Mercury. The printer? Honestly, also Mercury.',
  'shadow:Mercury': 'Mercury retrograde comes with an opening act and an encore. Many modern astrologers say you feel it from the first time Mercury crosses the patch of sky it will retrace until it finally leaves that patch for good.',
  'retrograde:Venus': 'Venus runs love, beauty and money, and when she backs up, so does everything in her department. Astrologers blame retrograde Venus for exes texting "hey stranger", relationships going sideways, and haircuts you will spend months growing out.',
  'retrograde:Mars': 'Mars is the god of war, so he handles drive, anger and getting stuff done. Retrograde, he is said to put all of it in reverse: plans stall, tempers flare, and you stub the same toe twice.',
  'retrograde:Saturn': 'Saturn is the "greater malefic" of traditional astrology: the cosmic strict principal in charge of limits, duty and hard lessons. Retrograde, it marches old responsibilities and unfinished business out of detention and back into your life.',
  square: 'Planets 90° apart are "square", which Ptolemy was already calling "disharmonious" in the 2nd century. Two planets with conflicting agendas are elbowing each other, and you happen to be standing between them.',
  opposition: 'These two are glaring at each other from opposite sides of the sky. Ptolemy filed it with the square as "disharmonious": tug-of-war, standoffs, and you, unfortunately, as the rope.',
  conjunction: 'Mars (the "lesser malefic") and Saturn (the "greater malefic") are the official troublemakers of traditional astrology. Traditional astrologers call a planet this close to one "afflicted". It has fallen in with the wrong crowd.',
  detriment: 'A planet in the sign opposite the one it rules is in "detriment": stuck in the wrong office, with the wrong tools, in a bad mood. Expect it to phone it in.',
  fall: 'A planet in the sign opposite its exaltation is in its "fall". Astrologically speaking, it has hit rock bottom and is in no shape to help you.',
  'full-moon': 'People have blamed the full moon for madness since antiquity. Pliny the Elder thought it made the brain unnaturally moist, and "lunatic" comes from Luna. Plenty of nurses and police officers still swear the night gets weird. Astrologers add that the Sun and Moon are in opposition, glaring at each other from opposite sides of the sky.',
  eclipse: 'Eclipses have terrified people for millennia. Babylonian astrologers read them as a threat to the king, and in Hindu myth Rahu, a demon reduced to an immortal severed head, swallows the Sun or Moon, which slips back out through his neck. Your day is going great by comparison.',
  'eclipse-season': '"Eclipse season" is a real astronomical term for the roughly five weeks when eclipses can happen. Modern astrologers read it as a stretch of sudden endings and plot twists, and the usual advice is to start nothing important. Feel free to forward this to your boss.',
  voc: 'Between its last major aspect and its move into the next sign, the Moon is "void of course", basically on its lunch break. William Lilly warned in 1647 that business seldom goes well while the Moon is void, and modern astrologers say whatever you start now comes to nothing. Great time for a nap.',
  'rahu-kalam': 'Hindu astrology slices each day\'s daylight into eight parts and hands one to Rahu, the shadow planet who swallows the Sun or Moon during eclipses. Many people in India, especially in the South, still refuse to start anything important during Rahu Kalam. Put the important thing down.',
};

export const lon = (body, date) => (body === 'Moon' ? A.EclipticGeoMoon(date).lon : A.Ecliptic(A.GeoVector(body, date, true)).elon);
export const wrap = (d) => ((((d % 360) + 540) % 360) - 180); // to (-180, 180]
const sign = (l) => Math.floor(l / 30);
const speed = (body, t) => wrap(lon(body, new Date(+t + DAY / 2)) - lon(body, new Date(+t - DAY / 2)));
const between = (l, from, to) => wrap(l - from) >= 0 && wrap(to - l) >= 0;

// Walks day by day until the planet changes direction. Forward: first day of the new direction.
// Backward: first day of the current direction. Accurate to about a day.
function flip(body, t, dir) {
  const s0 = Math.sign(speed(body, t));
  for (let i = 1; i <= 400; i++) {
    const u = new Date(+t + dir * i * DAY);
    if (Math.sign(speed(body, u)) !== s0) return dir > 0 ? u : new Date(+u + DAY);
  }
}

function retrogrades(date) {
  const out = [];
  for (const body of ['Mercury', 'Venus', 'Mars', 'Saturn']) {
    if (speed(body, date) < 0) {
      out.push({ id: `retrograde:${body}`, title: `${body} is retrograde`, planet: body, retro: [flip(body, date, -1), flip(body, date, 1)] });
    } else if (body === 'Mercury') {
      const l = lon(body, date);
      const nextR = flip(body, date, 1), nextD = flip(body, nextR, 1);
      const lastD = flip(body, date, -1), lastR = flip(body, new Date(+lastD - DAY), -1);
      // The arc Mercury retraces runs from the longitude where it turns direct to where it turned retrograde.
      const [nd, nr, ld, lr] = [nextD, nextR, lastD, lastR].map((d) => lon(body, d));
      if (between(l, nd, nr)) {
        out.push({ id: 'shadow:Mercury', title: 'Mercury is in its pre-shadow', detail: `The main event starts ${fmtDay(nextR)}`, planet: body, retro: [nextR, nextD], zone: [nd, nr] });
      } else if (between(l, ld, lr)) {
        out.push({ id: 'shadow:Mercury', title: 'Mercury is in its post-shadow', detail: `Officially over since ${fmtDay(lastD)}. Emotionally, not yet.`, planet: body, retro: [lastR, lastD], zone: [ld, lr] });
      }
    }
  }
  return out.map((e) => (e.detail ? e : { ...e, detail: e.retro.map(fmtDay).join(' – ') }));
}

function aspects(date) {
  const l = Object.fromEntries(PLANETS.map((p) => [p, lon(p, date)]));
  const out = [];
  PLANETS.forEach((a, i) => PLANETS.slice(i + 1).forEach((b) => {
    const sep = Math.abs(wrap(l[a] - l[b]));
    const hit = (kind, exact) => Math.abs(sep - exact) <= ORB
      && out.push({ id: kind, title: `${a} ${{ square: 'square', opposition: 'opposite', conjunction: 'conjunct' }[kind]} ${b}`, detail: `${Math.abs(sep - exact).toFixed(1)}° from exact. Close enough to count.`, a, b });
    hit('square', 90);
    hit('opposition', 180);
    if ([a, b].some((p) => MALEFICS.includes(p))) hit('conjunction', 0);
  }));
  return out;
}

function debilities(date) {
  const out = [];
  for (const p of Object.keys(FALL)) {
    const s = sign(lon(p, date));
    for (const [id, table] of [['detriment', DETRIMENT], ['fall', FALL]]) {
      if (table[p].includes(s)) out.push({ id, title: `${p} in ${SIGNS[s]} is in its ${id}`, planet: p, sign: SIGNS[s] });
    }
  }
  return out;
}

function moonStuff(date) {
  const out = [];
  if (Math.abs(A.MoonPhase(date) - 180) <= 12) { // the Moon moves ~12° a day against the Sun, so within about a day of full
    const peak = A.SearchMoonPhase(180, new Date(+date - 2 * DAY), 4).date; // signs at the peak: a day off, the Moon can be in the next sign
    out.push({ id: 'full-moon', title: 'It\'s a full moon', detail: `Peak weirdness ${fmt(peak)}`, moonSign: SIGNS[sign(lon('Moon', peak))], sunSign: SIGNS[sign(lon('Sun', peak))] });
  }
  const from = new Date(+date - 17 * DAY), to = +date + 17 * DAY;
  const all = (type, first, next) => { // a season can hold two of the same type, a month apart
    const found = [];
    for (let e = first(from); e.peak.date <= to; e = next(e.peak)) found.push([type, e]);
    return found;
  };
  const near = [...all('lunar', A.SearchLunarEclipse, A.NextLunarEclipse), ...all('solar', A.SearchGlobalSolarEclipse, A.NextGlobalSolarEclipse)]
    .map(([type, e]) => ({ type, kind: e.kind, name: `${e.kind} ${type} eclipse`, at: e.peak.date, minutes: e.sd_penum, latitude: e.latitude, longitude: e.longitude, days: Math.abs(e.peak.date - date) / DAY }))
    .sort((x, y) => x.days - y.days);
  if (near[0]?.days <= 1) out.push({ id: 'eclipse', title: `There's a ${near[0].name}`, detail: fmt(near[0].at), events: [near[0]] });
  else if (near.length) out.push({ id: 'eclipse-season', title: 'It\'s eclipse season', detail: near.map((e) => `${cap(e.name)}: ${fmtDay(e.at)}`).join(' · '), events: near });
  return out;
}

// Void of course: the Moon makes no more exact major aspects to a planet before it changes sign.
export function voidOfCourse(date) {
  const step = 10 * 60e3, s = sign(lon('Moon', date));
  let end = +date;
  while (sign(lon('Moon', new Date(end))) === s) end += step;
  const targets = [0, 60, -60, 90, -90, 120, -120, 180];
  let prev;
  for (let t = +date; t <= end; t += step) {
    const m = lon('Moon', new Date(t));
    const cur = PLANETS.flatMap((p) => { const d = wrap(m - lon(p, new Date(t))); return targets.map((a) => wrap(d - a)); });
    if (prev && cur.some((c, i) => Math.abs(c) < 5 && Math.sign(c) !== Math.sign(prev[i]))) return null;
    prev = cur;
  }
  return { id: 'voc', title: 'The Moon is void of course', detail: `Back from lunch ${fmt(new Date(end))}`, end: new Date(end), sign: SIGNS[s], next: SIGNS[(s + 1) % 12] };
}

// The day's Rahu Kalam window for an observer, in the runtime's local time zone.
// shortcut: the "day" is the device's local day, not the observer's; they only match if the device is in the observer's time zone. Upgrade: look up the zone from the coordinates.
export function rahuKalam(date, latitude, longitude) {
  const midnight = new Date(date);
  midnight.setHours(0, 0, 0, 0);
  const obs = new A.Observer(latitude, longitude, 0);
  const rise = A.SearchRiseSet('Sun', obs, 1, midnight, 1);
  const set = rise && A.SearchRiseSet('Sun', obs, -1, rise.date, 1);
  if (!set) return null; // polar day or night: no sunrise/sunset to divide
  const part = (set.date - rise.date) / 8;
  const n = RAHU_PART[midnight.getDay()];
  const start = new Date(+rise.date + (n - 1) * part);
  return { start, end: new Date(+start + part), part: n, rise: rise.date, set: set.date, latitude, longitude };
}

// rk is the day's window from rahuKalam(), or null when the location is unknown.
export function findExcuses(date = new Date(), rk = null) {
  const out = [...retrogrades(date), ...aspects(date), ...debilities(date), ...moonStuff(date)];
  const voc = voidOfCourse(date);
  if (voc) out.push(voc);
  if (rk && date >= rk.start && date < rk.end) {
    out.push({ id: 'rahu-kalam', title: 'It\'s Rahu Kalam', detail: `${fmtTime(rk.start)} – ${fmtTime(rk.end)}`, weekday: rk.start.toLocaleDateString(undefined, { weekday: 'long' }), window: rk });
  }
  return out.map((e) => ({ ...e, date, life: life(e), why: WHY[e.id], more: details(e) }));
}

const cap = (s) => s[0].toUpperCase() + s.slice(1);
export const fmt = (d) => d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
export const fmtDay = (d) => d.toLocaleDateString(undefined, { dateStyle: 'medium' });
export const fmtTime = (d) => d.toLocaleTimeString(undefined, { timeStyle: 'short' });
export const deg = (l) => `${Math.floor(l % 30)}° ${SIGNS[sign(l)]}`; // l is already 0–360
