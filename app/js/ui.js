import { questionOf, optionsOf, lineOptions, isRight, answered, partRight, parts, count } from './engine.js';
import { EXAM, LOS, CASES, CHECKED, domainOf } from './data/bank.js';
import { SOURCES } from './data/sources.js';
import { state } from './store.js';

export const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const meter = x => `<div class="meter"><i style="width:${Math.round(x * 100)}%"></i></div>`;
export const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
export const clock = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
export const chip = (act, val, on, label) => `<button id="${act}-${val}" data-act="${act}" data-v="${val}" aria-pressed="${on}">${label}</button>`;
export const chev = '<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
export const close = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>';
export const day = t => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
export const percent = (n, of = EXAM.total) => Math.round(n / of * 100);

/** One segment per exam question: reached, still needed for the target, and the rest. */
export const segments = n => `<div class="segs" role="img" aria-label="${n} of ${EXAM.total} questions, target ${EXAM.target}">${Array.from({ length: EXAM.total }, (_, i) => `<i class="${i < n ? 'on' : i < EXAM.target ? 'need' : ''}${i === EXAM.target - 1 ? ' goal' : ''}"></i>`).join('')}</div>`;
export const pips = list => `<span class="pips" aria-hidden="true">${list.map(s => `<i class="pip ${s}"></i>`).join('')}</span>`;
export const domainIn = it => domainOf(questionOf(it).lo);
export const sourceLink = key => `<a href="${SOURCES[key][1]}" target="_blank" rel="noopener">${SOURCES[key][0]}</a>`;

/** The case text is open on the first case question and folded after it. One tap opens it again. */
export const brief = { open: true };
const caseHtml = id => {
  const c = CASES[id];
  return `<section class="brief"><button id="brief" data-act="brief" aria-expanded="${brief.open}"><span><small>Case study</small>${c.title}</span>${chev}</button>${brief.open ? `<div>${c.parts.map(([t, h]) => `<h3>${t}</h3>${h}`).join('')}</div>` : ''}</section>`;
};
const mark = ok => `<span class="${ok ? 'yes' : 'no'}" role="img" aria-label="${ok ? 'Correct' : 'Incorrect'}">${ok ? '✓' : '✕'}</span>`;
const reason = t => t ? `<small class="reason">${t}</small>` : '';

