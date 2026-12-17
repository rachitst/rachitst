// Builds the hand-designed (non-live) graphics from scripts/content.mjs.
// Run: node scripts/build-static.mjs
import { C, MONO, SANS, chips, owl, OWL_STATES, para, save, svg, text } from './lib.mjs';
import { glance, profile, projects, quote, sections, skills, timeline, links } from './content.mjs';

const W = 840;
const OUT = new URL('../assets/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');

/* banner */
{
  const body = `
<circle cx="690" cy="150" r="170" fill="url(#glow)"/>
${text(48, 62, profile.eyebrow, { size: 12, font: MONO, fill: C.sky, spacing: 2.5 })}
${text(46, 122, profile.name, { size: 56, weight: 800 })}
<rect x="48" y="138" width="72" height="4" rx="2" fill="url(#accent)"/>
${text(48, 170, profile.role, { size: 20, weight: 600, fill: C.sky })}
${para(48, 200, profile.tagline, 62, { size: 15, lh: 22 }).svg}
${chips(48, 246, profile.chips, 560, { size: 12 }).svg}
<rect x="590" y="262" width="200" height="8" rx="4" fill="#27468F"/>
<rect x="590" y="262" width="60" height="8" rx="4" fill="url(#accent)"/>
${owl("happy", { x: 586, y: 56, scale: 1.04 })}`;
  save(OUT + "banner.svg", svg(W, 310, body, { title: `${profile.name}: ${profile.role}`, grid: true, radius: 20 }));
}

/* section headers */
sections.forEach(([slug, label, hint], i) => {
  const n = String(i + 1).padStart(2, '0');
  const body = `
<rect x="0" y="14" width="4" height="28" rx="2" fill="url(#accent)"/>
${text(20, 35, n, { size: 14, font: MONO, fill: C.electric, weight: 700 })}
${text(50, 37, label, { size: 23, weight: 700, fill: C.electric })}
${text(W - 2, 35, hint, { size: 12, font: MONO, fill: '#6F8FCB', anchor: 'end' })}
<rect x="0" y="54" width="${W}" height="2" rx="1" fill="url(#fade)"/>`;
  save(OUT + `section-${slug}.svg`, svg(W, 60, body, { title: label, bare: true }));
});

/* at a glance */
{
  const tw = 198;
  const gap = 16;
  let body = '';
  glance.forEach(([big, label], i) => {
    const x = i * (tw + gap);
    body += `<rect x="${x + 0.5}" y="0.5" width="${tw - 1}" height="127" rx="14" fill="url(#bg)" stroke="${C.line}"/>
<rect x="${x + 20}" y="20" width="26" height="3" rx="1.5" fill="url(#accent)"/>
${text(x + 20, 62, big, { size: 30, weight: 800 })}
${para(x + 20, 86, label, 27, { size: 12, lh: 16 }).svg}`;
  });
  save(OUT + 'glance.svg', svg(W, 128, body, { title: glance.map((g) => g.join(' ')).join('; '), bare: true }));
}

/* quote */
{
  const lines = quote.lines;
  const body = `
<circle cx="740" cy="90" r="120" fill="url(#glow)"/>
<text x="40" y="92" font-family="Georgia,serif" font-size="96" fill="${C.electric}" opacity="0.55">\u201C</text>
${lines.map((l, i) => text(96, 66 + i * 34, l, { size: 23, weight: 600 })).join('')}
${text(96, 66 + lines.length * 34 + 6, quote.by, { size: 12.5, font: MONO, fill: C.sky, spacing: 1 })}
${owl('focused', { x: 668, y: 22, scale: 0.6 })}`;
  save(OUT + 'quote.svg', svg(W, 176, body, { title: lines.join(' '), grid: true }));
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
    body += `${text(X - 30, y + 2, t.when, { size: 12.5, font: MONO, fill: hot ? C.ice : C.sky, anchor: 'end', weight: hot ? 700 : 400 })}
${hot ? `<circle cx="${X}" cy="${y - 3}" r="15" fill="${C.electric}" opacity="0.25"/>` : ''}
<circle cx="${X}" cy="${y - 3}" r="7" fill="${hot ? C.sky : C.bg1}" stroke="${hot ? C.ice : C.blue}" stroke-width="2.5"/>
${text(X + 34, y + 3, t.title, { size: 17, weight: 700 })}
${t.tag ? text(X + 34 + t.title.length * 9.4 + 12, y + 2, t.tag, { size: 11, font: MONO, fill: C.amber, spacing: 1 }) : ''}
${p.svg}`;
    y += 30 + p.h + 28;
  });
  const H = y - 6;
  const rail = `<rect x="${X - 1.5}" y="${nodes[0]}" width="3" height="${nodes.at(-1) - nodes[0]}" rx="1.5" fill="url(#railG)"/>`;
  const extraDefs = `<defs><linearGradient id="railG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.line}"/><stop offset="1" stop-color="${C.sky}"/></linearGradient></defs>`;
  save(
    OUT + 'timeline.svg',
    svg(W, H, extraDefs + rail + body, {
      title: 'Journey: ' + timeline.map((t) => `${t.when}: ${t.title}`).join('; '),
      grid: true,
    })
  );
}

