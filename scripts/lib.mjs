// Shared drawing helpers for the profile graphics. No dependencies.
// Text is drawn from glyph outlines in glyphs.json (Bricolage Grotesque 800, JetBrains Mono 700,
// Inter 600; all SIL Open Font License), so every SVG looks the same on every device.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const G = JSON.parse(readFileSync(new URL('./glyphs.json', import.meta.url), 'utf8'));
const FID = { display: 'd', mono: 'm', body: 'b' };

export const C = { cobalt: '#2447e8', orange: '#ff6b35', yellow: '#f9c22e', green: '#17805a', crimson: '#cf2e50' };
export const INK = '#15120f', CREAM = '#fffaf0';
export const inkOn = (color, t) => (color === C.yellow || color === C.orange ? INK : t.paper);

export const THEMES = {
  // Sea day: the light theme of the portfolio site. Blue sky, navy ink, soft shadows.
  light: { name: 'light', bg: '#dcefff', sky: ['#bfe0ff', '#eef7ff'], bg2: '#c6e2fb', surface: '#ffffff', paper: '#ffffff', text: '#0b2545', muted: '#3a506c', edge: '#0b2545', steel: '#0b2545', line: '#a9c8e6', sea: '#2f52e6', wave: '#ffffff', waveOpacity: 0.6, hull: '#0b2545', hullInk: '#dcefff', soft: true },
  dark: { name: 'dark', bg: '#0b1024', bg2: '#161c33', surface: '#1c2340', paper: CREAM, text: '#f3ede2', muted: '#b3ac9f', edge: '#05060a', steel: '#b3ac9f', line: '#2f3545', sea: '#16224d', wave: '#f3ede2', waveOpacity: 0.22, hull: '#e8dfcf', hullInk: '#15120f' },
};

const r1 = (n) => Math.round(n * 10) / 10;

/** One text context per SVG: it collects the glyphs the drawing uses. */
export function makeText() {
  const used = new Map();
  function measure(str, font, size, spacing = 0) {
    const f = G[font], cs = [...str];
    let w = 0;
    cs.forEach((ch, i) => {
      const g = f.glyphs[ch] || f.glyphs['?'];
      w += (g[0] * size) / 1000;
      if (i < cs.length - 1) w += spacing + ((f.kern[ch + cs[i + 1]] || 0) * size) / 1000;
    });
    return w;
  }
  function text(str, x, y, o = {}) {
    const font = o.font || 'body', size = o.size || 20, spacing = o.spacing || 0;
    const f = G[font], s = size / 1000, cs = [...str];
    const w = measure(str, font, size, spacing);
    const x0 = o.anchor === 'middle' ? x - w / 2 : o.anchor === 'end' ? x - w : x;
    let pos = 0, out = '';
    cs.forEach((ch, i) => {
      const key = f.glyphs[ch] ? ch : '?';
      const g = f.glyphs[key];
      if (key !== ' ') {
        const id = FID[font] + key.codePointAt(0);
        used.set(id, g[1]);
        out += '<use href="#' + id + '" x="' + Math.round(pos) + '"/>';
      }
      pos += g[0] + spacing / s + (i < cs.length - 1 ? f.kern[ch + cs[i + 1]] || 0 : 0);
    });
    return '<g transform="translate(' + r1(x0) + ' ' + r1(y) + ') scale(' + s + ')" fill="' + (o.fill || INK) + '"' + (o.opacity ? ' opacity="' + o.opacity + '"' : '') + '>' + out + '</g>';
  }
  const defs = () => [...used].map(([id, d]) => '<path id="' + id + '" d="' + d + '"/>').join('');
  return { text, measure, defs };
}

export function svg(w, h, T, body, o = {}) {
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" role="img" aria-label="' + (o.title || '') + '">' +
    '<title>' + (o.title || '') + '</title><defs>' + T.defs() + (o.defs || '') + '</defs>' + (o.style ? '<style>' + o.style + '</style>' : '') + body + '</svg>\n';
}

/** Rounded scene with a background and a hairline border. */
export function panel(w, h, t, inner, rx = 28) {
  return '<clipPath id="pc"><rect x="2" y="2" width="' + (w - 4) + '" height="' + (h - 4) + '" rx="' + rx + '"/></clipPath>' +
    (t.sky ? '<linearGradient id="sk" x2="0" y2="1"><stop stop-color="' + t.sky[0] + '"/><stop offset=".9" stop-color="' + t.sky[1] + '"/></linearGradient>' : '') +
    '<g clip-path="url(#pc)"><rect width="' + w + '" height="' + h + '" fill="' + (t.sky ? 'url(#sk)' : t.bg) + '"/>' + inner + '</g>' +
    '<rect x="2" y="2" width="' + (w - 4) + '" height="' + (h - 4) + '" rx="' + rx + '" fill="none" stroke="' + t.line + '" stroke-width="3"/>';
}

