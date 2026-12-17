// Builds the live cards in assets/stats/ from the GitHub GraphQL API.
// Every number comes straight from the API; nothing is estimated.
// Run: GITHUB_TOKEN=... node scripts/build-stats.mjs [login]
import { C, MONO, owl, save, svg, text } from './lib.mjs';

const LOGIN = process.argv[2] || process.env.PROFILE_LOGIN || 'rachitst';
const TOKEN = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
if (!TOKEN) {
  console.error('GITHUB_TOKEN is required');
  process.exit(1);
}
const OUT = new URL('../assets/stats/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const W = 840;

async function gql(query, variables = {}) {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { authorization: `bearer ${TOKEN}`, 'content-type': 'application/json', 'user-agent': 'profile-stats' },
    body: JSON.stringify({ query, variables }),
  });
  const json = await res.json();
  if (!res.ok || json.errors) throw new Error(JSON.stringify(json.errors || json));
  return json.data;
}

const base = await gql(
  `query($login:String!){user(login:$login){
    followers{totalCount}
    pullRequests{totalCount}
    issues{totalCount}
    repositories(ownerAffiliations:OWNER,isFork:false,privacy:PUBLIC,first:100){
      totalCount
      nodes{stargazerCount languages(first:10,orderBy:{field:SIZE,direction:DESC}){edges{size node{name}}}}
    }
    contributionsCollection{contributionYears}
  }}`,
  { login: LOGIN }
);
const user = base.user;
const years = [...user.contributionsCollection.contributionYears].sort();

const days = [];
const perYear = {};
for (const year of years) {
  const d = await gql(
    `query($login:String!,$from:DateTime!,$to:DateTime!){user(login:$login){
      contributionsCollection(from:$from,to:$to){contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}
    }}`,
    { login: LOGIN, from: `${year}-01-01T00:00:00Z`, to: `${year}-12-31T23:59:59Z` }
  );
  const cal = d.user.contributionsCollection.contributionCalendar;
  perYear[year] = cal.totalContributions;
  for (const w of cal.weeks) for (const day of w.contributionDays) days.push(day);
}
days.sort((a, b) => a.date.localeCompare(b.date));
const today = new Date().toISOString().slice(0, 10);
const past = days.filter((d) => d.date <= today);

const total = Object.values(perYear).reduce((a, b) => a + b, 0);
let longest = 0;
let run = 0;
for (const d of past) {
  run = d.contributionCount > 0 ? run + 1 : 0;
  if (run > longest) longest = run;
}
// The current streak survives a quiet "today": the day is not over yet.
let current = 0;
for (let i = past.length - 1; i >= 0; i--) {
  if (past[i].contributionCount > 0) current++;
  else if (i === past.length - 1) continue;
  else break;
}
const thisYear = String(new Date().getUTCFullYear());
const state = current >= 7 ? 'blazing' : current >= 3 ? 'happy' : current >= 1 ? 'focused' : 'sleeping';
const fmt = (n) => n.toLocaleString('en-US');
const stamp = `updated ${today} · public contribution data from the GitHub API`;

/* streak card with the owl */
{
  const say = {
    sleeping: 'Resting between builds. Back at the keyboard soon.',
    focused: 'Heads down, shipping.',
    happy: `On a roll: ${current} days and counting.`,
    blazing: `${current}-day streak. Do not disturb.`,
  }[state];
  const cols = [
    [fmt(current), current === 1 ? 'day current streak' : 'days current streak'],
    [fmt(longest), 'days longest streak'],
    [fmt(total), `contributions since ${years[0]}`],
  ];
  const body = `
<circle cx="130" cy="120" r="150" fill="url(#glow)"/>
${owl(state, { x: 42, y: 14, scale: 0.9 })}
${text(270, 50, `OWL STATUS  /  ${state.toUpperCase()}`, { size: 11.5, font: MONO, fill: C.amber, spacing: 2 })}
${text(270, 82, say, { size: 19, weight: 700 })}
${cols
  .map(
    ([big, label], i) => `<rect x="${270 + i * 180 + 0.5}" y="104.5" width="163" height="86" rx="12" fill="${C.bg0}" fill-opacity="0.55" stroke="${C.line}"/>
${text(270 + i * 180 + 18, 146, big, { size: 32, weight: 800, fill: i === 0 ? C.sky : C.text })}
${text(270 + i * 180 + 18, 170, label, { size: 11.5, fill: C.mute })}`
  )
  .join('')}
${text(270, 218, stamp, { size: 10.5, font: MONO, fill: '#7F96C4' })}`;
  save(
    OUT + 'streak.svg',
    svg(W, 240, body, {
      title: `Contribution streak: ${current} days current, ${longest} days longest, ${total} total contributions. Owl is ${state}.`,
      grid: true,
    })
  );
}

