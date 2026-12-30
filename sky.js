// The picture on the back of each card. Everything plotted is computed for the card's own moment with Astronomy
// Engine (planets, Moon, orbits, eclipse shadows) or comes from the star catalog in stars.js. Nothing is placed by hand.
// Same rule as details.js: if a picture has to distort something (like distance), its caption says so.
import * as A from 'astronomy-engine';
import { STARS } from './stars.js';
import { DAY, GLYPH, PLANETS, SIGNS, deg, fmt, fmtDay, fmtTime, wrap } from './excuses.js';

const RAD = Math.PI / 180;
const SUN_KM = 695700, MOON_KM = 1737.4, SHADOW_EARTH_KM = 6459; // Earth plus 88 km of atmosphere, as Astronomy Engine uses for eclipses

const n1 = (x) => x.toFixed(1);
const text = (x, y, s, cls = '', extra = '') => `<text x="${n1(x)}" y="${n1(y)}" class="${cls}" ${extra}>${s}</text>`;
const line = (pts, cls) => `<path d="M${pts.map(([x, y]) => `${n1(x)} ${n1(y)}`).join('L')}" class="${cls}"/>`;
const circle = (x, y, r, cls = '', inner = '') => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${r.toFixed(2)}" class="${cls}">${inner}</circle>`;
const svg = (w, h, label, body) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">${body}</svg>`;
const day = (d) => d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
let ids = 0; // SVG clip ids have to be unique on the page

// J2000 equatorial vector -> true ecliptic of date, the frame the zodiac signs are measured in.
const ecliptic = (v, rot) => A.SphereFromVector(A.RotateVector(rot, v)); // { lon, lat, dist }

// Where a body is as seen from the center of the Earth: ecliptic longitude/latitude (degrees), distance (AU), and the
// constellation (official IAU boundaries) behind it.
export function position(body, date) {
  const v = body === 'Moon' ? A.GeoMoon(date) : A.GeoVector(body, date, true), eq = A.EquatorFromVector(v);
  return { ...ecliptic(v, A.Rotation_EQJ_ECT(date)), constellation: A.Constellation(eq.ra, eq.dec).name };
}

// Catalog stars in the ecliptic frame of the date, so precession since 2000 is included.
export function stars(date) {
  const rot = A.Rotation_EQJ_ECT(date), t = A.MakeTime(date);
  return STARS.map(([ra, dec, mag, name]) => ({ ...ecliptic(A.VectorFromSphere(new A.Spherical(dec, ra, 1), t), rot), mag, name }));
}
const starSize = (mag) => Math.max(0.6, 2.8 - mag * 0.42);
// All the stars as one shape: hundreds of separate circles are slow to paint while a card turns. Takes [x, y, radius].
const starField = (dots) => `<path d="${dots.map(([x, y, r]) => `M${(x - r).toFixed(2)} ${y.toFixed(2)}a${r.toFixed(2)} ${r.toFixed(2)} 0 1 0 ${(2 * r).toFixed(2)} 0a${r.toFixed(2)} ${r.toFixed(2)} 0 1 0 ${(-2 * r).toFixed(2)} 0`).join('')}" class="sky-star"/>`;

// Puts labels next to their points, trying spots around each until one doesn't cover an earlier label or point.
function labeler(w, h) {
  const boxes = [];
  const hits = (b) => b[0] < 2 || b[1] < 2 || b[2] > w - 2 || b[3] > h - 2 || boxes.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]);
  return {
    block: (x, y, r) => boxes.push([x - r, y - r, x + r, y + r]),
    put(x, y, s, cls, optional = false) {
      const size = cls === 'sky-label' ? 11.5 : 10; // the font sizes in index.html
      const tw = s.replace(/\uFE0E/g, '').length * size * 0.6 + 2;
      for (const gap of [7, 11, 18, 27, 38]) {
        for (const a of [0, 180, -90, 90, -45, 45, -135, 135]) {
          const cx = x + Math.cos(a * RAD) * (gap + tw / 2), cy = y + Math.sin(a * RAD) * (gap + size / 2);
          const b = [cx - tw / 2, cy - size / 2, cx + tw / 2, cy + size / 2];
          if (hits(b)) continue;
          boxes.push(b);
          return text(cx, cy + size * 0.36, s, cls);
        }
      }
      // No free spot: cover something rather than run off the edge.
      return optional ? '' : text(Math.min(Math.max(x, tw / 2 + 2), w - tw / 2 - 2), Math.max(y - 8, size + 2), s, cls);
    },
  };
}

