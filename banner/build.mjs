// Builds assets/banner-light.png and assets/banner-dark.png.
// Usage: node banner/build.mjs <dir with @fontsource-variable packages> <output dir for the two .html files>
// Then screenshot each .html with headless Chrome at 2x:
//   google-chrome-stable --headless=new --force-device-scale-factor=2 --default-background-color=00000000 \
//     --window-size=1280,420 --screenshot=assets/banner-light.png file://<out dir>/banner-light.html
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { join, resolve } from 'node:path';

const [fontDir, outDir] = process.argv.slice(2);
if (!fontDir || !outDir) { console.error('usage: node banner/build.mjs <fontsource dir> <out dir>'); process.exit(1); }
const font = (p) => pathToFileURL(resolve(fontDir, p)).href;

const W = 1280, H = 420;
const C = { cobalt: '#2447e8', orange: '#ff6b35', yellow: '#f9c22e', green: '#17805a', crimson: '#cf2e50' };
const themes = {
  light: { bg: '#f3ede2', quay: '#e8dfcf', text: '#15120f', muted: '#574f44', edge: '#15120f', steel: '#15120f', border: '#cfc5b3', chip: '#fffaf0' },
  dark:  { bg: '#0b1024', quay: '#161c33', text: '#f3ede2', muted: '#b3ac9f', edge: '#05060a', steel: '#b3ac9f', border: '#2f3545', chip: '#1c2340' },
};

const BW = 150, BH = 64;
function box(x, y, color, label, t) {
  const ink = color === C.yellow ? '#15120f' : '#fffaf0';
  let ribs = '';
  for (let i = 12; i < BW; i += 12) ribs += '<line x1="' + (x + i) + '" y1="' + (y + 7) + '" x2="' + (x + i) + '" y2="' + (y + BH - 7) + '" stroke="#000" stroke-opacity=".16" stroke-width="2"/>';
  return '<rect x="' + (x + 5) + '" y="' + (y + 5) + '" width="' + BW + '" height="' + BH + '" rx="4" fill="' + t.edge + '"/>' +
    '<rect x="' + x + '" y="' + y + '" width="' + BW + '" height="' + BH + '" rx="4" fill="' + color + '" stroke="' + t.edge + '" stroke-width="3"/>' + ribs +
    '<text x="' + (x + BW / 2) + '" y="' + (y + BH / 2 + 6) + '" text-anchor="middle" class="mono" font-size="15.5" font-weight="800" fill="' + ink + '" letter-spacing=".6">' + label + '</text>';
}