/* activity, last 30 days: one series, so one hue and no legend */
{
  const last = past.slice(-30);
  const max = Math.max(1, ...last.map((d) => d.contributionCount));
  const sum = last.reduce((a, d) => a + d.contributionCount, 0);
  const x0 = 56;
  const x1 = W - 32;
  const y0 = 196;
  const y1 = 76;
  const step = (x1 - x0) / last.length;
  const bw = Math.min(16, step - 6);
  const ticks = [...new Set([0, Math.ceil(max / 2), max])];
  const peak = last.reduce((a, d, i) => (d.contributionCount > last[a].contributionCount ? i : a), 0);
  const label = (iso) => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  let body = `${text(32, 40, 'Contribution activity', { size: 17, weight: 700 })}
${text(W - 32, 40, `${fmt(sum)} contributions in the last 30 days`, { size: 12, font: MONO, fill: C.sky, anchor: 'end' })}`;
  for (const t of ticks) {
    const y = y0 - ((y0 - y1) * t) / max;
    body += `<rect x="${x0}" y="${y}" width="${x1 - x0}" height="1" fill="${C.sky}" opacity="${t ? 0.1 : 0.3}"/>
${text(x0 - 10, y + 4, t, { size: 11, font: MONO, fill: C.mute, anchor: 'end' })}`;
  }
  last.forEach((d, i) => {
    const h = ((y0 - y1) * d.contributionCount) / max;
    const x = x0 + i * step + (step - bw) / 2;
    if (d.contributionCount > 0) {
      const r = Math.min(4, h);
      body += `<path d="M${x} ${y0}V${y0 - h + r}Q${x} ${y0 - h} ${x + r} ${y0 - h}H${x + bw - r}Q${x + bw} ${y0 - h} ${x + bw} ${y0 - h + r}V${y0}Z" fill="${C.blue}"><title>${label(d.date)}: ${d.contributionCount}</title></path>`;
    } else body += `<circle cx="${x + bw / 2}" cy="${y0 - 5}" r="1.6" fill="${C.sky}" opacity="0.35"><title>${label(d.date)}: 0</title></circle>`;
    if (i === peak && d.contributionCount > 0)
      body += text(x + bw / 2, y0 - h - 7, d.contributionCount, { size: 11, font: MONO, fill: C.ice, anchor: 'middle' });
    if (i === 0 || i === last.length - 1 || i === Math.floor(last.length / 2))
      body += text(x + bw / 2, y0 + 20, label(d.date), { size: 11, font: MONO, fill: C.mute, anchor: i === 0 ? 'start' : i === last.length - 1 ? 'end' : 'middle' });
  });
  save(OUT + 'activity.svg', svg(W, 236, body, { title: `Daily contributions over the last 30 days, ${sum} in total, peak ${max} in a day` }));
}

/* profile stats */
{
  const stars = user.repositories.nodes.reduce((a, r) => a + r.stargazerCount, 0);
  const rows = [
    [`Contributions in ${thisYear}`, perYear[thisYear] ?? 0],
    ['Public repositories', user.repositories.totalCount],
    ['Pull requests opened', user.pullRequests.totalCount],
    ['Issues opened', user.issues.totalCount],
    ['Followers', user.followers.totalCount],
    ['Stars earned', stars],
  ];
  let body = text(26, 40, 'GitHub at a glance', { size: 17, weight: 700 });
  rows.forEach(([label, value], i) => {
    const y = 76 + i * 29;
    body += `${text(26, y, label, { size: 13.5, fill: C.mute })}${text(386, y, fmt(value), { size: 14.5, weight: 700, font: MONO, anchor: 'end' })}
${i < rows.length - 1 ? `<rect x="26" y="${y + 10}" width="360" height="1" fill="${C.line}" opacity="0.5"/>` : ''}`;
  });
  save(OUT + 'overview.svg', svg(412, 246, body, { title: 'GitHub at a glance: ' + rows.map((r) => r.join(' ')).join(', ') }));
}

/* languages: magnitude, so sorted bars in one hue with direct labels */
{
  const bytes = {};
  // Notebooks are skipped: their size is mostly embedded output, not code.
  const SKIP = new Set(["Jupyter Notebook"]);
  for (const r of user.repositories.nodes)
    for (const e of r.languages.edges) if (!SKIP.has(e.node.name)) bytes[e.node.name] = (bytes[e.node.name] || 0) + e.size;
  const all = Object.values(bytes).reduce((a, b) => a + b, 0) || 1;
  const top = Object.entries(bytes)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);
  const maxPct = top.length ? top[0][1] / all : 1;
  let body = `${text(26, 40, 'Top languages', { size: 17, weight: 700 })}
${text(386, 40, 'code size, public repos', { size: 10.5, font: MONO, fill: C.mute, anchor: 'end' })}`;
  top.forEach(([name, size], i) => {
    const y = 68 + i * 29;
    const pct = size / all;
    const bw = Math.max(4, (190 * pct) / maxPct);
    body += `${text(26, y + 9, name, { size: 13, fill: C.ice })}
<rect x="150" y="${y}" width="${bw.toFixed(1)}" height="10" rx="4" fill="${C.blue}"/>
${text(386, y + 9, (pct * 100).toFixed(1) + '%', { size: 12, font: MONO, fill: C.mute, anchor: 'end' })}`;
  });
  save(OUT + 'languages.svg', svg(412, 246, body, { title: 'Top languages: ' + top.map(([n, s]) => `${n} ${((s / all) * 100).toFixed(1)}%`).join(', ') }));
}

console.log(JSON.stringify({ login: LOGIN, current, longest, total, state, perYear }));
