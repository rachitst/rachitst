// Builds the hand-designed (non-live) graphics from scripts/content.mjs.
// Run: node scripts/build-static.mjs
import { C, MONO, SANS, chips, owl, OWL_STATES, para, save, svg, text } from './lib.mjs';
import { glance, hackathons, links, openSource, profile, projects, quote, sections, skills, timeline } from './content.mjs';

// Current pull request counts for the open source cards.
const TOKEN = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
for (const project of openSource) {
  try {
    const res = await fetch(`https://api.github.com/search/issues?q=author:rachitst+type:pr+repo:${project.repo}&per_page=100`, {
      headers: { 'user-agent': 'profile-stats', ...(TOKEN && { authorization: `bearer ${TOKEN}` }) },
    });
    if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
    const { items } = await res.json();
    const merged = items.filter((pr) => pr.pull_request.merged_at).length;
    const open = items.filter((pr) => pr.state === 'open').length;
    const pulls = (n) => (n === 1 ? 'pull request' : 'pull requests');
    if (merged && open) project.kicker = `${merged} merged, ${open} in review`;
    else if (merged) project.kicker = `${merged} merged ${pulls(merged)}`;
    else if (open) project.kicker = `${open} ${pulls(open)} in review`;
  } catch (error) {
    console.warn(`${project.repo}: keeping the saved count (${error.message})`);
  }
}

const W = 840;
const OUT = new URL('../assets/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');

/* banner */
{
  const body = `
${text(48, 62, profile.eyebrow, { size: 14, fill: C.sky })}
${text(46, 122, profile.name, { size: 56, weight: 800 })}
${text(48, 170, profile.role, { size: 20, weight: 600, fill: C.blue })}
${para(48, 200, profile.tagline, 62, { size: 15, lh: 22 }).svg}
${chips(48, 246, profile.chips, 560, { size: 12 }).svg}
<rect x="590" y="262" width="200" height="8" rx="4" fill="#3D444D"/>
${owl("happy", { x: 586, y: 56, scale: 1.04 })}`;
  save(OUT + "banner.svg", svg(W, 328, body, { title: `${profile.name}: ${profile.role}`, radius: 20 }));
}

/* section headers */
sections.forEach(([slug, label, hint], i) => {
  const body = `
<rect x="18" y="16" width="4" height="24" rx="2" fill="${C.blue}"/>
${text(36, 36, label, { size: 21, weight: 700 })}
${text(W - 22, 34, hint, { size: 13.5, fill: C.mute, anchor: 'end' })}`;
  save(OUT + `section-${slug}.svg`, svg(W, 56, body, { title: label, radius: 12 }));
});

/* about */
{
  const p = para(40, 50, profile.about, 96, { size: 16, lh: 26, fill: C.text });
  const body = `
${p.svg}`;
  save(OUT + 'about.svg', svg(W, 50 + p.h + 6, body, { title: profile.about }));
}

/* hackathon cards */
for (const h of hackathons) {
  const gold = h.rank === 1;
  const col = gold ? C.amber : h.rank === 2 ? C.silver : C.bronze;
  const badge = gold
    ? `<path d="M-9 -11H9V-3A9 9 0 0 1 -9 -3Z" fill="${col}"/><path d="M-9 -8H-14A5 5 0 0 0 -9 -1M9 -8H14A5 5 0 0 1 9 -1" fill="none" stroke="${col}" stroke-width="2.2"/><rect x="-2" y="5" width="4" height="5" fill="${col}"/><rect x="-7" y="10" width="14" height="3.5" rx="1.5" fill="${col}"/>`
    : `<text x="0" y="7" text-anchor="middle" font-family="${SANS}" font-size="20" font-weight="800" fill="${col}">${h.rank}</text>`;
  const body = `
<g transform="translate(40 49)"><circle r="23" fill="${col}" fill-opacity="0.12" stroke="${col}" stroke-opacity="0.6" stroke-width="1.5"/>${badge}</g>
${text(78, 34, h.result, { size: 11.5, fill: col, weight: 600 })}
${text(78, 56, h.event, { size: 16, weight: 700 })}
${text(78, 76, h.built, { size: 11.5, fill: C.mute })}`;
  save(OUT + `hack-${h.slug}.svg`, svg(274, 98, body, { title: `${h.event}: ${h.result.toLowerCase()}. ${h.built}`, radius: 14 }));
}

