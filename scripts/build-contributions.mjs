// Draws the last year of GitHub contributions as containers on a cargo ship: one stack per week,
// taller stacks for busier weeks. Run daily by .github/workflows/contribution-yard.yml.
// Usage: GITHUB_TOKEN=... node scripts/build-contributions.mjs [login]
// Without a token it reads the public contribution calendar page instead of the GraphQL API.
import { C, THEMES, makeText, svg, panel, wave, save } from './lib.mjs';
import { fileURLToPath } from 'node:url';

const OUT = fileURLToPath(new URL('../assets', import.meta.url));
const LOGIN = process.argv[2] || process.env.GH_LOGIN || 'ChandanTeekinavar';
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

async function viaGraphQL(login, token) {
  const query = 'query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}}}';
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { authorization: 'bearer ' + token, 'content-type': 'application/json', 'user-agent': 'profile-readme-yard' },
    body: JSON.stringify({ query, variables: { login } }),
  });
  if (!res.ok) throw new Error('GraphQL HTTP ' + res.status);
  const json = await res.json();
  if (json.errors) throw new Error('GraphQL: ' + JSON.stringify(json.errors));
  const cal = json.data.user.contributionsCollection.contributionCalendar;
  return {
    total: cal.totalContributions,
    weeks: cal.weeks.filter((w) => w.contributionDays.length).map((w) => ({ start: w.contributionDays[0].date, count: w.contributionDays.reduce((a, d) => a + d.contributionCount, 0) })),
  };
}

async function viaHtml(login) {
  const res = await fetch('https://github.com/users/' + login + '/contributions', { headers: { 'user-agent': 'Mozilla/5.0 profile-readme-yard', 'x-requested-with': 'XMLHttpRequest' } });
  if (!res.ok) throw new Error('calendar page HTTP ' + res.status);
  const html = await res.text();
  const counts = new Map();
  for (const m of html.matchAll(/<tool-tip[^>]*\sfor="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g)) {
    const n = m[2].trim().match(/^(\d+)\s+contribution/);
    counts.set(m[1], n ? Number(n[1]) : 0);
  }
  const byWeek = new Map();
  for (const m of html.matchAll(/<td[^>]*ContributionCalendar-day[^>]*>/g)) {
    const date = (m[0].match(/data-date="([^"]+)"/) || [])[1], id = (m[0].match(/\sid="([^"]+)"/) || [])[1];
    if (!date) continue;
    const d = new Date(date + 'T00:00:00Z');
    d.setUTCDate(d.getUTCDate() - d.getUTCDay());
    const start = d.toISOString().slice(0, 10);
    byWeek.set(start, (byWeek.get(start) || 0) + (counts.get(id) || 0));
  }
  const weeks = [...byWeek].sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([start, count]) => ({ start, count }));
  if (weeks.length < 40) throw new Error('calendar page: only ' + weeks.length + ' weeks parsed');
  const tm = html.match(/([\d,]+)\s+contributions?\s+in the last year/);
  return { total: tm ? Number(tm[1].replace(/,/g, '')) : weeks.reduce((a, w) => a + w.count, 0), weeks };
}

