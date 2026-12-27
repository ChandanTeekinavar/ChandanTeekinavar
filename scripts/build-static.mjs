// Builds the static profile graphics into assets/: banner, stats, stack, route and pass,
// each in a light and a dark version, and (except the banner) a narrow version for phones.
// Usage: node scripts/build-static.mjs
import { C, INK, THEMES, inkOn, makeText, svg, panel, box, softShadow, wave, ship, save } from './lib.mjs';
import { fileURLToPath } from 'node:url';

const OUT = fileURLToPath(new URL('../assets', import.meta.url));
const fit = (T, str, maxW, font, size, spacing = 0) => { let s = size; while (s > 8 && T.measure(str, font, s, spacing) > maxW) s -= 0.5; return s; };

// ---------------------------------------------------------------- banner (animated)
function banner(t) {
  const T = makeText(), W = 1280, H = 420, quayY = 362, BW = 150, BH = 64, beamY = 34, hx = 1072, hy = 78, drop = quayY - 3 * BH - 12 - hy;
  let sky = '';
  if (t.name === 'light') {
    const cloud = (x, y, s, cls) => '<g class="' + cls + '"><g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" fill="#fff" opacity=".9"><rect y="6" width="96" height="25" rx="12.5"/><path d="M21 9a20 20 0 0 1 40 0v8h-40z"/></g></g>';
    sky = '<circle cx="655" cy="96" r="60" fill="' + C.yellow + '" opacity=".12"/><circle cx="655" cy="96" r="50" fill="' + C.yellow + '" opacity=".22"/><circle cx="655" cy="96" r="40" fill="' + C.yellow + '" stroke="' + t.edge + '" stroke-width="3"/>' + cloud(560, 150, 1, 'c1') + cloud(880, 84, 0.8, 'c2');
  } else {
    const stars = [[520, 60, 2.2], [590, 150, 1.6], [700, 200, 2], [770, 120, 1.5], [860, 170, 1.8], [930, 110, 2.2], [1010, 150, 1.5], [470, 130, 1.4], [1190, 120, 1.8], [380, 48, 1.6], [240, 60, 1.3], [1110, 200, 1.4], [610, 250, 1.3], [700, 300, 1.5]];
    sky = stars.map(([x, y, r], i) => '<circle class="st" style="animation-delay:-' + ((i * 0.7) % 4).toFixed(1) + 's" cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#f3ede2"/>').join('') +
      '<circle cx="655" cy="96" r="38" fill="#f3ede2"/><circle cx="672" cy="84" r="34" fill="' + t.bg + '"/>';
  }
  const rows = [
    [760, quayY - BH, C.orange, 'AWS'], [916, quayY - BH, C.cobalt, 'GCP'], [1072, quayY - BH, C.green, 'AZURE'],
    [760, quayY - 2 * BH - 6, C.cobalt, 'DOCKER'], [916, quayY - 2 * BH - 6, C.yellow, 'KUBERNETES'], [1072, quayY - 2 * BH - 6, C.crimson, 'NETWORKING'],
    [760, quayY - 3 * BH - 12, C.crimson, 'IAC'], [916, quayY - 3 * BH - 12, C.green, 'OBSERVABILITY'],
  ];
  const crane = '<g stroke="' + t.steel + '" stroke-width="6" stroke-linecap="round" fill="none">' +
    '<path d="M722 ' + beamY + 'H1252M738 ' + beamY + 'V' + quayY + 'M1240 ' + beamY + 'V' + quayY + '"/></g>' +
    '<path d="M738 ' + (beamY + 44) + 'L782 ' + beamY + 'M1240 ' + (beamY + 44) + 'L1196 ' + beamY + '" stroke="' + t.steel + '" stroke-width="3" fill="none"/>';
  // The light theme has the yellow beam of the portfolio crane.
  const beam = t.soft ? '<rect x="716" y="' + (beamY - 7) + '" width="542" height="14" rx="2" fill="' + C.yellow + '" stroke="' + t.edge + '" stroke-width="3"/>' : '';
  // The hooked container hangs on two cables. The cables are long lines clipped at the trolley, so they
  // appear to pay out as the group moves down.
  const hook = '<clipPath id="cc"><rect x="' + (hx - 10) + '" y="' + (beamY + 12) + '" width="' + (BW + 30) + '" height="' + H + '"/></clipPath>' +
    '<g clip-path="url(#cc)"><g class="hook">' +
    '<path d="M' + (hx + 34) + ' -300V' + (hy - 6) + 'M' + (hx + BW - 34) + ' -300V' + (hy - 6) + '" stroke="' + t.steel + '" stroke-width="3" fill="none"/>' +
    '<rect x="' + (hx + 10) + '" y="' + (hy - 8) + '" width="' + (BW - 20) + '" height="10" rx="2" fill="' + t.steel + '"/>' +
    box(T, t, hx, hy, BW, BH, C.orange, 'CI/CD') + '</g></g>' +
    '<rect x="' + (hx + 20) + '" y="' + (beamY - 10) + '" width="' + (BW - 40) + '" height="24" rx="4" fill="' + (t.soft ? t.steel : C.yellow) + '" stroke="' + t.edge + '" stroke-width="3"/>';
  const inner = sky +
    '<rect x="0" y="' + quayY + '" width="' + W + '" height="' + (H - quayY) + '" fill="' + t.bg2 + '"/>' +
    '<path d="M0 ' + quayY + 'H' + W + '" stroke="' + (t.name === 'light' ? t.edge : t.line) + '" stroke-width="3"/>' +
    crane + beam + rows.map((r) => box(T, t, r[0], r[1], BW, BH, r[2], r[3])).join('') + hook +
    (t.soft
      ? '<g transform="rotate(-1.2 223 87)"><rect x="64" y="62" width="318" height="50" rx="5" fill="' + t.edge + '"/>' + T.text('DEVOPS ENGINEER', 223, 97, { font: 'mono', size: 27, fill: t.bg, anchor: 'middle', spacing: 2.5 }) + '</g>'
      : '<rect x="69" y="67" width="318" height="50" rx="25" fill="' + t.edge + '"/>' +
        '<rect x="64" y="62" width="318" height="50" rx="25" fill="' + C.yellow + '" stroke="' + t.edge + '" stroke-width="3"/>' +
        T.text('DEVOPS ENGINEER', 223, 97, { font: 'mono', size: 27, fill: INK, anchor: 'middle', spacing: 2.5 })) +
    T.text('Chandan', 58, 222, { font: 'display', size: 112, fill: t.text, spacing: -3 }) +
    T.text('Teekinavar', 58, 326, { font: 'display', size: 112, fill: t.soft ? C.cobalt : t.text, spacing: -3 }) +
    T.text('KUBERNETES · GITOPS · TERRAFORM · AWS · GCP · AZURE', 64, 399, { font: 'mono', size: 19, fill: t.muted, spacing: 1 });
  const style = '.hook{animation:lower 12s ease-in-out infinite}@keyframes lower{0%,3%{transform:translateY(0)}34%,62%{transform:translateY(' + drop + 'px)}94%,100%{transform:translateY(0)}}' +
    '.c1{animation:drift 26s ease-in-out infinite alternate}.c2{animation:drift 34s ease-in-out infinite alternate-reverse}@keyframes drift{from{transform:translateX(-14px)}to{transform:translateX(30px)}}' +
    '.st{animation:tw 4s ease-in-out infinite}@keyframes tw{0%,100%{opacity:.9}50%{opacity:.25}}' +
    '@media (prefers-reduced-motion:reduce){.hook,.c1,.c2,.st{animation:none}}';
  return svg(W, H, T, panel(W, H, t, inner), { title: 'Chandan Teekinavar, DevOps Engineer. Kubernetes, GitOps, Terraform, AWS, GCP, Azure.', style });
}