function fact(body, p) {
  const km = p.dist * A.KM_PER_AU;
  const far = body === 'Moon' ? `${Math.round(km / 1000) * 1000}`.replace(/(\d{3})$/, ',$1') + ' km'
    : `${p.dist.toFixed(p.dist < 10 ? 2 : 1)} AU (${km >= 1e9 ? `${(km / 1e9).toFixed(1)} billion` : `${Math.round(km / 1e6)} million`} km)`;
  return { name: body, text: `${deg(p.lon)}, ${far} from Earth, in front of the constellation ${p.constellation}` };
}

const orbitCache = new Map();
function orbit(body, date) {
  const key = `${body}${Math.round(+date / 36e5)}`;
  if (!orbitCache.has(key)) {
    const rot = A.Rotation_EQJ_ECT(date), earth = A.HelioVector('Earth', date), t = A.MakeTime(date), n = 120;
    orbitCache.set(key, Array.from({ length: n + 1 }, (_, i) => {
      const v = A.HelioVector(body, new Date(+date + (i / n - 0.5) * A.PlanetOrbitalPeriod(body) * DAY));
      return ecliptic(new A.Vector(v.x - earth.x, v.y - earth.y, v.z - earth.z, t), rot);
    }));
  }
  return orbitCache.get(key);
}

// Earth in the middle, everything else in its true direction. `show` lists the planets the card is about.
function wheel(date, show, { angle, sign } = {}) {
  const C = 180, R = 128, near = show.includes('Moon') ? 0.001 : 0.15; // the Moon needs a finer scale to come off the Earth
  const r = (dist) => R * Math.log(1 + dist / near) / Math.log(1 + 52 / near);
  const at = (l, rad) => [C - rad * Math.cos(l * RAD), C + rad * Math.sin(l * RAD)]; // 0° Aries at left, counterclockwise: seen from the north
  const wedge = (from, to, r0, r1, cls) => {
    const big = to - from > 180 ? 1 : 0, [a, b, c, d] = [at(from, r1), at(to, r1), at(to, r0), at(from, r0)].map((p) => p.map(n1).join(' '));
    return `<path class="${cls}" d="M${a}A${r1} ${r1} 0 ${big} 0 ${b}L${c}A${r0} ${r0} 0 ${big} 1 ${d}Z"/>`;
  };
  let s = '';
  if (sign !== undefined) s += wedge(sign * 30, sign * 30 + 30, 0, 176, 'sky-hot');
  for (const rad of [134, 158, 176]) s += circle(C, C, rad, 'sky-ring');
  SIGNS.forEach((name, i) => {
    s += line([at(i * 30, 134), at(i * 30, 176)], 'sky-ring');
    const [x, y] = at(i * 30 + 15, 167), up = y < C;
    const turn = Math.atan2(y - C, x - C) / RAD + (up ? 90 : -90);
    s += text(0, 3.3, name, i === sign ? 'sky-sign sky-on' : 'sky-sign', `transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(turn)})"`);
  });
  s += starField(stars(date).filter((st) => Math.abs(st.lat) <= 11 && st.mag < 5).map((st) => [...at(st.lon, 146 + st.lat), starSize(st.mag) * 0.7]));
  for (const p of PLANETS.slice(1)) s += line(orbit(p, date).map((o) => at(o.lon, r(o.dist))), show.includes(p) ? 'sky-orbit sky-on' : 'sky-orbit');

  const lab = labeler(360, 360), pos = {};
  for (const p of [...PLANETS, ...(show.includes('Moon') ? ['Moon'] : [])]) {
    pos[p] = position(p, date);
    pos[p].xy = at(pos[p].lon, r(pos[p].dist));
    lab.block(...pos[p].xy, 5);
  }
  lab.block(C, C, 6);
  show.forEach((p, i) => { s += line([[C, C], at(pos[p].lon, 158)], `sky-ray sky-c${i}`); });
  if (angle) {
    const d = wrap(pos[show[1]].lon - pos[show[0]].lon), from = d > 0 ? pos[show[0]].lon : pos[show[1]].lon, rad = 26;
    const pts = Array.from({ length: 41 }, (_, i) => at(from + Math.abs(d) * i / 40, rad));
    s += line(pts, 'sky-arc');
    s += lab.put(...at(from + Math.abs(d) / 2, rad), `${n1(Math.abs(d))}°`, 'sky-label');
  }
  s += circle(C, C, 4, 'sky-earth', '<title>Earth</title>');
  for (const p of show) s += lab.put(...pos[p].xy, p, 'sky-label');
  s += lab.put(C, C, 'Earth', 'sky-small');
  for (const p of Object.keys(pos)) {
    const i = show.indexOf(p);
    s += circle(...pos[p].xy, i < 0 ? 2.5 : 5, i < 0 ? 'sky-other' : `sky-dot sky-c${i}`, `<title>${p}: ${deg(pos[p].lon)}, ${pos[p].dist.toFixed(2)} AU</title>`);
    if (i < 0) s += lab.put(...pos[p].xy, `${GLYPH[p]}\uFE0E`, 'sky-small');
  }
  const facts = show.map((p) => fact(p, pos[p]));
  return {
    svg: svg(360, 360, `Map of the solar system around Earth. ${facts.map((f) => `${f.name}: ${f.text}`).join('. ')}.`, s),
    facts,
    note: 'Seen from above the solar system’s north side, with Earth in the middle. Directions are exact; distances are squeezed onto a logarithmic scale so everything fits. The loops are the real orbits, bent by that scale. The dots in the outer ring are real stars. Signs are equal 30° slices counted from the March equinox, so they no longer line up with the constellations they were named after.',
  };
}