function sky(name, t) {
  if (name === 'light') {
    const cloud = (x, y, s) => '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" fill="#fffaf0" stroke="' + t.edge + '" stroke-width="2.5"><path d="M0 30 a18 18 0 0 1 22 -20 a24 24 0 0 1 44 -2 a18 18 0 0 1 26 22 z"/></g>';
    return '<circle cx="655" cy="96" r="40" fill="' + C.yellow + '" stroke="' + t.edge + '" stroke-width="3"/>' + cloud(560, 150, 1) + cloud(985, 96, .8);
  }
  const stars = [[520,60,2.2],[590,150,1.6],[700,200,2],[770,120,1.5],[860,170,1.8],[930,110,2.2],[1010,150,1.5],[470,130,1.4],[1190,120,1.8],[380,48,1.6],[240,60,1.3],[1110,200,1.4],[610,250,1.3],[700,300,1.5]];
  return stars.map(([x, y, r]) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#f3ede2" opacity=".85"/>').join('') +
    '<circle cx="655" cy="96" r="38" fill="#f3ede2"/><circle cx="672" cy="84" r="34" fill="' + t.bg + '"/>';
}

function svg(name) {
  const t = themes[name];
  const quayY = 362;
  const rows = [
    [760, quayY - BH, C.cobalt, 'KUBERNETES'], [916, quayY - BH, C.orange, 'TERRAFORM'], [1072, quayY - BH, C.green, 'CLOUDNATIVEPG'],
    [760, quayY - 2 * BH - 6, C.yellow, 'CILIUM'], [916, quayY - 2 * BH - 6, C.crimson, 'PROMETHEUS'],
    [760, quayY - 3 * BH - 12, C.cobalt, 'DOCKER'],
  ];
  const hx = 1072, hy = 128;               // container on the hook
  const beamY = 52;
  const crane =
    '<g stroke="' + t.steel + '" stroke-width="6" stroke-linecap="round" fill="none">' +
    '<line x1="722" y1="' + beamY + '" x2="1252" y2="' + beamY + '"/>' +
    '<line x1="738" y1="' + beamY + '" x2="738" y2="' + quayY + '"/><line x1="1240" y1="' + beamY + '" x2="1240" y2="' + quayY + '"/>' +
    '</g><g stroke="' + t.steel + '" stroke-width="3" fill="none">' +
    '<line x1="738" y1="' + (beamY + 44) + '" x2="782" y2="' + beamY + '"/><line x1="1240" y1="' + (beamY + 44) + '" x2="1196" y2="' + beamY + '"/>' +
    '<line x1="' + (hx + 40) + '" y1="' + (beamY + 14) + '" x2="' + (hx + 22) + '" y2="' + hy + '"/><line x1="' + (hx + BW - 40) + '" y1="' + (beamY + 14) + '" x2="' + (hx + BW - 22) + '" y2="' + hy + '"/>' +
    '</g><rect x="' + (hx + 30) + '" y="' + (beamY - 10) + '" width="' + (BW - 60) + '" height="24" rx="4" fill="' + C.yellow + '" stroke="' + t.edge + '" stroke-width="3"/>' +
    '<rect x="' + (hx + 10) + '" y="' + (hy - 8) + '" width="' + (BW - 20) + '" height="10" rx="2" fill="' + t.steel + '"/>';
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '">' +
    '<defs><clipPath id="r"><rect x="2" y="2" width="' + (W - 4) + '" height="' + (H - 4) + '" rx="28"/></clipPath></defs>' +
    '<g clip-path="url(#r)">' +
    '<rect width="' + W + '" height="' + H + '" fill="' + t.bg + '"/>' + sky(name, t) +
    '<rect x="0" y="' + quayY + '" width="' + W + '" height="' + (H - quayY) + '" fill="' + t.quay + '"/>' +
    '<line x1="0" y1="' + quayY + '" x2="' + W + '" y2="' + quayY + '" stroke="' + (name === 'light' ? t.edge : t.border) + '" stroke-width="3"/>' +
    crane + rows.map((r) => box(r[0], r[1], r[2], r[3], t)).join('') + box(hx, hy, C.orange, 'FLUXCD', t) +
    // role chip
    '<rect x="69" y="67" width="318" height="50" rx="25" fill="' + t.edge + '"/>' +
    '<rect x="64" y="62" width="318" height="50" rx="25" fill="' + C.yellow + '" stroke="' + t.edge + '" stroke-width="3"/>' +
    '<text x="223" y="97" text-anchor="middle" class="mono" font-size="27" font-weight="800" fill="#15120f" letter-spacing="2.5">DEVOPS ENGINEER</text>' +
    '<text x="58" y="222" class="display" font-size="112" font-weight="800" fill="' + t.text + '" letter-spacing="-3">Chandan</text>' +
    '<text x="58" y="326" class="display" font-size="112" font-weight="800" fill="' + t.text + '" letter-spacing="-3">Teekinavar</text>' +
    '<text x="64" y="399" class="mono" font-size="19" font-weight="600" fill="' + t.muted + '" letter-spacing="1">KUBERNETES · GITOPS · TERRAFORM · AWS · GCP · AZURE</text>' +
    '</g><rect x="2" y="2" width="' + (W - 4) + '" height="' + (H - 4) + '" rx="28" fill="none" stroke="' + t.border + '" stroke-width="3"/></svg>';
}

for (const name of ['light', 'dark']) {
  const html = '<!doctype html><meta charset="utf-8"><style>' +
    '@font-face{font-family:Bricolage;src:url("' + font('bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2') + '");font-weight:200 800}' +
    '@font-face{font-family:JBM;src:url("' + font('jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2') + '");font-weight:100 800}' +
    'html,body{margin:0;background:transparent}svg{display:block}.display{font-family:Bricolage}.mono{font-family:JBM}</style>' + svg(name);
  writeFileSync(join(outDir, 'banner-' + name + '.html'), html);
}
