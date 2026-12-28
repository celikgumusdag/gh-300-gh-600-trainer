// Pure rules: sessions, answers, scoring, mastery and spaced repetition. No DOM, no storage.
import { DOMAINS, EXAM, LOS, QUESTIONS, byId, domainOf } from './data/bank.js';

export const shuffle = (xs, r = Math.random) => {
  xs = [...xs];
  for (let i = xs.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [xs[i], xs[j]] = [xs[j], xs[i]]; }
  return xs;
};
export const parts = q => q.kind === 'order' ? q.steps.length : q.rows ? q.rows.length : q.right.length;

/** A session item: a bank question (by id) or a generated one (stored whole), with a fixed option order. */
export const toItem = (q, r) => {
  let order = q.rows ? null : shuffle((q.steps || [...q.right, ...q.wrong]).map((_, i) => i), r);
  if (q.steps && order.every((v, i) => v === i)) order = order.reverse();
  return { ...(q.id ? { id: q.id } : { gen: q }), ...(order && { order }), ans: [], flag: false };
};
export const questionOf = it => it.gen || byId[it.id];
export const optionsOf = it => { const q = questionOf(it), all = [...q.right, ...q.wrong]; return it.order.map(i => ({ i, text: all[i], ok: i < q.right.length })); };
/** Options of a drop-down line, sorted so that the order gives nothing away. i = 0 is the right one. */
export const lineOptions = row => row[1].map((text, i) => ({ i, text })).sort((a, b) => a.text.localeCompare(b.text, 'en', { numeric: true }));

const filled = it => it.ans.filter(a => a != null).length;
export const answered = it => filled(it) === parts(questionOf(it));
export const count = filled;
/** Is one part right? For lines and statements: part n. For an order: the step placed at n. */
export const partRight = (it, n) => { const q = questionOf(it); return q.kind === 'yn' ? it.ans[n] === (q.rows[n][1] ? 1 : 0) : q.kind === 'drop' ? it.ans[n] === 0 : it.ans[n] === n; };
export const isRight = it => {
  const q = questionOf(it), n = parts(q);
  if (!answered(it)) return false;
  return q.kind ? Array.from({ length: n }, (_, i) => partRight(it, i)).every(Boolean) : it.ans.every(i => i < n);
};
/** Choice and order: v is an index. Lines and statements: v is "line:option"; the same statement answer again clears it. */
export function answer(it, v) {
  const q = questionOf(it), max = parts(q);
  if (q.rows) {
    const [row, opt] = String(v).split(':'), next = Array.from({ length: max }, (_, i) => it.ans[i] ?? null);
    next[row] = opt === '' ? null : +opt; it.ans = next;
  } else if (max === 1) it.ans = [+v];
  else if (it.ans.includes(+v)) it.ans = it.ans.filter(x => x !== +v);
  else if (it.ans.length < max) it.ans = [...it.ans, +v];
}

/** Numbered exams are fixed. Case questions stay together at the end, the rest follows the domains. */
export const fixedQuestions = n => { const qs = QUESTIONS.filter(q => q.exam === n); return [...qs.filter(q => !q.c), ...qs.filter(q => q.c)]; };
export const buildFixed = n => fixedQuestions(n).map(q => toItem(q));

export function score(items) {
  const domains = Object.fromEntries(DOMAINS.map(c => [c.n, { right: 0, total: 0 }]));
  let right = 0;
  for (const it of items) { const c = domains[domainOf(questionOf(it).lo)]; c.total++; if (isRight(it)) { c.right++; right++; } }
  return { right, total: items.length, reached: right >= EXAM.target, domains };
}

/** Share of a domain's objectives whose recent answers are mostly right; untouched objectives count as 0. */
export function mastery(los) {
  const of = lo => { const h = los[lo] || []; return h.length ? h.reduce((a, b) => a + b, 0) / Math.max(2, h.length) : 0; };
  return Object.fromEntries(DOMAINS.map(c => {
    const keys = Object.keys(LOS).filter(lo => domainOf(lo) === c.n);
    return [c.n, keys.reduce((a, lo) => a + of(lo), 0) / keys.length];
  }));
}
/** Coverage status of one objective from its last four results. */
export function status(h = []) {
  if (!h.length) return 'none';
  if (!h.at(-1)) return 'review';
  return h.length > 1 && h.reduce((a, b) => a + b, 0) / h.length >= .75 ? 'secure' : 'started';
}

/** A fresh question from a drill list: [what it does, the answer]. The other options come from the same list. */
export function drillQuestion(d, r = Math.random, not) {
  const pick = shuffle(d.items.filter(i => i[1] !== not), r), [it] = pick, others = pick.slice(1).filter(o => o[1] !== it[1]).slice(0, 3);
  return { lo: d.lo, drill: d.id, q: `${d.ask} <b>${it[0]}</b>?`, right: [it[1]], wrong: others.map(o => o[1]), x: others.map(o => `This one ${o[0]}.`), e: `${it[1]} ${it[0]}.`, s: d.s };
}

export const LEITNER_DAYS = [0, 1, 3, 7, 21];
export function reviewCard(card, knew, today) {
  const box = knew ? Math.min((card?.box ?? 0) + 1, 4) : 0;
  return { box, due: today + LEITNER_DAYS[box] };
}
export const dueCards = (cards, terms, today) => terms.filter(t => !cards[t] || cards[t].due <= today);
export const dayNumber = (d = new Date()) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