// A piece of the real sky along the zodiac, as wide as the path crossing it. East (later signs) is on the left, as it
// looks from the Northern Hemisphere. `marks` are [date, label]; `hot` is the [start, end] of the highlighted part.
function strip(body, date, from, to, { hot, marks, zone }) {
  const W = 360, H = 190, P = 164; // P: bottom of the sky; the sign scale sits under it
  const N = 160, path = Array.from({ length: N + 1 }, (_, i) => {
    const d = new Date(+from + (to - from) * i / N);
    return { d, ...position(body, d) };
  });
  const base = path[0].lon, off = path.map((p) => wrap(p.lon - base));
  const lo = Math.min(...off), hi = Math.max(...off), span = Math.max(hi - lo, 8) * 1.12;
  const mid = (lo + hi) / 2, lats = path.map((p) => p.lat), latMid = (Math.min(...lats) + Math.max(...lats)) / 2;
  const k = W / span; // pixels per degree, the same both ways, so the loop keeps its true shape
  const px = (l) => W / 2 - (l - base - mid) * k; // for longitudes already counted on from `base`
  const X = (l) => px(base + wrap(l - base)), Y = (lat) => P / 2 - (lat - latMid) * k;
  const id = `sky${ids++}`, lab = labeler(W, P);
  let s = `<clipPath id="${id}"><rect width="${W}" height="${P}"/></clipPath><g clip-path="url(#${id})"><rect width="${W}" height="${P}" class="sky-bg"/>`;
  if (zone) s += `<rect x="${n1(X(zone[1]))}" y="0" width="${n1(X(zone[0]) - X(zone[1]))}" height="${P}" class="sky-hot"/>`;
  s += line([[0, Y(0)], [W, Y(0)]], 'sky-ecliptic');
  const visible = stars(date).filter((st) => { const x = X(st.lon), y = Y(st.lat); return x > 0 && x < W && y > 0 && y < P; });
  s += starField(visible.map((st) => [X(st.lon), Y(st.lat), starSize(st.mag)]));

  const seg = (keep, cls) => { const pts = path.filter((p) => keep(p.d)).map((p) => [X(p.lon), Y(p.lat)]); return pts.length > 1 ? line(pts, cls) : ''; };
  s += seg(() => true, 'sky-path');
  s += seg((d) => d >= hot[0] && d <= hot[1], 'sky-path sky-c0');
  path.forEach((p, i) => { if (i % 4 === 0) lab.block(X(p.lon), Y(p.lat), 3); });
  const now = position(body, date), nxy = [X(now.lon), Y(now.lat)];
  s += circle(...nxy, 5, 'sky-dot sky-c0');
  s += lab.put(...nxy, 'Now', 'sky-label');
  for (const [d, label] of marks) {
    const p = position(body, d);
    s += circle(X(p.lon), Y(p.lat), 2.5, 'sky-other') + lab.put(X(p.lon), Y(p.lat), label, 'sky-label');
  }
  for (const st of visible) if (st.name) s += lab.put(X(st.lon), Y(st.lat), st.name, 'sky-small', true);
  s += '</g>';

  // Constellations actually behind the path, from the IAU boundaries.
  const names = [...new Set(path.map((p) => p.constellation))];
  s += line([[0, P], [W, P]], 'sky-ring');
  const left = base + mid + span / 2, right = base + mid - span / 2;
  for (let i = Math.floor(right / 30); i * 30 < left; i++) { // one sign scale along the bottom
    const a = Math.max(right, i * 30), b = Math.min(left, i * 30 + 30);
    if (i * 30 > right) s += line([[px(i * 30), 0], [px(i * 30), H]], 'sky-border');
    const name = SIGNS[((i % 12) + 12) % 12];
    if ((b - a) * k > name.length * 6 + 6) s += text(px((a + b) / 2), H - 9, name, 'sky-sign');
  }
  return {
    svg: svg(W, H, `${body}'s real path across the stars, ${day(from)} to ${day(to)}. Now at ${deg(now.lon)}.`, s),
    facts: [fact(body, now)],
    note: `${body === 'Moon' ? 'The Moon' : body}’s actual path from ${fmtDay(from)} to ${fmtDay(to)}, against real stars. It passes in front of ${new Intl.ListFormat('en').format(names)}. East is left, as it looks facing south from the Northern Hemisphere. The dashed line is the Sun’s yearly path; the labels underneath are zodiac signs, not constellations.`,
  };
}