/* at a glance */
{
  const tw = 198;
  const gap = 16;
  let body = '';
  glance.forEach(([big, label], i) => {
    const x = i * (tw + gap);
    body += `<rect x="${x + 0.5}" y="0.5" width="${tw - 1}" height="123" rx="14" fill="${C.panel}" stroke="${C.line}"/>
${text(x + 20, 54, big, { size: 30, weight: 800, fill: [C.blue, C.green, C.amber, C.violet][i % 4] })}
${para(x + 20, 80, label, 27, { size: 12, lh: 16 }).svg}`;
  });
  save(OUT + 'glance.svg', svg(W, 124, body, { title: glance.map((g) => g.join(' ')).join('; '), bare: true }));
}

/* quote */
{
  const lines = quote.lines;
  const body = `
<text x="40" y="92" font-family="Georgia,serif" font-size="96" fill="${C.blue}">\u201C</text>
${lines.map((l, i) => text(96, 68 + i * 34, l, { size: 23, weight: 600 })).join('')}
${owl('focused', { x: 676, y: 8, scale: 0.58 })}`;
  save(OUT + 'quote.svg', svg(W, 150, body, { title: lines.join(' ') }));
}

/* timeline */
{
  const X = 168;
  let y = 44;
  let body = '';
  const nodes = [];
  timeline.forEach((t, i) => {
    const hot = t.hot;
    const p = para(X + 34, y + 26, t.body, 78, { size: 14, lh: 21 });
    nodes.push(y);
    body += `${text(X - 30, y + 2, t.when, { size: 12.5, font: MONO, fill: hot ? C.text : C.mute, anchor: 'end', weight: hot ? 700 : 400 })}
<circle cx="${X}" cy="${y - 3}" r="7" fill="${hot ? C.blue : C.bg1}" stroke="${hot ? C.text : C.blue}" stroke-width="2.5"/>
${text(X + 34, y + 3, t.title, { size: 17, weight: 700 })}
${t.tag ? text(X + 34 + t.title.length * 9.4 + 12, y + 2, t.tag, { size: 12.5, fill: C.amber, weight: 600 }) : ''}
${p.svg}`;
    y += 30 + p.h + 28;
  });
  const H = y - 6;
  const rail = `<rect x="${X - 1.5}" y="${nodes[0]}" width="3" height="${nodes.at(-1) - nodes[0]}" rx="1.5" fill="${C.line}"/>`;
  save(
    OUT + 'timeline.svg',
    svg(W, H, rail + body, {
      title: 'Journey: ' + timeline.map((t) => `${t.when}: ${t.title}`).join('; '),
    })
  );
}

/* project cards */
function miniBank(x, y) {
  // Abstract product sketch for the flagship card: ledger rows, fraud verdict, balance line.
  const rows = [
    ['Transfer to payee', C.green, 'ALLOW', 0],
    ['New device, new country', C.amber, 'VERIFY', 1],
    ['Structuring pattern', '#F87171', 'HOLD', 2],
  ];
  return `<g transform="translate(${x} ${y})">
<rect x="0.5" y="0.5" width="279" height="219" rx="14" fill="${C.bg0}" stroke="${C.line}"/>
<circle cx="20" cy="20" r="4" fill="#30363D"/><circle cx="34" cy="20" r="4" fill="#30363D"/><circle cx="48" cy="20" r="4" fill="#30363D"/>
${text(260, 24, 'fraud engine', { size: 10.5, font: MONO, fill: C.mute, anchor: 'end' })}
<path d="M20 92L52 80L84 86L116 62L148 70L180 52L212 58L260 40" fill="none" stroke="${C.blue}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M20 92L52 80L84 86L116 62L148 70L180 52L212 58L260 40V100H20Z" fill="${C.blue}" opacity="0.12"/>
${rows
  .map(
    ([label, col, verdict, i]) => `<rect x="16" y="${114 + i * 32}" width="248" height="26" rx="7" fill="${C.panel}"/>
${text(28, 131 + i * 32, label, { size: 11.5, fill: C.ice })}
<circle cx="${250 - verdict.length * 6.6 - 10}" cy="${127 + i * 32}" r="3.5" fill="${col}"/>
${text(254, 131 + i * 32, verdict, { size: 10.5, font: MONO, fill: C.ice, anchor: 'end' })}`
  )
  .join('')}
</g>`;
}

