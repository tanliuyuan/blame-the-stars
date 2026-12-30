// Checks against published 2023–2025 ephemeris dates. Run with `npm test` (sets TZ=America/New_York).
import test from 'node:test';
import assert from 'node:assert/strict';
import { Observer } from 'astronomy-engine';
import { findExcuses, rahuKalam, voidOfCourse, lon, PLANETS, SIGNS, DETRIMENT, FALL, MALEFICS } from './excuses.js';
import { illustrate, position, stars, lunarShadow, solarView, bestSpot, sunHeight } from './sky.js';

const has = (iso, id, title = '') => findExcuses(new Date(iso)).some((e) => e.id === id && e.title.includes(title));

test('retrogrades', () => {
  assert.ok(has('2024-04-10T12:00Z', 'retrograde:Mercury')); // Apr 1–25, 2024
  assert.ok(!has('2024-06-15T12:00Z', 'retrograde:Mercury'));
  assert.ok(has('2023-08-10T12:00Z', 'retrograde:Venus')); // Jul 22–Sep 3, 2023
  assert.ok(has('2025-01-15T12:00Z', 'retrograde:Mars')); // Dec 6, 2024–Feb 23, 2025
  assert.ok(has('2024-09-01T12:00Z', 'retrograde:Saturn')); // Jun 29–Nov 15, 2024
});

test('Mercury shadows around the Apr 2024 retrograde', () => {
  assert.ok(has('2024-03-25T12:00Z', 'shadow:Mercury', 'pre-shadow')); // from Mar 18
  assert.ok(has('2024-05-05T12:00Z', 'shadow:Mercury', 'post-shadow')); // until May 13
  assert.ok(!has('2024-06-15T12:00Z', 'shadow:Mercury'));
});

test('dignities, moon and eclipses', () => {
  assert.ok(has('2024-10-01T12:00Z', 'fall', 'Mars in Cancer')); // Sep 4–Nov 4, 2024
  assert.ok(has('2024-01-25T18:00Z', 'full-moon'));
  assert.ok(!has('2024-01-11T12:00Z', 'full-moon')); // new moon
  assert.ok(has('2024-04-08T18:00Z', 'eclipse', 'total solar'));
  assert.ok(has('2024-04-01T12:00Z', 'eclipse-season'));
});

test('void of course ends exactly when the Moon changes sign', () => {
  for (let t = Date.parse('2024-01-01T00:00Z'), found = 0; found < 3; t += 6 * 36e5) {
    const voc = voidOfCourse(new Date(t));
    if (!voc) continue;
    found++;
    const moonSign = (ms) => Math.floor(lon('Moon', new Date(ms)) / 30);
    assert.notEqual(moonSign(+voc.end), moonSign(t));
    assert.equal(moonSign(+voc.end - 10 * 6e4), moonSign(t));
  }
});

test('Rahu Kalam is the 5th eighth of daylight on a Wednesday in NYC', () => {
  const { start, end } = rahuKalam(new Date('2024-06-12T12:00:00'), 40.71, -74.01); // sunrise ~5:25, sunset ~8:29 EDT
  assert.equal(start.getHours(), 12);
  assert.ok(Math.abs((end - start) / 6e4 - 113) < 3, `${(end - start) / 6e4} min`);
  assert.ok(Math.abs(((lon('Sun', new Date('2024-03-20T03:06Z')) + 180) % 360) - 180) < 0.1); // sanity: tropical zodiac, equinox at 0° Aries
});

test('every card has specific text', async () => {
  const { PAIR, CONJ, DEBILITY, LIFE } = await import('./details.js');
  const never = ['Sun-Mercury', 'Sun-Venus', 'Mercury-Venus', 'Neptune-Pluto']; // can't square or oppose in our era
  PLANETS.forEach((a, i) => PLANETS.slice(i + 1).forEach((b) => {
    const key = `${a}-${b}`;
    if (!never.includes(key)) assert.ok(PAIR[key] && LIFE[key], `PAIR ${key}`);
    if ([a, b].some((p) => MALEFICS.includes(p))) assert.ok(CONJ[key] && LIFE[key], `CONJ ${key}`);
  }));
  for (const [id, table] of [['detriment', DETRIMENT], ['fall', FALL]]) {
    for (const [p, signs] of Object.entries(table)) signs.forEach((s) => { const key = `${id}:${p}:${SIGNS[s]}`; assert.ok(DEBILITY[key] && LIFE[key], key); });
  }
  // End to end on dates that hit most card types (incl. Rahu Kalam on a Wednesday in NYC).
  for (const iso of ['2024-04-08T18:00Z', '2024-03-25T12:00Z', '2024-01-25T18:00Z', '2024-10-01T12:00Z', '2025-01-15T12:00Z', '2024-06-12T16:30Z']) {
    for (const e of findExcuses(new Date(iso), rahuKalam(new Date(iso), 40.71, -74.01))) {
      assert.ok(e.more.length, `${iso} ${e.title}: no back`);
      for (const [h, t] of e.more) assert.ok(h && t && !t.includes('undefined'), `${iso} ${e.title}: "${h}"`);
    }
  }
});