// --- Eclipses ---
const dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
const minus = (a, b) => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
const scale = (a, k) => ({ x: a.x * k, y: a.y * k, z: a.z * k });
const unit = (a) => scale(a, 1 / Math.sqrt(dot(a, a)));
const cross = (a, b) => ({ x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x });
const POLE = { x: 0, y: -0.3977772, z: 0.9174821 }; // north pole of the ecliptic, J2000
// Screen axes for someone looking along `dir` with ecliptic north up.
function screen(dir) {
  const right = unit(cross(dir, POLE)), up = cross(right, dir);
  return (v) => [dot(v, right), -dot(v, up)];
}

// The Moon against Earth's shadow, in km, on the plane through the Moon.
export function lunarShadow(date) {
  const sun = A.GeoVector('Sun', date, true), moon = A.GeoMoon(date), axis = unit(scale(sun, -1));
  const along = dot(moon, axis), u = along / Math.sqrt(dot(sun, sun));
  const [x, y] = screen(axis)(minus(moon, scale(axis, along)));
  return {
    x: x * A.KM_PER_AU, y: y * A.KM_PER_AU,
    umbra: SUN_KM - (1 + u) * (SUN_KM - SHADOW_EARTH_KM), penumbra: -SUN_KM + (1 + u) * (SUN_KM + SHADOW_EARTH_KM),
  };
}

// The spot on Earth where a solar eclipse is deepest at its peak. For partial eclipses the shadow's axis misses the
// Earth, so it's the point of the surface nearest to the axis.
export function bestSpot(e) {
  if (e.latitude !== undefined) return new A.Observer(e.latitude, e.longitude, 0);
  const sun = A.GeoVector('Sun', e.at, true), moon = A.GeoMoon(e.at), axis = unit(minus(moon, sun));
  const foot = scale(unit(minus(moon, scale(axis, dot(moon, axis)))), 6371 / A.KM_PER_AU);
  const o = A.VectorObserver(new A.Vector(foot.x, foot.y, foot.z, A.MakeTime(e.at)), false);
  return new A.Observer(o.latitude, o.longitude, 0);
}

// Sun and Moon as seen from a spot on Earth, in degrees: the Moon's offset from the Sun's center, and both radii.
export function solarView(date, spot) {
  const eye = A.ObserverVector(date, spot, false);
  const sun = minus(A.GeoVector('Sun', date, true), eye), moon = minus(A.GeoMoon(date), eye);
  const size = (v, km) => Math.asin(km / A.KM_PER_AU / Math.sqrt(dot(v, v))) / RAD;
  const [x, y] = screen(unit(sun))(unit(moon));
  return { x: x / RAD, y: y / RAD, sun: size(sun, SUN_KM), moon: size(moon, MOON_KM) };
}