function choices(it, reveal, key) {
  const q = questionOf(it);
  return `<div class="opts ${q.right.length > 1 ? 'multi' : ''}" role="group" aria-label="Answers">${optionsOf(it).map((o, n) => {
    const on = it.ans.includes(o.i), cls = reveal ? (o.ok ? 'good' : on ? 'bad' : '') : '', tag = !reveal ? '' : o.ok ? 'Correct' : on ? 'Your answer' : '';
    return `<button id="${key}${n}" class="${cls}" data-act="answer" data-v="${o.i}" aria-pressed="${on}" ${reveal ? 'disabled' : ''}><span class="b">${'ABCDEF'[n]}</span><span>${o.text}${reveal && !o.ok ? reason(q.x[o.i - q.right.length]) : ''}</span>${tag ? `<em>${tag}</em>` : ''}</button>`;
  }).join('')}</div>`;
}
function lines(it, reveal, key) {
  return `<ol class="lines">${questionOf(it).rows.map(([label, opts, why], n) => {
    const a = it.ans[n], ok = partRight(it, n);
    if (reveal) return `<li class="${ok ? 'good' : 'bad'}"><div>${label}</div><p>${mark(ok)}<span>${ok ? `<b>${opts[0]}</b>` : `${a == null ? '' : `<s>${opts[a]}</s> `}<b>${opts[0]}</b>`}${reason(why)}</span></p></li>`;
    return `<li><label for="${key}${n}">${label}</label><select id="${key}${n}" data-change="answer"><option value="${n}:">Choose</option>${lineOptions(questionOf(it).rows[n]).map(o => `<option value="${n}:${o.i}" ${a === o.i ? 'selected' : ''}>${o.text}</option>`).join('')}</select></li>`;
  }).join('')}</ol>`;
}
function statements(it, reveal, key) {
  return `<ol class="lines">${questionOf(it).rows.map(([text, yes, why], n) => {
    const a = it.ans[n], ok = partRight(it, n);
    if (reveal) return `<li class="${ok ? 'good' : 'bad'}"><div>${text}</div><p>${mark(ok)}<span><b>${yes ? 'Yes' : 'No'}</b>${ok || a == null ? '' : `, you chose ${a ? 'Yes' : 'No'}`}${reason(why)}</span></p></li>`;
    return `<li><div id="${key}${n}t">${text}</div><div class="two-way" role="group" aria-labelledby="${key}${n}t">${[[1, 'Yes'], [0, 'No']].map(([v, t]) => `<button id="${key}${n}-${v}" data-act="answer" data-v="${n}:${v}" aria-pressed="${a === v}">${t}</button>`).join('')}</div></li>`;
  }).join('')}</ol>`;
}
function steps(it, reveal, key) {
  const q = questionOf(it);
  if (reveal) return `<ol class="lines placed">${q.steps.map((t, n) => { const at = it.ans.indexOf(n), ok = at === n; return `<li class="${ok ? 'good' : 'bad'}"><b class="b">${n + 1}</b><div>${t}</div>${ok ? mark(true) : `<small>${at < 0 ? 'Not placed' : `You: ${at + 1}`}</small>`}</li>`; }).join('')}</ol>`;
  return `<div class="opts order" role="group" aria-label="Steps, tap them in the right order">${it.order.map((i, n) => { const at = it.ans.indexOf(i); return `<button id="${key}${n}" data-act="answer" data-v="${i}" aria-pressed="${at >= 0}" ${at >= 0 ? `aria-label="Position ${at + 1}: ${esc(q.steps[i].replace(/<[^>]+>/g, ''))}"` : ''}><span class="b">${at >= 0 ? at + 1 : ''}</span><span>${q.steps[i]}</span></button>`; }).join('')}</div>`;
}
const BODY = { drop: lines, yn: statements, order: steps };
const HOW = { drop: 'Choose one option for each line.', yn: 'Choose Yes if the statement is true, otherwise No.', order: 'Tap the steps in the right order. Tap one again to take it back.' };

/** Question card with the answers below. With reveal on, answers are locked and the card explains. */
export function questionHtml(it, { reveal = false, meta = true, key = 'o' } = {}) {
  const q = questionOf(it), how = HOW[q.kind] || (q.right.length > 1 ? `Select ${['', '', 'two', 'three'][q.right.length]}.` : '');
  return `${q.c ? caseHtml(q.c) : ''}<div class="qcard ${meta || reveal ? 'd' + domainOf(q.lo) : ''}">${meta ? `<p class="meta">${LOS[q.lo][0]}</p>` : ''}<div class="stem">${q.q}</div>${how && !reveal ? `<p class="how">${how}</p>` : ''}${reveal ? whyHtml(it, key === 'o' ? 'why' : '') : ''}</div>${(BODY[q.kind] || choices)(it, reveal, key)}`;
}
/** Verdict, explanation, a note where older material says something else, and the source to check it. */
export const whyHtml = (it, id = '') => {
  const q = questionOf(it), ok = isRight(it), n = parts(q), half = q.kind && !ok && answered(it) ? Array.from({ length: n }, (_, i) => partRight(it, i)).filter(Boolean).length : 0;
  return `<div class="why ${ok ? '' : 'x'}" ${id ? `id="${id}" role="status"` : ''}><b class="v">${ok ? 'Correct' : !count(it) ? 'Not answered' : half ? `${half} of ${n} right` : 'Incorrect'}</b><p>${q.e}</p>${q.n ? `<p class="new"><b>Changed recently.</b> ${q.n}</p>` : ''}<p class="src">Source: ${sourceLink(q.s || LOS[q.lo][1])}, checked ${CHECKED}</p></div>`;
};
export const markBtn = it => it.id ? `<button id="mark" class="link" data-act="mark" data-v="${it.id}" aria-pressed="${!!state.marks[it.id]}" aria-label="Bookmark question"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-5-6 5z"/></svg></button>` : '';
export const plain = q => { const t = q.replace(/<pre>.*?<\/pre>/gs, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(); return t.length > 90 ? t.slice(0, t.lastIndexOf(' ', 88)) + '…' : t; };
