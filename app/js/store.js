// All progress lives in this browser, separately for each exam. Falls back to memory when storage is blocked.
import { EXAMS, load } from './data/bank.js';

const KEY = 'gh-exam-trainer', obj = o => !!o && typeof o === 'object' && !Array.isArray(o);
const fresh = () => ({ seen: {}, los: {}, read: {}, cards: {}, marks: {}, exams: [], exam: null, practice: null, set: { scope: [], from: 'all', count: 10 } });
const merge = x => { const f = fresh(); return obj(x) ? { ...f, ...x, set: { ...f.set, ...x.set } } : f; };
const whole = x => ({ v: 1, current: EXAMS[x?.current] ? x.current : 'gh300', data: Object.fromEntries(Object.keys(EXAMS).map(id => [id, merge(x?.v === 1 && x.data?.[id])])) });
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };

let all = whole(read());
/** Progress of the active exam. */
export let state = all.data[all.current];
export let persistent = true;
export function save() { try { localStorage.setItem(KEY, JSON.stringify(all)); persistent = true; } catch { persistent = false; } }
export const current = () => all.current;
export function use(id) { if (!EXAMS[id]) return; all.current = id; load(id); state = all.data[id]; save(); }
use(all.current);
export const reset = () => { state = all.data[all.current] = fresh(); save(); };

// Backup codes carry the progress of both exams to another device. Running sessions stay behind.
export const backup = () => JSON.stringify({ ...all, data: Object.fromEntries(Object.entries(all.data).map(([k, d]) => [k, { ...d, exam: null, practice: null }])) });
export function restore(text) {
  let x; try { x = JSON.parse(text); } catch { return false; }
  const good = d => obj(d) && Array.isArray(d.exams) && ['seen', 'los', 'read', 'cards', 'marks', 'set'].every(k => obj(d[k]));
  if (x?.v !== 1 || !obj(x.data) || !Object.keys(EXAMS).every(id => good(x.data[id]))) return false;
  for (const d of Object.values(x.data)) d.exam = d.practice = null;
  all = whole(x); use(all.current); return true;
}

/** Remember one answer: per question (times seen, times missed, last result) and per objective (last four results). */
export function record(q, ok) {
  if (q.id) { const s = state.seen[q.id] || { n: 0, w: 0 }; state.seen[q.id] = { n: s.n + 1, w: s.w + (ok ? 0 : 1), ok: ok ? 1 : 0 }; }
  state.los[q.lo] = [...(state.los[q.lo] || []), ok ? 1 : 0].slice(-4);
}