/* project cards */
function miniBank(x, y) {
  // Abstract product sketch for the flagship card: ledger rows, fraud verdict, balance line.
  const rows = [
    ['Transfer to payee', '#34D399', 'ALLOW', 0],
    ['New device, new country', C.amber, 'VERIFY', 1],
    ['Structuring pattern', '#F87171', 'HOLD', 2],
  ];
  return `<g transform="translate(${x} ${y})">
<rect x="0.5" y="0.5" width="279" height="219" rx="14" fill="${C.bg0}" fill-opacity="0.75" stroke="${C.line}"/>
<circle cx="20" cy="20" r="4" fill="#27468F"/><circle cx="34" cy="20" r="4" fill="#27468F"/><circle cx="48" cy="20" r="4" fill="#27468F"/>
${text(260, 24, 'fraud engine', { size: 10.5, font: MONO, fill: C.mute, anchor: 'end' })}
<path d="M20 92L52 80L84 86L116 62L148 70L180 52L212 58L260 40" fill="none" stroke="${C.sky}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M20 92L52 80L84 86L116 62L148 70L180 52L212 58L260 40V100H20Z" fill="${C.electric}" opacity="0.14"/>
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

projects.forEach((p, idx) => {
  if (p.flagship) {
    const d = para(40, 148, p.body, 64, { size: 14.5, lh: 22 });
    const cy = 148 + d.h + 2;
    const ch = chips(40, cy, p.stack, 470, { size: 11.5 });
    const H = Math.max(300, cy + ch.h + 62);
    const body = `
<circle cx="700" cy="${H / 2}" r="190" fill="url(#glow)"/>
${text(40, 50, p.kicker, { size: 11.5, font: MONO, fill: C.amber, spacing: 2 })}
${text(39, 92, p.name, { size: 36, weight: 800 })}
${text(40, 116, p.sub, { size: 12.5, font: MONO, fill: C.sky })}
${d.svg}${ch.svg}
${text(40, H - 28, p.cta, { size: 13, font: MONO, fill: C.sky, weight: 700 })}
${miniBank(524, (H - 220) / 2)}`;
    save(OUT + `project-${p.slug}.svg`, svg(W, H, body, { title: `${p.name}: ${p.body}`, grid: true }));
    return;
  }
  const w = 412;
  const d = para(26, 106, p.body, 52, { size: 13.5, lh: 20 });
  const ch = chips(26, 204, p.stack, w - 44, { size: 11 });
  const body = `
${text(w - 24, 54, String(idx + 1).padStart(2, '0'), { size: 44, weight: 800, fill: C.electric, anchor: 'end', opacity: 0.22 })}
${text(26, 40, p.kicker, { size: 10.5, font: MONO, fill: p.win ? C.amber : C.sky, spacing: 1.5 })}
${text(25, 74, p.name, { size: 24, weight: 800 })}
${d.svg}${ch.svg}
${text(26, 262, p.cta, { size: 12, font: MONO, fill: C.sky, weight: 700 })}`;
  save(OUT + `project-${p.slug}.svg`, svg(w, 284, body, { title: `${p.name}: ${p.body}` }));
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
    body += text(32, y, label.toUpperCase(), { size: 11.5, font: MONO, fill: C.sky, spacing: 2 }) + ch.svg;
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
  const body = `<rect x="0.5" y="0.5" width="${w - 1}" height="53" rx="12" fill="url(#bg)" stroke="${C.blue}" stroke-opacity="0.7"/>
${text(18, 24, label, { size: 15, weight: 700 })}
${text(18, 41, sub, { size: 10.5, font: MONO, fill: C.mute })}
<path d="M${w - 30} 33L${w - 18} 21M${w - 27} 21H${w - 18}V30" fill="none" stroke="${C.sky}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
  save(OUT + `btn-${slug}.svg`, svg(w, 54, body, { title: label, bare: true }));
}

/* footer */
{
  const body = `
${owl('sleeping', { x: 30, y: 10, scale: 0.42 })}
${text(140, 52, 'Thanks for stopping by.', { size: 19, weight: 700 })}
${text(140, 76, 'The owl keeps watch while the next build ships.', { size: 13.5, fill: C.mute })}
${text(W - 32, 64, 'rachitst', { size: 13, font: MONO, fill: C.sky, anchor: 'end' })}`;
  save(OUT + 'footer.svg', svg(W, 116, body, { title: 'Thanks for stopping by', grid: true }));
}