[...projects, ...openSource].forEach((p) => {
  if (p.flagship) {
    const d = para(40, 148, p.body, 64, { size: 14.5, lh: 22 });
    const cy = 148 + d.h + 2;
    const ch = chips(40, cy, p.stack, 470, { size: 11.5 });
    const H = Math.max(300, cy + ch.h + 62);
    const body = `
${text(40, 50, p.kicker, { size: 13, fill: C.amber, weight: 600 })}
${text(39, 92, p.name, { size: 36, weight: 800 })}
${text(40, 116, p.sub, { size: 12.5, font: MONO, fill: C.sky })}
${d.svg}${ch.svg}
<circle cx="45" cy="${H - 32.5}" r="4" fill="${C.green}"/>
${text(57, H - 28, p.cta, { size: 13.5, fill: C.green, weight: 600 })}
${miniBank(524, (H - 220) / 2)}`;
    save(OUT + `project-${p.slug}.svg`, svg(W, H, body, { title: `${p.name}: ${p.body}` }));
    return;
  }
  const w = 412;
  const d = para(26, 106, p.body, 52, { size: 13.5, lh: 20 });
  const ch = chips(26, 204, p.stack, w - 44, { size: 11 });
  const body = `
${text(26, 40, p.kicker, { size: 12, fill: p.win ? C.amber : C.mute, weight: 600 })}
${text(25, 74, p.name, { size: 24, weight: 800 })}
${d.svg}${ch.svg}
<circle cx="30" cy="257.5" r="3.5" fill="${C.green}"/>
${text(41, 262, p.cta, { size: 12.5, fill: C.green, weight: 600 })}`;
  save(OUT + `${p.slug.startsWith('oss-') ? '' : 'project-'}${p.slug}.svg`, svg(w, 284, body, { title: `${p.name}: ${p.body}` }));
});

/* skills */
{
  let y = 34;
  let body = "";
  skills.forEach(([label, items], i) => {
    if (i) {
      body += `<rect x="32" y="${y - 26}" width="${W - 64}" height="1" fill="${C.line}" opacity="0.55"/>`;
      y += 9;
    }
    const ch = chips(190, y - 17, items, W - 190 - 28, { size: 12 });
    body += text(32, y, label, { size: 13.5, fill: C.text, weight: 600 }) + ch.svg;
    y += ch.h + 18;
  });
  save(OUT + "skills.svg", svg(W, y - 16, body, { title: "Skills: " + skills.map(([l, i]) => `${l}: ${i.join(", ")}`).join(". ") }));
}

/* owl moods + standalone owl files */
{
  const captions = {
    sleeping: ['Resting', 'no active streak'],
    focused: ['Heads down', '1 to 2 day streak'],
    happy: ['On a roll', '3 to 6 day streak'],
    blazing: ['Blazing', '7+ day streak'],
  };
  let body = '';
  OWL_STATES.forEach((s, i) => {
    const x = 20 + i * 205;
    body += `${owl(s, { x: x + 46, y: 16, scale: 0.52 })}
${text(x + 98, 160, captions[s][0], { size: 14.5, weight: 700, anchor: 'middle' })}
${text(x + 98, 179, captions[s][1], { size: 11, font: MONO, fill: C.mute, anchor: 'middle' })}`;
    save(OUT + `owl/owl-${s}.svg`, svg(220, 240, owl(s, { x: 10, y: 6 }), { title: `Owl mascot, ${s}`, bare: true }));
  });
  save(OUT + 'owl-moods.svg', svg(W, 198, body, { title: 'The four moods of the owl mascot, driven by the contribution streak' }));
}

/* link buttons */
for (const [slug, label, sub] of links) {
  const w = 200;
  const body = `<rect x="0.5" y="0.5" width="${w - 1}" height="53" rx="12" fill="${C.panel}" stroke="${C.line}"/>
${text(18, 24, label, { size: 15, weight: 700 })}
${text(18, 41, sub, { size: 10.5, font: MONO, fill: C.mute })}
<path d="M${w - 30} 33L${w - 18} 21M${w - 27} 21H${w - 18}V30" fill="none" stroke="${C.blue}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
  save(OUT + `btn-${slug}.svg`, svg(w, 54, body, { title: label, bare: true }));
}

/* footer */
{
  const body = `
${owl('sleeping', { x: 30, y: 10, scale: 0.42 })}
${text(140, 65, 'Thanks for stopping by.', { size: 20, weight: 700 })}
${text(W - 32, 64, 'rachitst', { size: 13, font: MONO, fill: C.sky, anchor: 'end' })}`;
  save(OUT + 'footer.svg', svg(W, 116, body, { title: 'Thanks for stopping by' }));
}
