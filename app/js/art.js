// One line drawing per domain, 320 x 180. var(--cb) is the color of the card behind it.
const f = v => +v.toFixed(1), BG = 'var(--cb)', range = n => [...Array(n).keys()];
const P = (d, o = 1, w = 1.3, fill = 'none') => `<path d="${d}" fill="${fill}" stroke-width="${w}" stroke-opacity="${f(o * 10) / 10}"/>`;
const ring = (x, y, r, w = 1.6, o = 1, fill = 'none') => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}" stroke-width="${w}" stroke-opacity="${o}"/>`;
const dot = (x, y, r = 4) => `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="#fff" stroke="none"/>`;
const box = (x, y, w, h, r, o = 1, s = 1.3, fill = 'none') => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${r}" fill="${fill}" stroke-width="${s}" stroke-opacity="${o}"/>`;

const GH300 = {
  // responsible use: a shield, line inside line, with one check mark
  1: () => range(9).map(i => { const k = 1 - i * .092, w = 92 * k, h = 82 * k; return P(`M160 ${f(88 - h)}L${f(160 + w)} ${f(88 - h * .62)}V${f(88 + h * .1)}C${f(160 + w)} ${f(88 + h * .62)} ${f(160 + w * .42)} ${f(88 + h * .9)} 160 ${f(88 + h)}C${f(160 - w * .42)} ${f(88 + h * .9)} ${f(160 - w)} ${f(88 + h * .62)} ${f(160 - w)} ${f(88 + h * .1)}V${f(88 - h * .62)}Z`, i ? .5 : 1, i ? 1.1 : 2); }).join('') + P('M144 88l12 12 22-24', 1, 5),
  // features: a keyboard with the keys of a shortcut pressed
  2: () => [[10, 0], [10, 14], [9, 26], [6, 0]].map(([n, off], r) => range(n).map(c => {
    const wide = r === 3 && c === 2, w = wide ? 118 : 26, x = 12 + off + (r === 3 ? (c < 3 ? c * 31 : 74 + c * 31 + 18) : c * 31), y = 22 + r * 36;
    const down = [[3, 0], [2, 0], [1, 5]].some(([a, b]) => a === r && b === c);
    return box(x, y + (down ? 3 : 0), w, 28, 5, down ? 1 : .65, 1.3, down ? '#fff' : 'none') + (down ? '' : P(`M${f(x + 4)} ${y + 32}h${w - 8}`, .35));
  }).join('')).join(''),
  // data: many inputs through a filter, few suggestions out
  3: () => range(15).map(i => { const y = 10 + i * 11.4, mid = 62 + i * 3.7, pass = [3, 7, 11].includes(i); return P(`M-6 ${f(y)}C70 ${f(y)} 88 ${f(mid)} 142 ${f(mid)}` + (pass ? `H188C236 ${f(mid)} 250 ${f(32 + (i - 3) * 14)} 326 ${f(32 + (i - 3) * 14)}` : ''), pass ? 1 : .5, pass ? 2 : 1.1) + (pass ? dot(268, 32 + (i - 3) * 14 + (i === 7 ? 0 : i < 7 ? 1.4 : -1.4), 4.5) : ''); }).join('') + box(142, 44, 14, 88, 3, 1, 1.8, BG) + box(166, 44, 14, 88, 3, 1, 1.8, BG),
  // prompts: from a broad frame to one precise cursor
  4: () => range(10).map(i => { const k = 1 - i * .094; return box(160 - 146 * k + i * 4.2, 88 - 78 * k + i * 1.4, 292 * k, 156 * k, 14 * k + 2, .4 + i * .06, 1.2); }).join('') + `<path d="M196 90v24" stroke-width="5"/>`,
  // productivity: a diff, lines taken out and lines put in
  5: () => range(11).map(i => { const y = 12 + i * 15.6, a = [30, 74, 52, 96, 40, 64, 22, 84, 48, 70, 36][i], b = [110, 58, 128, 72, 118, 92, 134, 66, 104, 84, 122][i]; return `<path d="M${152 - a} ${f(y)}H146" stroke-width="7" stroke-opacity=".38"/><path d="M174 ${f(y)}H${174 + b}" stroke-width="7" stroke-opacity="${[0, 2, 4, 6, 8, 10].includes(i) ? 1 : .7}"/>`; }).join('') + P('M160 0V180', .8),
  // privacy: a row of files, one of them closed
  6: () => [0, 1, 2, 3, 7, 6, 5, 4].map(i => { const x = 18 + i * 34, y = 26 + Math.abs(i - 4) * 5, shut = i === 4; return `<path d="M${x} ${y}h40l14 14v${f(150 - y)}h-54z" fill="${shut ? '#fff' : BG}" stroke-width="1.4" stroke-opacity="${shut ? 1 : .75}"/>` + (shut ? `<g stroke="${BG}"><rect x="${x + 15}" y="${y + 58}" width="24" height="19" rx="3" fill="${BG}"/><path d="M${x + 20} ${y + 58}v-7a7 7 0 0114 0v7" fill="none" stroke-width="3"/></g>` : range(5).map(k => P(`M${x + 6} ${y + 30 + k * 12}h${i < 4 ? 24 : 10}`, .4)).join('')); }).join(''),
};
const GH600 = {
  // plan, act, evaluate: a loop that closes in
  1: () => { const c = [160, 92], at = (k, r) => [c[0] + r * 1.62 * Math.cos(k), c[1] + r * .42 * Math.sin(k)]; return range(7).map(i => `<ellipse cx="160" cy="92" rx="${120 - i * 14}" ry="${31 - i * 3.6}" fill="none" stroke-width="${i ? 1 : 2}" stroke-opacity="${i ? .45 : 1}"/>`).join('') + [-1.57, .35, 2.79].map((k, i) => { const [x, y] = at(k, 74); return ring(x, y, 15, 2, 1, i ? BG : '#fff') + (i === 1 ? P(`M${f(x - 5)} ${f(y - 6)}l10 6-10 6z`, 1, 2, '#fff') : i === 2 ? P(`M${f(x - 7)} ${f(y)}l5 6 9-11`, 1, 3) : `<path d="M${f(x - 7)} ${f(y - 5)}h14M${f(x - 7)} ${f(y)}h14M${f(x - 7)} ${f(y + 5)}h8" stroke="${BG}" stroke-width="2.4"/>`); }).join(''); },
  // tools: one agent, many plugs
  2: () => range(14).map(i => { const a = i / 14 * Math.PI * 2 - .2, long = i % 3 === 0, r = long ? 150 : 104, x = 160 + r * Math.cos(a), y = 90 + r * .56 * Math.sin(a), on = [1, 5, 10].includes(i); return P(`M160 90L${f(x)} ${f(y)}`, on ? 1 : .5, on ? 2.2 : 1.1) + `<rect x="${f(x - 8)}" y="${f(y - 8)}" width="16" height="16" rx="4" fill="${on ? '#fff' : BG}" stroke-width="1.5"/>`; }).join('') + ring(160, 90, 27, 2, 1, BG) + ring(160, 90, 19, 1, .6) + dot(160, 90, 9),
  // memory: thin working layer on deep durable layers
  3: () => range(13).map(i => { const y = 150 - i * 9 - (i > 8 ? 10 : 0) - (i > 11 ? 12 : 0), top = [8, 11, 12].includes(i); return P(`M160 ${f(y - 34)}L${i > 11 ? 246 : 284} ${f(y)}L160 ${f(y + 34)}L${i > 11 ? 74 : 36} ${f(y)}Z`, top ? 1 : .45, top ? 1.8 : 1, BG); }).join('') + dot(160, 20 + 2, 5),
  // evaluation: runs against a line that has to be reached
  4: () => range(18).map(i => { const h = [34, 58, 44, 72, 52, 88, 64, 78, 96, 70, 108, 92, 118, 104, 126, 112, 134, 142][i], x = 16 + i * 17, ok = h > 88; return `<path d="M${x} 170V${170 - h}" stroke-width="8" stroke-opacity="${ok ? 1 : .42}"/>`; }).join('') + `<path d="M0 82H320" stroke-width="1.6" stroke-dasharray="7 6"/>`,
  // multi-agent: work branches out and comes back in
  5: () => { const y = i => 26 + i * 26; return range(6).map(i => P(`M42 91C96 91 88 ${y(i)} 132 ${y(i)}H188C232 ${y(i)} 224 91 278 91`, .55 + (i % 2) * .45, i % 2 ? 2 : 1.2)).join('') + P('M-4 91H42M278 91H324', 1, 2.4) + range(6).map(i => range(3).map(k => (i + k) % 3 ? dot(138 + k * 22, y(i), 3.2) : ring(138 + k * 22, y(i), 5, 1.6, 1, BG)).join('')).join('') + ring(42, 91, 10, 2, 1, BG) + ring(278, 91, 13, 2, 1, '#fff'); },
  // guardrails: gates one behind the other, the last one closed
  6: () => range(8).map(i => { const k = 1 - i * .105, w = 142 * k, h = 150 * k, b = 176 - i * 7; return P(`M${f(160 - w)} ${b}V${f(b - h * .62)}C${f(160 - w)} ${f(b - h * 1.06)} ${f(160 + w)} ${f(b - h * 1.06)} ${f(160 + w)} ${f(b - h * .62)}V${b}`, .4 + i * .08, i === 7 ? 2.2 : 1.3); }).join('') + range(5).map(i => P(`M${136 + i * 12} 127V${f(86 - [0, 6, 8, 6, 0][i])}`, 1, 2.6)).join(''),
};
export const art = (exam, n) => `<svg class="art" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true" stroke="#fff" stroke-linejoin="round" stroke-linecap="round">${(exam === 'gh300' ? GH300 : GH600)[n]()}</svg>`;