const eclipseName = (e) => `${e.name}, ${fmt(e.at)}`;

function lunarEclipse(e) {
  const W = 360, H = 230, step = e.minutes * 6e4;
  const [a, m, b] = [-1, 0, 1].map((i) => lunarShadow(new Date(+e.at + i * step)));
  const k = Math.min(W / 2 / (Math.max(Math.hypot(a.x, a.y), Math.hypot(b.x, b.y)) + MOON_KM * 1.3), H / 2 / Math.max(m.penumbra * 1.05, Math.max(...[a, m, b].map((v) => Math.abs(v.y))) + MOON_KM * 1.1));
  const p = (v) => [W / 2 + v.x * k, H / 2 + v.y * k], id = `sky${ids++}`;
  let s = `<rect width="${W}" height="${H}" class="sky-bg"/>${circle(W / 2, H / 2, m.penumbra * k, 'sky-penumbra')}${circle(W / 2, H / 2, m.umbra * k, 'sky-umbra')}`;
  s += line([p(a), p(b)], 'sky-ecliptic') + circle(...p(a), MOON_KM * k, 'sky-ghost') + circle(...p(b), MOON_KM * k, 'sky-ghost');
  s += `<clipPath id="${id}">${circle(...p(m), MOON_KM * k)}</clipPath>${circle(...p(m), MOON_KM * k, 'sky-moon')}`;
  s += `<g clip-path="url(#${id})">${circle(W / 2, H / 2, m.umbra * k, 'sky-blood')}</g>`;
  s += [['penumbra', m.penumbra, 13], ['umbra', m.umbra, 14]].map(([name, rad, inset]) => text(W / 2, H / 2 + (m.y > 0 ? inset - rad * k : rad * k - inset + 8), name, 'sky-small')).join(''); // on the side the Moon isn't
  s += [[a, -1], [b, 1]].map(([v, i]) => text(p(v)[0], p(v)[1] + (v.y > 0 ? -1 : 1) * MOON_KM * k + (v.y > 0 ? -6 : 13), fmtTime(new Date(+e.at + i * step)), 'sky-small')).join('');
  return {
    svg: svg(W, H, `The Moon's path through Earth's shadow: ${eclipseName(e)}.`, s),
    note: `The Moon crossing Earth’s shadow: ${eclipseName(e)}. The Moon, the dark inner shadow (umbra) and the faint outer one (penumbra) are to scale. Drawn at first contact, deepest point and last contact, in your local time. Ecliptic north is up.`,
  };
}

function solarEclipse(e) {
  const W = 360, H = 230, spot = bestSpot(e), see = (min) => solarView(new Date(+e.at + min * 6e4), spot);
  const contact = (dir) => { let i = 0, v; do v = see(dir * ++i); while (Math.hypot(v.x, v.y) < v.sun + v.moon && i < 200); return { ...v, up: sunHeight(new Date(+e.at + dir * i * 6e4), spot) > 0 }; };
  const m = see(0), a = contact(-1), b = contact(1);
  const k = Math.min(W / 2 / (Math.max(Math.abs(a.x), Math.abs(b.x), m.sun) + m.moon * 1.15), H / 2 / (Math.max(...[a, m, b].map((v) => Math.abs(v.y) + v.moon), m.sun) * 1.08));
  const p = (v) => [W / 2 + v.x * k, H / 2 + v.y * k];
  let s = `<rect width="${W}" height="${H}" class="sky-bg"/>${circle(W / 2, H / 2, m.sun * k, 'sky-sun')}`;
  s += circle(...p(m), m.moon * k, 'sky-newmoon') + line([a, m, b].filter((v) => v === m || v.up).map(p), 'sky-ecliptic') + circle(W / 2, H / 2, m.sun * k, 'sky-sunedge');
  for (const v of [a, b]) if (v.up) s += circle(...p(v), v.moon * k, 'sky-ghost');
  const touches = a.up && b.up ? 'The outlines show the Moon as it first and last touches the Sun.'
    : `The Sun is ${a.up ? 'setting' : 'rising'} there, so only the ${a.up ? 'first' : 'last'} touch is outlined; the ${a.up ? 'last' : 'first'} happens below the horizon.`;
  const where = `${Math.abs(spot.latitude).toFixed(0)}°${spot.latitude < 0 ? 'S' : 'N'}, ${Math.abs(spot.longitude).toFixed(0)}°${spot.longitude < 0 ? 'W' : 'E'}`;
  return {
    svg: svg(W, H, `The Moon crossing the Sun: ${eclipseName(e)}, seen from ${where}.`, s),
    note: `The Moon (dark) over the Sun (gold outline): ${eclipseName(e)}. This is the view from ${where}, where it’s deepest at that moment, not from where you are. Sizes and positions are to scale. ${touches} Ecliptic north is up.`,
  };
}
const eclipse = (e) => (e.type === 'lunar' ? lunarEclipse(e) : solarEclipse(e));

