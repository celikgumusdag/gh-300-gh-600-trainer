import { DOMAINS, LOS, LESSONS, EXAM } from '../data/bank.js';
import { state } from '../store.js';
import { startPractice } from './practice.js';
import { art } from '../art.js';
import { plural, sourceLink } from '../ui.js';

const tick = '<svg viewBox="0 0 24 24" role="img" aria-label="Read"><path d="M4 13l5 5L20 6"/></svg>';
const example = ([title, steps]) => `<section class="case"><h3><small>Worked example</small>${title}</h3><ol>${steps.map(t => `<li>${t}</li>`).join('')}</ol></section>`;
/** Route part "domain-section" where an objective is taught. */
export const sectionOf = lo => { const n = lo.split('.')[0]; return `${n}-${LESSONS[n].findIndex(s => s.los.includes(lo)) + 1}`; };

/** #learn lists the domains, #learn-4 opens one, #learn-4-2 its second section. */
export function view(n, part = 1) {
  const c = DOMAINS[n - 1];
  if (!c) return `<div class="wrap"><div class="head"><h1>Study ${EXAM.code}</h1><p>Short notes for all ${Object.keys(LOS).length} objectives of the official study guide, each with a worked example.</p></div>
    <div class="lib">${DOMAINS.map(c => { const S = LESSONS[c.n], read = S.filter((_, i) => state.read[`${c.n}.${i}`]).length;
      return `<a class="book d${c.n}" href="#learn-${c.n}">${art(EXAM.id, c.n)}<b>${c.n}</b><span><strong>${c.title}</strong>${c.share} of the exam, ${read} of ${S.length} sections read</span></a>`; }).join('')}</div></div>`;
  const S = LESSONS[n], i = Math.min(S.length, Math.max(1, +part || 1)) - 1, s = S[i], end = i === S.length - 1;
  return `<div class="wrap mid d${n}"><div class="cover">${art(EXAM.id, n)}<a class="back" href="#learn">All domains</a><h1>${c.title}</h1><p>Domain ${n}, ${c.share} of the exam</p></div>
  <div class="tabs" role="navigation" aria-label="Sections">${S.map((x, k) => `<a href="#learn-${n}-${k + 1}" ${k === i ? 'aria-current="true"' : ''}>${x.t}${state.read[`${n}.${k}`] ? tick : ''}</a>`).join('')}</div>
  <article class="note"><h2>${s.t}</h2><ul>${s.p.map(p => `<li>${p}</li>`).join('')}</ul>${s.fig || ''}${example(s.ex)}
  <div class="tip"><b>Common exam mistake</b>${s.trap}</div>
  <div class="row"><button id="section" class="main" data-act="section" data-v="${s.los.join(',')}">Practice this section</button>${end && +n === DOMAINS.length ? '<a class="btn" href="#exam">Go to practice exams</a>' : `<button id="onward" data-act="onward" data-v="${n}.${i}">${end ? 'Next domain' : 'Next section'}</button>`}</div>
  <details id="cover"><summary>Objectives and sources</summary><ul class="los">${s.los.map(l => `<li>${LOS[l][0]}<small>${sourceLink(LOS[l][1])}</small></li>`).join('')}</ul></details></article></div>`;
}
const markRead = lo => { const [n, i] = sectionOf(lo).split('-'); state.read[`${n}.${i - 1}`] = 1; };
export const actions = {
  onward: v => { const [n, i] = v.split('.').map(Number); state.read[v] = 1; location.hash = i + 1 < LESSONS[n].length ? `learn-${n}-${i + 2}` : `learn-${n + 1}`; },
  section: v => { const los = v.split(','); markRead(los[0]); startPractice(q => los.includes(q.lo), 99); location.hash = 'practice'; },
};