function yard(t, data, narrow) {
  const T = makeText(), W = narrow ? 640 : 1280, H = 400, deck = 290, seaY = 332, MAXH = 7;
  const all = data.weeks, max = Math.max(1, ...all.map((w) => w.count));
  const weeks = narrow ? all.slice(-26) : all;
  const x0 = narrow ? 118 : 142, x1 = narrow ? 596 : 1192, pitch = (x1 - x0) / weeks.length, cw = Math.min(17, pitch - 3), ch = narrow ? 13.5 : 17, py = narrow ? 15.5 : 19.5;
  const cols = [C.cobalt, C.orange, C.yellow, C.green, C.crimson];
  let inner = '<rect y="' + seaY + '" width="' + W + '" height="' + (H - seaY) + '" fill="' + t.sea + '"/>';
  // bridge and funnel at the stern
  const bx = narrow ? 34 : 56;
  inner += '<rect x="' + (bx + 16) + '" y="' + (deck - 116) + '" width="20" height="30" fill="' + C.crimson + '" stroke="' + t.edge + '" stroke-width="3"/>' +
    '<rect x="' + bx + '" y="' + (deck - 88) + '" width="60" height="90" rx="4" fill="' + t.paper + '" stroke="' + t.edge + '" stroke-width="3"/>' +
    [0, 1, 2].map((i) => '<rect x="' + (bx + 10) + '" y="' + (deck - 76 + i * 24) + '" width="40" height="11" rx="2" fill="' + C.cobalt + '"/>').join('');
  // cargo
  let cargo = '', labels = '', lastMonth = -1;
  weeks.forEach((w, i) => {
    const x = x0 + i * pitch, n = w.count === 0 ? 0 : Math.max(1, Math.round((MAXH * w.count) / max));
    for (let k = 0; k < n; k++) cargo += '<rect x="' + x.toFixed(1) + '" y="' + (deck - 2 - (k + 1) * py).toFixed(1) + '" width="' + cw.toFixed(1) + '" height="' + ch + '" rx="2" fill="' + cols[(i * 3 + k * 2) % 5] + '" stroke="' + t.edge + '" stroke-width="1.5"/>';
    const d = new Date(w.start + 'T00:00:00Z');
    d.setUTCDate(d.getUTCDate() + 6);              // label the month the week ends in
    const m = d.getUTCMonth();
    if (m !== lastMonth && (i > 0 || d.getUTCDate() < 14) && i < weeks.length - 1) labels += T.text(MONTHS[m], x, deck + 25, { font: 'mono', size: narrow ? 15 : 13.5, fill: t.hullInk, spacing: 1 });
    lastMonth = m;
  });
  const hl = narrow ? 18 : 38, hr = W - hl;
  inner += cargo + '<path d="M' + hl + ' ' + deck + 'H' + hr + 'L' + (hr - 44) + ' ' + (deck + 58) + 'H' + (hl + 28) + 'Z" fill="' + t.hull + '" stroke="' + t.edge + '" stroke-width="3" stroke-linejoin="round"/>' +
    '<path d="M' + (hl + 20) + ' ' + (deck + 42) + 'H' + (hr - 33) + '" stroke="' + C.crimson + '" stroke-width="8"/>' + labels +
    wave(-10, W, seaY + 26, t.wave, { opacity: t.waveOpacity }) + wave(4, W, seaY + 50, t.wave, { opacity: t.waveOpacity });
  // heading
  const total = data.total.toLocaleString('en-US');
  if (narrow) {
    inner += T.text(total, 38, 86, { font: 'display', size: 58, fill: t.text, spacing: -1.5 }) + T.text('contributions in the last year', 40, 122, { font: 'body', size: 22, fill: t.muted }) +
      T.text('ONE STACK = ONE WEEK · LAST 26 WEEKS', 40, 152, { font: 'mono', size: 15, fill: t.muted, spacing: 1.2 });
  } else {
    const tw = T.measure(total, 'display', 60, -1.5);
    inner += T.text(total, 54, 92, { font: 'display', size: 60, fill: t.text, spacing: -1.5 }) + T.text('contributions in the last year', 54 + tw + 16, 92, { font: 'body', size: 23, fill: t.muted }) +
      T.text('ONE STACK = ONE WEEK · TALLER = BUSIER', W - 54, 86, { font: 'mono', size: 15, fill: t.muted, anchor: 'end', spacing: 1.4 });
  }
  return svg(W, H, T, panel(W, H, t, inner), { title: total + ' contributions in the last year, drawn as containers on a cargo ship. One stack per week; taller stacks are busier weeks.' });
}

let data;
if (process.env.GITHUB_TOKEN) {
  try { data = await viaGraphQL(LOGIN, process.env.GITHUB_TOKEN); console.log('source: GraphQL API'); }
  catch (e) { console.error('GraphQL failed (' + e.message + '), falling back to the calendar page'); }
}
if (!data) { data = await viaHtml(LOGIN); console.log('source: calendar page'); }
console.log(LOGIN + ': ' + data.total + ' contributions, ' + data.weeks.length + ' weeks');
for (const t of Object.values(THEMES)) {
  save(OUT, 'yard-' + t.name + '.svg', yard(t, data, false));
  save(OUT, 'yard-' + t.name + '-narrow.svg', yard(t, data, true));
}