/** Soft shadow straight below a shape, for the light theme. */
export function softShadow(x, y, w, h, rx, d, extra = '') {
  return [[0.6, 0.18], [1.3, 0.1]].map(([k, o]) => '<rect x="' + r1(x) + '" y="' + r1(y + d * k) + '" width="' + r1(w) + '" height="' + r1(h) + '" rx="' + rx + '" fill="#0b2545" fill-opacity="' + o + '"' + extra + '/>').join('');
}

/** A shipping container: shadow, outline, corrugation ribs and an optional centred label. */
export function box(T, t, x, y, w, h, color, label, o = {}) {
  const sh = o.shadow === undefined ? 5 : o.shadow, sw = o.stroke || 3, rx = o.rx === undefined ? 4 : o.rx;
  let out = '';
  if (sh && t.soft) out += softShadow(x, y, w, h, rx, sh);
  else if (sh) out += '<rect x="' + r1(x + sh) + '" y="' + r1(y + sh) + '" width="' + r1(w) + '" height="' + r1(h) + '" rx="' + rx + '" fill="' + t.edge + '"/>';
  out += '<rect x="' + r1(x) + '" y="' + r1(y) + '" width="' + r1(w) + '" height="' + r1(h) + '" rx="' + rx + '" fill="' + color + '" stroke="' + t.edge + '" stroke-width="' + sw + '"/>';
  const step = o.ribStep || 12;
  if (o.ribs !== false) {
    let d = '';
    for (let i = step; i < w - 2; i += step) d += 'M' + r1(x + i) + ' ' + r1(y + 7) + 'V' + r1(y + h - 7);
    out += '<path d="' + d + '" stroke="#000" stroke-opacity="' + (o.ribOpacity || 0.15) + '" stroke-width="2" fill="none"/>';
  }
  if (label) {
    const size = o.size || 15.5;
    out += T.text(label, x + w / 2, y + h / 2 + size * 0.36, { font: o.font || 'mono', size, fill: inkOn(color, t), anchor: 'middle', spacing: o.spacing === undefined ? 0.6 : o.spacing });
  }
  return out;
}

/** A wavy line from x1 to x2. */
export function wave(x1, x2, y, color, o = {}) {
  const step = o.step || 22, amp = o.amp || 6;
  let d = 'M' + x1 + ' ' + y + ' q' + step / 2 + ' ' + -amp + ' ' + step + ' 0';
  for (let x = x1 + step; x < x2; x += step) d += ' t' + step + ' 0';
  return '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="' + (o.width || 3) + '" stroke-linecap="round"' + (o.cls ? ' class="' + o.cls + '"' : '') + (o.opacity ? ' opacity="' + o.opacity + '"' : '') + '/>';
}

/** A small cargo ship, bow to the right. (x, y) is the left end of the deck line; about 170 wide at scale 1. */
export function ship(t, x, y, s = 1) {
  const cols = [C.cobalt, C.orange, C.green, C.yellow, C.crimson];
  let cargo = '';
  [[44, -22, 0], [72, -22, 1], [100, -22, 2], [44, -44, 3], [72, -44, 4]].forEach(([cx, cy, i]) => {
    cargo += '<rect x="' + cx + '" y="' + cy + '" width="26" height="20" rx="2" fill="' + cols[i] + '" stroke="' + t.edge + '" stroke-width="2.5"/>';
  });
  return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
    '<rect x="8" y="-52" width="28" height="52" rx="3" fill="' + t.paper + '" stroke="' + t.edge + '" stroke-width="3"/>' +
    '<rect x="14" y="-44" width="16" height="9" rx="2" fill="' + C.cobalt + '"/>' +
    '<rect x="16" y="-68" width="10" height="16" fill="' + C.crimson + '" stroke="' + t.edge + '" stroke-width="2.5"/>' + cargo +
    '<path d="M0 0H170L150 34H16Z" fill="' + t.hull + '" stroke="' + t.edge + '" stroke-width="3" stroke-linejoin="round"/>' +
    '<path d="M9 20H158" stroke="' + C.crimson + '" stroke-width="6"/></g>';
}

export function save(dir, name, content) {
  mkdirSync(dir, { recursive: true });
  writeFileSync(dir + '/' + name, content);
}
