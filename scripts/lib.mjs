// Shared drawing kit for every SVG in this profile: palette, text helpers,
// card frame and the owl mascot. No dependencies.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

// Neutral graphite surfaces with a small set of accents (GitHub's own dark palette),
// so the cards sit naturally on a GitHub page. The owl is the only large blue element.
export const C = {
  bg0: '#0D1117',
  bg1: '#161B22',
  panel: '#161B22',
  line: '#30363D',
  blue: '#58A6FF',
  green: '#3FB950',
  amber: '#E3B341',
  violet: '#A371F7',
  bronze: '#F0883E',
  silver: '#C9D1D9',
  sky: '#9DA7B3',
  ice: '#C9D1D9',
  text: '#F0F6FC',
  mute: '#8B949E',
};

export const SANS = "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif";
export const MONO = "ui-monospace,SFMono-Regular,'SF Mono',Menlo,Consolas,'Liberation Mono',monospace";

export const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function wrap(text, max) {
  const lines = [];
  let cur = '';
  for (const word of text.split(/\s+/)) {
    if (cur && (cur + ' ' + word).length > max) {
      lines.push(cur);
      cur = word;
    } else cur = cur ? cur + ' ' + word : word;
  }
  if (cur) lines.push(cur);
  return lines;
}

export function text(x, y, str, o = {}) {
  const { size = 14, fill = C.text, weight = 400, font = SANS, anchor = 'start', spacing, opacity } = o;
  return `<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}"${
    spacing ? ` letter-spacing="${spacing}"` : ''
  }${opacity ? ` opacity="${opacity}"` : ''}>${esc(str)}</text>`;
}

export function para(x, y, str, max, o = {}) {
  const lh = o.lh ?? Math.round((o.size ?? 14) * 1.5);
  const lines = wrap(str, max);
  return {
    svg: lines.map((l, i) => text(x, y + i * lh, l, { fill: C.mute, ...o })).join(''),
    h: lines.length * lh,
    lines: lines.length,
  };
}

// Monospace chips have predictable widths, so rows can be laid out without measuring.
export function chips(x, y, labels, maxW, o = {}) {
  const size = o.size ?? 12;
  const h = size + 13;
  const gap = 8;
  let cx = x;
  let cy = y;
  let out = '';
  for (const label of labels) {
    const w = Math.round(label.length * size * 0.61 + 20);
    if (cx + w > x + maxW && cx > x) {
      cx = x;
      cy += h + gap;
    }
    out += `<rect x="${cx}" y="${cy}" width="${w}" height="${h}" rx="${h / 2}" fill="#21262D" stroke="#30363D"/>`;
    out += text(cx + w / 2, cy + h / 2 + size * 0.36, label, { size, font: MONO, fill: C.ice, anchor: 'middle' });
    cx += w + gap;
  }
  return { svg: out, h: cy - y + h };
}

const DEFS = ``;

const STYLE = `
.blink{animation:blink 5.2s infinite;transform-box:fill-box;transform-origin:center}
.bob{animation:bob 4.5s ease-in-out infinite}
.zz{animation:zz 3.2s ease-in-out infinite}
.flick{animation:flick 1.4s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}
@keyframes blink{0%,93%,100%{transform:scaleY(1)}96%{transform:scaleY(0.08)}}
@keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
@keyframes zz{0%,100%{opacity:.35;transform:translateY(0)}50%{opacity:1;transform:translateY(-5px)}}
@keyframes flick{0%,100%{transform:scale(1)}50%{transform:scale(1.08,1.16)}}
@media (prefers-reduced-motion:reduce){.blink,.bob,.zz,.flick{animation:none}}`;

export function svg(w, h, body, o = {}) {
  const { title = '', radius = 16, bare = false } = o;
  const bg = bare ? '' : `<rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="${radius}" fill="${C.panel}" stroke="${C.line}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}">
<title>${esc(title)}</title>
<defs>${DEFS}</defs>
<style>${STYLE}</style>
${bg}
${body}
</svg>
`;
}

export function save(path, content) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content);
  console.log('wrote', path.split('/assets/').pop());
}

/* ------------------------------------------------------------------ owl */
// The mascot is drawn in a 200 x 230 box. States: happy, focused, sleeping, blazing.
export const OWL_STATES = ['sleeping', 'focused', 'happy', 'blazing'];

