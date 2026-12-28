import { DOMAINS, LOS, EXAM, LESSONS, GLOSSARY, domainOf } from '../data/bank.js';
import { mastery, status, dayNumber, dueCards } from '../engine.js';
import { state, persistent, backup, restore, reset } from '../store.js';
import { sectionOf } from './learn.js';
import { examName, examKeys, bestScore, examMeter, verdict } from './exam.js';
import { art } from '../art.js';
import { plural, percent, chev, segments, pips } from '../ui.js';

let ask = false, note = '', front = 0;
const los = n => Object.keys(LOS).filter(lo => domainOf(lo) === n);
const states = n => los(n).map(lo => status(state.los[lo]));
const secure = n => states(n).filter(s => s === 'secure').length;
const firstOpen = n => LESSONS[n].findIndex((_, i) => !state.read[`${n}.${i}`]);
/** The domain to put on top: the first with unread notes, else the weakest one. */
const suggested = m => DOMAINS.find(c => firstOpen(c.n) >= 0)?.n || DOMAINS.reduce((a, c) => m[c.n] < m[a.n] ? c : a).n;

const place = n => { const d = (n - front + 6) % 6; return `--d:${d};--k:${Math.abs(n - front)}`; };
const kind = n => { const d = (n - front + 6) % 6; return d === 0 ? 'front' : d === 5 ? 'gone' : d > 2 ? 'under' : ''; };
function card({ n, title }) {
  const i = Math.max(0, firstOpen(n)), all = firstOpen(n) < 0, begun = LESSONS[n].some((_, k) => state.read[`${n}.${k}`]) || states(n).some(s => s !== 'none');
  return `<article class="dcard d${n} ${kind(n)}" id="dc${n}" style="${place(n)}"><button class="spine" data-act="pick" data-v="${n}" aria-label="Show domain ${n}, ${title}"><b>${n}</b><span class="vt">${title}</span>${pips(states(n))}${art(EXAM.id, n)}</button>
  <div class="face"><p>Domain ${n}, ${title}</p><h2>${LESSONS[n][i].t}</h2>${art(EXAM.id, n)}<div class="low"><p>${secure(n)} of ${los(n).length} objectives secure</p>${pips(states(n))}<a class="btn" href="#learn-${n}-${i + 1}">${all ? 'Read again' : begun ? 'Continue studying' : 'Start studying'}${chev}</a></div></div></article>`;
}
export function view() {
  const m = mastery(state.los), used = Object.keys(state.los).length;
  if (!front) front = suggested(m);
  const sum = DOMAINS.reduce((a, c) => a + Math.round(m[c.n] * c.count), 0), left = EXAM.target - sum;
  const running = state.exam && !state.exam.done ? ['#exam', `Continue ${examName(state.exam.key).toLowerCase()}`] : state.practice && !state.practice.done ? ['#practice', 'Continue your questions'] : null;
  const weak = Object.keys(LOS).filter(lo => status(state.los[lo]) === 'review'), due = dueCards(state.cards, GLOSSARY.map(g => g[0]), dayNumber()).length;
  const count = s => Object.keys(LOS).filter(lo => status(state.los[lo]) === s).length;
  const nextExam = examKeys().find(([k, ready]) => ready && bestScore(k) == null)?.[0] || 1;
  return `<div class="wrap home"><section class="ready"><h1>${!used ? `Prepare for <span class="nb">${EXAM.code}</span>, ${EXAM.name}` : left > 0 ? `${plural(left, 'question')} to your target` : 'You are past your target'}</h1>
    ${segments(sum)}<div class="ends"><span><b>${sum} of ${EXAM.total}</b> ready</span><span class="pm">Target ${EXAM.target}</span></div>${used ? '' : '<p class="soft">Builds up as you answer questions.</p>'}</section>
  ${running ? `<a class="btn main resume" href="${running[0]}">${running[1]}${chev}</a>` : ''}
  <section class="deck" id="deck" data-swipe aria-label="Domain cards">${DOMAINS.map(card).join('')}</section>
  <section class="sums"><h2>Objectives secure, by domain</h2><div class="chips">${DOMAINS.map(c => `<button id="chip${c.n}" class="d${c.n}" data-act="pick" data-v="${c.n}" aria-pressed="${c.n === front}" aria-label="Domain ${c.n}, ${c.title}: ${secure(c.n)} of ${los(c.n).length} secure"><span><b>${c.n}</b><i class="mini"><i style="width:${secure(c.n) / los(c.n).length * 100}%"></i></i></span>${secure(c.n)}/${los(c.n).length}</button>`).join('')}</div>
   <p class="key">${[['secure', 'Secure'], ['review', 'Needs review'], ['started', 'Started'], ['none', 'Not practiced']].map(([s, t]) => `<span><i class="pip ${s}"></i>${t} <b>${count(s)}</b></span>`).join('')}</p></section>
  <div class="cols"><section><h2>Practice exams</h2><div class="slim">${examKeys().map(([k, ready]) => { const b = bestScore(k); return `<${ready ? 'a href="#exam"' : 'div'} class="xcard ${ready ? '' : 'later'}"><b>Exam ${k}</b>${!ready ? '<span class="soft">In preparation</span>' : `${b == null ? '<span class="big0">–</span>' : `<span class="big0">${percent(b)}<small>%</small></span>`}${examMeter(b)}<span class="${b == null ? 'soft' : b >= EXAM.target ? 'pass' : 'fail'}">${b == null ? 'Not taken' : verdict(b)}</span>`}</${ready ? 'a' : 'div'}>`; }).join('')}</div></section>
  <section><h2>Next steps</h2><ul class="list">
   ${weak.length ? `<li><a class="go" href="#learn-${sectionOf(weak[0])}"><span class="grow"><b>Review ${plural(weak.length, 'objective')}</b><small>Start with ${LOS[weak[0]][0]}</small></span>${chev}</a></li>` : ''}
   <li><a class="go" href="#exam"><span class="grow"><b>Take practice exam ${nextExam}</b><small>${EXAM.total} questions, ${EXAM.minutes} minutes</small></span>${chev}</a></li>
   <li><a class="go" href="#cards-review"><span class="grow"><b>Review glossary terms</b><small>${due ? `${plural(due, 'term')} due today` : 'Nothing due today'}</small></span>${chev}</a></li></ul></section></div>
  <section>${persistent ? '' : '<p class="soft" style="margin-bottom:8px">This browser blocks storage, so progress is lost when you close the page. Copy a backup code first.</p>'}
   <details id="transfer"><summary>Transfer or reset progress</summary><div style="padding:8px 0 20px;display:grid;gap:14px;justify-items:start">
    <button id="copy" data-act="copy">Copy backup code</button><label for="code">Paste a backup code from another device</label><textarea id="code" rows="3"></textarea><button id="restore" data-act="restore">Restore</button>
    ${ask ? `<div class="ask"><b>Delete your ${EXAM.code} progress on this device?</b>This cannot be undone.<div class="row"><button class="main" id="reset-yes" data-act="reset-yes">Delete progress</button><button id="reset-no" data-act="reset-no">Keep it</button></div></div>` : `<button id="reset" data-act="reset">Reset ${EXAM.code} progress</button>`}
   </div></details><p role="status">${note}</p></section>
  <p class="foot">Unofficial, not affiliated with GitHub or Microsoft. Original questions, no real exam content.</p></div>`;
}
/** Move the deck in place, so the cards can slide instead of being redrawn. */
function pick(n) {
  front = n;
  for (const c of DOMAINS) {
    const el = document.getElementById(`dc${c.n}`); el.className = `dcard d${c.n} ${kind(c.n)}`; el.style.cssText = place(c.n);
    document.getElementById(`chip${c.n}`).setAttribute('aria-pressed', c.n === n);
  }
  return 'skip';
}
export const actions = {
  pick: v => pick(+v), swipe: v => pick((front - 1 + +v + 6) % 6 + 1),
  copy: async () => { try { await navigator.clipboard.writeText(backup()); note = 'Backup code copied.'; } catch { note = 'Copying was blocked. Select the code in the box above and copy it yourself.'; queueMicrotask(() => { const t = document.getElementById('code'); if (t) { t.closest('details').open = true; t.value = backup(); } }); } },
  restore: () => { note = restore(document.getElementById('code').value) ? 'Progress restored.' : 'That is not a valid backup code. Nothing was changed.'; front = 0; },
  reset: () => { ask = true; }, 'reset-no': () => { ask = false; }, 'reset-yes': () => { ask = false; reset(); front = 0; note = 'Progress deleted.'; },
};
export const leave = () => { ask = false; note = ''; front = 0; };