// ---------------------------------------------------------------- stats (cargo manifest)
const STATS = [
  ['99.9%', 'uptime on the', 'clusters I operate', C.cobalt],
  ['30%', 'faster delivery', 'for dev teams', C.orange],
  ['25%', 'lower MTTR through', 'observability', C.green],
  ['Zero', 'data loss', 'on failover', C.crimson],
];
function stats(t, narrow) {
  const T = makeText(), W = narrow ? 640 : 1280, bw = narrow ? 300 : 296, bh = 150, gap = narrow ? 20 : 24, x0 = narrow ? 8 : 10, cols = narrow ? 2 : 4;
  const rowsN = STATS.length / cols, H = 14 + rowsN * bh + (rowsN - 1) * 22 + 22;
  let out = '';
  STATS.forEach(([num, l1, l2, color], i) => {
    const x = x0 + (i % cols) * (bw + gap), y = 14 + Math.floor(i / cols) * (bh + 22), ink = inkOn(color, t);
    out += box(T, t, x, y, bw, bh, color, '', { ribStep: 14 }) +
      T.text(num, x + 24, y + 74, { font: 'display', size: 62, fill: ink, spacing: -1.5 }) +
      T.text(l1, x + 26, y + 106, { font: 'body', size: 19.5, fill: ink }) + T.text(l2, x + 26, y + 131, { font: 'body', size: 19.5, fill: ink });
  });
  return svg(W, H, T, out, { title: STATS.map((s) => s[0] + ' ' + s[1] + ' ' + s[2]).join('. ') + '.' });
}