export function owl(state = 'happy', o = {}) {
  const { x = 0, y = 0, scale = 1, animate = true } = o;
  const navy = '#0A1633';
  const up = state === 'happy' || state === 'blazing';
  const eye = (cx) => {
    if (state === 'sleeping')
      return `<path d="M${cx - 13} 90Q${cx} 103 ${cx + 13} 90" fill="none" stroke="${navy}" stroke-width="5" stroke-linecap="round"/>`;
    if (state === 'happy')
      return `<path d="M${cx - 13} 97Q${cx} 80 ${cx + 13} 97" fill="none" stroke="${navy}" stroke-width="5" stroke-linecap="round"/>`;
    const dy = state === 'focused' ? 5 : 0;
    const hi =
      state === 'blazing'
        ? `<circle cx="${cx + 4}" cy="${88 + dy}" r="5" fill="#fff"/><circle cx="${cx - 5}" cy="${98 + dy}" r="2.5" fill="#FBBF24"/>`
        : `<circle cx="${cx + 4}" cy="${88 + dy}" r="4" fill="#fff"/>`;
    return `<g${animate ? ' class="blink"' : ''}><circle cx="${cx}" cy="${92 + dy}" r="13" fill="${navy}"/>${hi}</g>`;
  };
  const wing = (side) => {
    const d = 'M34 108C16 128 20 168 44 182C40 156 42 132 52 110Z';
    const rot = up ? ' rotate(28 44 112)' : '';
    return side === 'l'
      ? `<path d="${d}" fill="#1E40AF" transform="${rot.trim()}"/>`
      : `<path d="${d}" fill="#1E40AF" transform="translate(200 0) scale(-1 1)${rot}"/>`;
  };
  let extra = '';
  if (state === 'focused')
    extra = `<rect x="56" y="166" width="88" height="52" rx="7" fill="${navy}" stroke="#3B82F6" stroke-width="2"/>
<circle cx="100" cy="192" r="6" fill="#7CB7FF"/><rect x="44" y="216" width="112" height="8" rx="4" fill="#27468F"/>`;
  if (state === 'sleeping')
    extra = [
      [150, 52, 15, 0],
      [166, 34, 19, 0.5],
      [184, 12, 24, 1],
    ]
      .map(
        ([zx, zy, zs, d]) =>
          `<text x="${zx}" y="${zy}" font-family="${SANS}" font-size="${zs}" font-weight="700" fill="#7CB7FF"${
            animate ? ` class="zz" style="animation-delay:${d}s"` : ''
          }>z</text>`
      )
      .join('');
  if (state === 'blazing')
    extra = `<g transform="translate(176 46)"><g${animate ? ' class="flick"' : ''}>
<path d="M0-26C9-13 19-9 15 8C13 20-11 20-13 8C-15-2-7-6-7-16C-3-12 0-16 0-26Z" fill="#FBBF24"/>
<path d="M0-8C4-2 8 0 6 8C5 13-5 13-6 8C-7 3-3 1 0-8Z" fill="#FEF3C7"/></g></g>`;
  const feet =
    state === 'focused'
      ? ''
      : `<rect x="70" y="190" width="24" height="10" rx="5" fill="#FBBF24"/><rect x="106" y="190" width="24" height="10" rx="5" fill="#FBBF24"/>`;
  return `<g transform="translate(${x} ${y}) scale(${scale})"><g>
<path d="M50 62L38 14L86 44Z" fill="#1D4ED8"/><path d="M150 62L162 14L114 44Z" fill="#1D4ED8"/>
<path d="M50 54L45 30L68 44Z" fill="#7CB7FF" opacity="0.55"/><path d="M150 54L155 30L132 44Z" fill="#7CB7FF" opacity="0.55"/>
${wing('l')}${wing('r')}
<ellipse cx="100" cy="118" rx="68" ry="76" fill="#2F6BEB"/>
<ellipse cx="100" cy="152" rx="40" ry="40" fill="#DCEAFF"/>
<path d="M86 140l6 6 6-6M102 140l6 6 6-6M94 156l6 6 6-6M78 156l6 6 6-6M110 156l6 6 6-6M86 172l6 6 6-6M102 172l6 6 6-6" fill="none" stroke="#93C5FD" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
<circle cx="70" cy="92" r="27" fill="#F5F9FF"/><circle cx="130" cy="92" r="27" fill="#F5F9FF"/>
${eye(70)}${eye(130)}
<circle cx="70" cy="92" r="28" fill="none" stroke="${navy}" stroke-width="4"/><circle cx="130" cy="92" r="28" fill="none" stroke="${navy}" stroke-width="4"/>
<path d="M97 88Q100 85 103 88" fill="none" stroke="${navy}" stroke-width="4" stroke-linecap="round"/>
<path d="M100 106L91 116Q100 128 109 116Z" fill="#FBBF24"/>
${feet}${extra}
</g></g>`;
}