// Geocentric apparent ecliptic longitude and latitude of date, distance (AU) and constellation, from NASA/JPL Horizons.
const JPL = {
  '2024-04-08T18:00Z': {
    Sun: [19.386, -0.000, 1.00150, 'Pisces'],
    Moon: [19.183, 0.329, 0.00240499, 'Pisces'],
    Mercury: [24.807, 2.836, 0.60681, 'Pisces'],
    Venus: [4.427, -1.497, 1.64677, 'Pisces'],
    Mars: [343.040, -1.245, 2.06082, 'Aquarius'],
    Jupiter: [49.043, -0.802, 5.85166, 'Aries'],
    Saturn: [344.454, -1.684, 10.51333, 'Aquarius'],
    Uranus: [51.170, -0.271, 20.44176, 'Aries'],
    Neptune: [358.190, -1.222, 30.83258, 'Pisces'],
    Pluto: [301.967, -2.964, 35.19362, 'Capricornus'],
  },
  '2025-09-07T18:00Z': {
    Sun: [165.369, -0.000, 1.00758, 'Leo'],
    Moon: [345.287, -0.281, 0.00247124, 'Aquarius'],
    Mercury: [160.035, 1.790, 1.33042, 'Leo'],
    Venus: [135.690, 0.451, 1.39382, 'Cancer'],
    Mars: [200.319, 0.174, 2.28757, 'Virgo'],
    Jupiter: [109.049, -0.021, 5.66017, 'Gemini'],
    Saturn: [359.540, -2.493, 8.57480, 'Pisces'],
    Uranus: [61.463, -0.210, 19.24358, 'Taurus'],
    Neptune: [1.188, -1.370, 28.91731, 'Pisces'],
    Pluto: [301.664, -3.787, 34.60843, 'Capricornus'],
  },
  '2026-12-30T18:00Z': {
    Sun: [279.046, -0.000, 0.98336, 'Sagittarius'],
    Moon: [188.549, -3.791, 0.00257154, 'Virgo'],
    Mercury: [277.902, -1.634, 1.44248, 'Sagittarius'],
    Venus: [232.246, 3.373, 0.64386, 'Libra'],
    Mars: [159.719, 3.230, 0.92378, 'Leo'],
    Jupiter: [146.516, 0.925, 4.62119, 'Leo'],
    Saturn: [8.286, -2.461, 9.36876, 'Cetus'],
    Uranus: [62.341, -0.141, 18.62763, 'Taurus'],
    Neptune: [1.705, -1.378, 29.98569, 'Pisces'],
    Pluto: [304.315, -4.257, 36.55746, 'Capricornus'],
  },
};

test('pictures put every planet where JPL says it is', () => {
  for (const [iso, bodies] of Object.entries(JPL)) {
    for (const [body, [l, lat, dist, constellation]] of Object.entries(bodies)) {
      const p = position(body, new Date(iso)), at = `${body} ${iso}`;
      assert.ok(Math.abs(((p.lon - l + 540) % 360) - 180) < 0.05, `${at}: longitude ${p.lon}, JPL ${l}`);
      assert.ok(Math.abs(p.lat - lat) < 0.05, `${at}: latitude ${p.lat}, JPL ${lat}`);
      assert.ok(Math.abs(p.dist / dist - 1) < 0.001, `${at}: distance ${p.dist}, JPL ${dist}`);
      assert.equal(p.constellation, constellation, at);
    }
  }
});

test('pictured eclipses match NASA\'s published magnitudes', () => {
  const pictured = (iso) => findExcuses(new Date(iso)).find((e) => e.id === 'eclipse').events[0];
  const solar = (iso) => { const e = pictured(iso), v = solarView(e.at, bestSpot(e)); return { ...v, off: Math.hypot(v.x, v.y) }; };
  const total = solar('2024-04-08T18:00Z');
  assert.ok(total.off < 0.005 && Math.abs(total.moon / total.sun - 1.0566) < 0.003, JSON.stringify(total));
  const partial = solar('2025-03-29T11:00Z');
  assert.ok(Math.abs((partial.sun + partial.moon - partial.off) / (2 * partial.sun) - 0.9376) < 0.005, JSON.stringify(partial));
  for (const [iso, magnitude] of [['2025-09-07T18:00Z', 1.3619], ['2024-09-18T02:00Z', 0.0848]]) {
    const v = lunarShadow(pictured(iso).at);
    assert.ok(Math.abs((v.umbra + 1737.4 - Math.hypot(v.x, v.y)) / 3474.8 - magnitude) < 0.01, `${iso} ${JSON.stringify(v)}`);
  }
});