// ---------------------------------------------------------------- stack (cargo hold)
const STACK = [
  ['Cloud and Kubernetes', C.cobalt, ['AWS', 'GCP', 'Azure', 'EKS', 'AKS', 'GKE', 'K3s', 'Talos', 'Docker']],
  ['Delivery and IaC', C.orange, ['Terraform', 'Ansible', 'Helm', 'FluxCD', 'GitHub Actions', 'CircleCI', 'Jenkins', 'Azure DevOps', 'GitLab', 'Python', 'Bash']],
  ['Networking and reliability', C.yellow, ['Cilium CNI', 'Gateway API', 'IPv6', 'High Availability', 'Disaster Recovery', 'Cost Optimization']],
  ['Observability', C.green, ['Prometheus', 'Grafana', 'Loki', 'VictoriaMetrics']],
];
function stack(t, narrow) {
  const T = makeText(), W = narrow ? 640 : 1280, fs = narrow ? 22 : 21, bh = narrow ? 52 : 50, pad = narrow ? 17 : 20, gap = narrow ? 11 : 13, rowGap = 13, right = W - 8;
  let y = 6, out = '';
  STACK.forEach(([name, color, items]) => {
    out += '<rect x="6" y="' + (y + 4) + '" width="16" height="16" rx="3" fill="' + color + '"/>' +
      T.text(name.toUpperCase(), 32, y + 19, { font: 'mono', size: narrow ? 18 : 17, fill: t.muted, spacing: 1.6 });
    y += 34;
    let x = 6;
    items.forEach((it) => {
      const w = Math.ceil(T.measure(it, 'mono', fs, 0.3)) + pad * 2;
      if (x + w + 5 > right) { x = 6; y += bh + rowGap; }
      out += box(T, t, x, y, w, bh, color, it, { size: fs, spacing: 0.3, shadow: 4, ribStep: 11, ribOpacity: 0.07 });
      x += w + gap;
    });
    y += bh + 26;
  });
  return svg(W, y - 14, T, out, { title: 'Tech stack. ' + STACK.map((g) => g[0] + ': ' + g[2].join(', ')).join('. ') + '.' });
}

// ---------------------------------------------------------------- route (experience)
const STOPS = [
  ['NOV 2023 – MAR 2024', 'DevOps Intern', 'MentorBaba Academy'],
  ['APR 2024 – PRESENT', 'Associate DevOps Engineer', 'Improwised Technologies'],
];
// Water flows past the ship (one wave period is 44 units), the ship bobs and the route dots travel towards it.
const SEA = '.w1{animation:flow 2.6s linear infinite}.w2{animation:flow 3.8s linear infinite}@keyframes flow{from{transform:translateX(0)}to{transform:translateX(-44px)}}' +
  '.bob{animation:bob 3.2s ease-in-out infinite}@keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}' +
  '.rt{animation:dots 1.4s linear infinite}@keyframes dots{from{stroke-dashoffset:14}to{stroke-dashoffset:0}}' +
  '@media (prefers-reduced-motion:reduce){.w1,.w2,.bob,.rt{animation:none}}';