// The Sun's height through the visitor's day, cut into the eight parts Rahu Kalam is counted in.
export const sunHeight = (date, spot) => {
  const q = A.Equator('Sun', date, spot, true, true);
  return A.Horizon(date, spot, q.ra, q.dec, 'normal').altitude;
};
function sunArc(date, rk) {
  const W = 360, H = 180, G = 150, spot = new A.Observer(rk.latitude, rk.longitude, 0), len = rk.set - rk.rise;
  const alts = Array.from({ length: 65 }, (_, i) => Math.max(0, sunHeight(new Date(+rk.rise + len * i / 64), spot)));
  const top = Math.max(...alts), X = (d) => 20 + 320 * (d - rk.rise) / len, Y = (alt) => G - alt / 90 * 135;
  let s = `<rect width="${W}" height="${G}" class="sky-bg"/><rect x="${n1(X(rk.start))}" y="0" width="40" height="${G}" class="sky-hot"/>`;
  for (let i = 0; i <= 8; i++) s += line([[20 + i * 40, G - 6], [20 + i * 40, G]], 'sky-ring');
  s += line([[0, G], [W, G]], 'sky-ring') + line(alts.map((a, i) => [20 + i * 5, Y(a)]), 'sky-path');
  s += circle(X(date), Y(Math.max(0, sunHeight(date, spot))), 6, 'sky-dot sky-c0', '<title>The Sun now</title>');
  s += text(20, H - 14, fmtTime(rk.rise), 'sky-small', 'style="text-anchor:start"') + text(340, H - 14, fmtTime(rk.set), 'sky-small', 'style="text-anchor:end"');
  s += text(X(rk.start) + 20, 14, 'Rahu', 'sky-label');
  return {
    svg: svg(W, H, `The Sun's height above your horizon today, with Rahu Kalam from ${fmtTime(rk.start)} to ${fmtTime(rk.end)}.`, s),
    note: `The Sun’s real height above your horizon today, sunrise to sunset, peaking at ${Math.round(top)}°. The top of the picture is close to straight overhead. The dot is the Sun now, and the shaded eighth belongs to Rahu.`,
  };
}

// Pictures for one excuse from findExcuses(): [{ svg, facts?: [{ name, text }], note }]
export function illustrate(e) {
  const at = (d, days) => new Date(+d + days * DAY);
  switch (e.id.split(':')[0]) {
    case 'square':
    case 'opposition':
    case 'conjunction':
      return [wheel(e.date, [e.a, e.b], { angle: e.id !== 'conjunction' })];
    case 'detriment':
    case 'fall':
      return [wheel(e.date, [e.planet], { sign: SIGNS.indexOf(e.sign) })];
    case 'full-moon':
      return [wheel(e.date, ['Moon', 'Sun'], { angle: true })];
    case 'retrograde':
    case 'shadow': {
      const [start, end] = e.retro, pad = (end - start) / DAY * 0.9;
      return [strip(e.planet, e.date, at(start, -pad), at(end, pad), {
        hot: e.retro, zone: e.zone,
        marks: [[start, `Turns back ${day(start)}`], [end, `Turns forward ${day(end)}`]],
      })];
    }
    case 'voc':
      return [strip('Moon', e.date, e.date, at(e.end, 0.1), { hot: [e.date, e.end], marks: [[e.end, `Enters ${e.next}`]] })];
    case 'eclipse':
    case 'eclipse-season':
      return e.events.map(eclipse);
    case 'rahu-kalam':
      return [sunArc(e.date, e.window)];
    default:
      return [];
  }
}