test('full moon signs are the ones at its peak', () => {
  for (let t = Date.parse('2024-01-01T00:00Z'), found = 0; found < 20; t += 864e5) {
    const e = findExcuses(new Date(t)).find((x) => x.id === 'full-moon');
    if (!e) continue;
    found++;
    assert.equal((SIGNS.indexOf(e.moonSign) - SIGNS.indexOf(e.sunSign) + 12) % 12, 6, `${new Date(t).toISOString()} ${e.moonSign}/${e.sunSign}`);
  }
});

test('eclipse season lists every eclipse in reach', () => {
  const kinds = (iso) => findExcuses(new Date(iso)).find((e) => e.id === 'eclipse-season').events.map((e) => `${e.name} ${e.at.toISOString().slice(0, 10)}`).sort();
  assert.deepEqual(kinds('2029-07-01T00:00Z'), ['partial solar eclipse 2029-07-11', 'total lunar eclipse 2029-06-26']);
  // Three eclipses a fortnight apart, all within 17 days.
  assert.deepEqual(kinds('2020-06-20T00:00Z'), ['annular solar eclipse 2020-06-21', 'penumbral lunar eclipse 2020-06-05', 'penumbral lunar eclipse 2020-07-05']);
});

test('picture labels stay inside the frame', () => {
  for (let t = Date.parse('2022-08-01T12:00Z'); t < Date.parse('2023-04-01'); t += 5 * 864e5) {
    for (const e of findExcuses(new Date(t))) for (const { svg } of illustrate(e)) {
      const w = Number(svg.match(/viewBox="0 0 (\d+)/)[1]);
      for (const [, x, cls, s] of svg.matchAll(/<text x="([-\d.]+)"[^>]*class="(sky-label|sky-small)"[^>]*>([^<]*)/g)) {
        const half = s.length * (cls === 'sky-label' ? 11.5 : 10) * 0.28; // a typical character is a bit over half as wide as it's tall
        assert.ok(x - half >= 0 && Number(x) + half <= w, `${new Date(t).toISOString()} ${e.title}: "${s}" at ${x}`);
      }
    }
  }
});

test('solar eclipse pictures only show touches with the Sun up', () => {
  const picture = (iso) => illustrate(findExcuses(new Date(iso)).find((e) => e.id === 'eclipse'))[0];
  const outlines = (p) => p.svg.match(/sky-ghost/g).length;
  const partial = picture('2025-03-29T11:00Z');
  assert.equal(outlines(partial), 1);
  assert.match(partial.note, /rising there, so only the last touch/);
  assert.equal(outlines(picture('2024-04-08T18:00Z')), 2);
});

test('star catalog and Sun height land in the right place', () => {
  const regulus = stars(new Date('2024-01-01T00:00Z')).find((s) => s.name === 'Regulus');
  assert.ok(Math.abs(regulus.lon - 150.17) < 0.05 && Math.abs(regulus.lat - 0.47) < 0.05, JSON.stringify(regulus)); // 0° Virgo since 2011
  const noon = sunHeight(new Date('2024-06-20T16:58Z'), new Observer(40.71, -74.01, 0));
  assert.ok(Math.abs(noon - (90 - 40.71 + 23.44)) < 0.1, `${noon}`); // solstice noon
});

test('every excuse gets a picture with no broken numbers', () => {
  const seen = new Set();
  for (let t = Date.parse('2023-01-05T16:30Z'); t < Date.parse('2027-06-01'); t += 9.3 * 864e5) {
    const d = new Date(t);
    for (const e of findExcuses(d, { ...rahuKalam(d, 40.71, -74.01), start: d, end: new Date(t + 5e6) })) {
      seen.add(e.id);
      assert.ok(e.life, `${d.toISOString()} ${e.title}: no plain-language line`);
      const pics = illustrate(e);
      assert.ok(pics.length, `${d.toISOString()} ${e.title}: no picture`);
      for (const p of pics) assert.ok(!/NaN|undefined|Infinity|Invalid/.test(JSON.stringify(p)), `${d.toISOString()} ${e.title}`);
    }
  }
  for (const id of ['square', 'opposition', 'conjunction', 'detriment', 'fall', 'full-moon', 'voc', 'eclipse', 'eclipse-season', 'rahu-kalam', 'shadow:Mercury', 'retrograde:Mercury', 'retrograde:Venus', 'retrograde:Mars', 'retrograde:Saturn']) {
    assert.ok(seen.has(id), `never tested ${id}`);
  }
});