function route(t, narrow) {
  const T = makeText();
  const port = (x, y) => '<circle cx="' + x + '" cy="' + y + '" r="14" fill="' + C.yellow + '" stroke="' + t.edge + '" stroke-width="3"/><circle cx="' + x + '" cy="' + y + '" r="5" fill="' + t.edge + '"/>';
  const dash = ' fill="none" stroke="' + t.text + '" stroke-width="3" stroke-dasharray="2 12" stroke-linecap="round"';
  const title = 'Experience. ' + STOPS.map((s) => s[1] + ' at ' + s[2] + ', ' + s[0].toLowerCase()).join('. ') + '.';
  if (narrow) {
    const W = 640, H = 450, seaY = 360;
    let inner = '<rect y="' + seaY + '" width="' + W + '" height="' + (H - seaY) + '" fill="' + t.sea + '"/>' + wave(-10, W + 100, seaY + 30, t.wave, { opacity: t.waveOpacity, cls: 'w1' }) + wave(4, W + 100, seaY + 60, t.wave, { opacity: t.waveOpacity, cls: 'w2' }) +
      '<path class="rt" d="M72 330V70"' + dash + '/>';
    STOPS.forEach((s, i) => {
      const y = 82 + i * 140;
      inner += port(72, y) + T.text(s[0], 112, y - 12, { font: 'mono', size: 19, fill: t.muted, spacing: 1.2 }) +
        T.text(s[1], 112, y + 26, { font: 'display', size: fit(T, s[1], 490, 'display', 34, -0.5), fill: t.text, spacing: -0.5 }) +
        T.text(s[2], 112, y + 58, { font: 'body', size: 22, fill: t.muted });
    });
    inner += '<g class="bob">' + ship(t, 30, seaY + 8, 1.15) + '</g>' + T.text('NOW', 250, seaY - 6, { font: 'mono', size: 19, fill: t.text, spacing: 2 });
    return svg(W, H, T, panel(W, H, t, inner), { title, style: SEA });
  }
  const W = 1280, H = 330, seaY = 246, ry = 208, xs = [150, 590];
  let inner = '<rect y="' + seaY + '" width="' + W + '" height="' + (H - seaY) + '" fill="' + t.sea + '"/>' + wave(-10, W + 100, seaY + 30, t.wave, { opacity: t.waveOpacity, cls: 'w1' }) + wave(4, W + 100, seaY + 58, t.wave, { opacity: t.waveOpacity, cls: 'w2' }) +
    '<path class="rt" d="M60 ' + ry + 'C300 ' + (ry - 26) + ' 420 ' + (ry + 20) + ' 590 ' + ry + 'S900 ' + (ry - 22) + ' 1030 ' + ry + '"' + dash + '/>';
  STOPS.forEach((s, i) => {
    const x = xs[i];
    inner += '<path d="M' + x + ' 150V' + (ry - 16) + '" stroke="' + t.text + '" stroke-width="2.5"/>' + port(x, ry + (i ? 0 : -9)) +
      T.text(s[0], x - 4, 62, { font: 'mono', size: 17, fill: t.muted, spacing: 1.4 }) +
      T.text(s[1], x - 5, 102, { font: 'display', size: 32, fill: t.text, spacing: -0.5 }) +
      T.text(s[2], x - 4, 134, { font: 'body', size: 20, fill: t.muted });
  });
  inner += '<g class="bob">' + ship(t, 1030, seaY - 2, 1.2) + '</g>' + T.text('NOW', 1132, seaY - 96, { font: 'mono', size: 17, fill: t.text, anchor: 'middle', spacing: 2 });
  return svg(W, H, T, panel(W, H, t, inner), { title, style: SEA });
}

// ---------------------------------------------------------------- pass (contact)
const EMAIL = 'cteekinavar@gmail.com';
function pass(t, narrow) {
  const T = makeText();
  const W = narrow ? 640 : 1280, H = narrow ? 480 : 300, x1 = 8, y1 = 8, x2 = W - 16, y2 = H - 16;
  const cut = narrow ? 300 : 880;               // where the stub tears off
  const notches = narrow ? [[x1, cut], [x2, cut]] : [[cut, y1], [cut, y2]];
  const mask = '<mask id="tk"><rect width="' + W + '" height="' + H + '" fill="#fff"/>' + notches.map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="17" fill="#000"/>').join('') + '</mask>';
  const stub = narrow ? '<rect x="' + x1 + '" y="' + cut + '" width="' + (x2 - x1) + '" height="' + (y2 - cut) + '" fill="' + C.yellow + '"/>' : '<rect x="' + cut + '" y="' + y1 + '" width="' + (x2 - cut) + '" height="' + (y2 - y1) + '" fill="' + C.yellow + '"/>';
  const perf = narrow ? 'M' + x1 + ' ' + cut + 'H' + x2 : 'M' + cut + ' ' + y1 + 'V' + y2;
  const lab = (s, x, y, fill) => T.text(s, x, y, { font: 'mono', size: narrow ? 17 : 15, fill: fill || t.muted, spacing: 2.4 });
  const bars = (x, y, w, h) => { let d = '', p = x, i = 0; while (p < x + w) { const bw = [3, 6, 2, 4, 7, 3, 2, 5][i % 8], g = [4, 3, 5, 3, 4, 6, 3, 4][i % 8]; if (p + bw > x + w) break; d += '<rect x="' + p + '" y="' + y + '" width="' + bw + '" height="' + h + '"/>'; p += bw + g; i++; } return '<g fill="' + INK + '">' + d + '</g>'; };
  let body = '';
  if (narrow) {
    body += lab('BOARDING PASS', 40, 62) + '<path d="M40 80H' + (x2 - 32) + '" stroke="' + t.line + '" stroke-width="2"/>' +
      lab('CAPTAIN', 40, 122) + T.text('Chandan M Teekinavar', 38, 166, { font: 'display', size: fit(T, 'Chandan M Teekinavar', 540, 'display', 44, -1), fill: t.text, spacing: -1 }) +
      lab('RANK', 40, 216) + T.text('DevOps Engineer', 39, 254, { font: 'display', size: 31, fill: t.text, spacing: -0.5 }) +
      lab('HOME PORT', 400, 216) + T.text('India', 399, 254, { font: 'display', size: 31, fill: t.text, spacing: -0.5 }) +
      lab('HAIL THE CAPTAIN', 40, cut + 48, INK) + T.text(EMAIL, 40, cut + 92, { font: 'mono', size: fit(T, EMAIL, 540, 'mono', 32), fill: INK }) + bars(40, cut + 116, 540, 30);
  } else {
    const cargo = 'Kubernetes · GitOps · Terraform';
    body += lab('BOARDING PASS', 48, 62) + '<path d="M48 78H' + (cut - 40) + '" stroke="' + t.line + '" stroke-width="2"/>' +
      lab('CAPTAIN', 48, 116) + T.text('Chandan M Teekinavar', 46, 160, { font: 'display', size: 44, fill: t.text, spacing: -1 }) +
      lab('RANK', 48, 208) + T.text('DevOps Engineer', 47, 244, { font: 'display', size: 28, fill: t.text, spacing: -0.5 }) +
      lab('HOME PORT', 320, 208) + T.text('India', 319, 244, { font: 'display', size: 28, fill: t.text, spacing: -0.5 }) +
      lab('CARGO', 470, 208) + T.text(cargo, 469, 244, { font: 'display', size: fit(T, cargo, cut - 469 - 34, 'display', 28, -0.5), fill: t.text, spacing: -0.5 }) +
      lab('HAIL THE CAPTAIN', cut + 36, 62, INK) + T.text(EMAIL, cut + 36, 134, { font: 'mono', size: fit(T, EMAIL, x2 - cut - 70, 'mono', 26), fill: INK }) +
      T.text('Email is the fastest way to reach me.', cut + 36, 170, { font: 'body', size: 16.5, fill: INK }) + bars(cut + 36, 204, x2 - cut - 72, 46);
  }
  const ticket = (t.soft ? softShadow(x1, y1, x2 - x1, y2 - y1, 22, 7, ' mask="url(#tk)"') : '<rect x="' + (x1 + 7) + '" y="' + (y1 + 7) + '" width="' + (x2 - x1) + '" height="' + (y2 - y1) + '" rx="22" fill="' + t.edge + '" mask="url(#tk)"/>') +
    '<g mask="url(#tk)"><clipPath id="tc"><rect x="' + x1 + '" y="' + y1 + '" width="' + (x2 - x1) + '" height="' + (y2 - y1) + '" rx="22"/></clipPath>' +
    '<g clip-path="url(#tc)"><rect x="' + x1 + '" y="' + y1 + '" width="' + (x2 - x1) + '" height="' + (y2 - y1) + '" fill="' + t.surface + '"/>' + stub + '</g>' +
    '<rect x="' + x1 + '" y="' + y1 + '" width="' + (x2 - x1) + '" height="' + (y2 - y1) + '" rx="22" fill="none" stroke="' + t.edge + '" stroke-width="3"/>' +
    '<path d="' + perf + '" stroke="' + t.edge + '" stroke-width="2.5" stroke-dasharray="7 7"/></g>' +
    notches.map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="17" fill="none" stroke="' + t.edge + '" stroke-width="3" clip-path="url(#tc)"/>').join('') + body;
  return svg(W, H, T, ticket, { title: 'Boarding pass. Captain: Chandan M Teekinavar. Rank: DevOps Engineer. Home port: India. Hail the captain: ' + EMAIL, defs: mask });
}

for (const t of Object.values(THEMES)) {
  save(OUT, 'banner-' + t.name + '.svg', banner(t));
  for (const [name, fn] of [['stats', stats], ['stack', stack], ['route', route], ['pass', pass]]) {
    save(OUT, name + '-' + t.name + '.svg', fn(t, false));
    save(OUT, name + '-' + t.name + '-narrow.svg', fn(t, true));
  }
}
console.log('static graphics written to ' + OUT);
