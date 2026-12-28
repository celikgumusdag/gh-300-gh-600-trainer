import { DOMAINS, EXAM, QUESTIONS } from '../data/bank.js';
import { buildFixed, score, questionOf, isRight, answered, answer, count, parts } from '../engine.js';
import { state, record } from '../store.js';
import { questionHtml, segments, meter, clock, plural, percent, close, day, brief } from '../ui.js';

let asking = false;
export const examName = k => `Practice exam ${k}`;
/** Numbers 1 to 3; an exam without questions is still being written. */
export const examKeys = () => [1, 2, 3].map(k => [k, QUESTIONS.some(q => q.exam === k)]);
export const bestScore = k => { const r = state.exams.filter(e => e.key === k).map(e => e.right); return r.length ? Math.max(...r) : null; };
export const examMeter = n => `<span class="xm"><i class="${n >= EXAM.target ? 'ok' : ''}" style="width:${percent(n || 0)}%"></i></span>`;
export const verdict = n => n >= EXAM.target ? 'On target' : 'Below target';
const start = () => {
  const row = ([k, ready]) => { const b = bestScore(k); return `<div class="xcard ${ready ? '' : 'later'}"><b>${examName(k)}</b>${!ready ? '<span class="soft">In preparation</span>' : b == null ? `<span class="soft">${EXAM.total} questions that practice mode never shows${EXAM.id === 'gh600' ? ', with a case study' : ''}</span>` : `<span class="big0">${percent(b)}<small>%</small></span>${examMeter(b)}<span class="${b >= EXAM.target ? 'pass' : 'fail'}">Best score, ${verdict(b).toLowerCase()}</span>`}${ready ? `<button id="begin-${k}" class="${k === 1 && b == null ? 'main' : ''}" data-act="begin" data-v="${k}" aria-label="Start ${examName(k)}">${b == null ? 'Start' : 'Take again'}</button>` : ''}</div>`; };
  return `<div class="wrap"><div class="head"><h1><span class="nb">${EXAM.code}</span> practice exams</h1><p>${EXAM.total} questions in ${EXAM.minutes} minutes, spread over the domains like the official weights. Answers and explanations follow in the score report.</p></div>
 <div class="exams">${examKeys().map(row).join('')}</div><p class="sub">The clock keeps running if you leave the page. Your answers are kept.</p>
 ${state.exams.length ? `<section><h2>Your results</h2><table class="t"><tr><th>Exam</th><th>Correct</th><th>Result</th></tr>${state.exams.slice(-8).reverse().map(e => `<tr><td>${examName(e.key)}<small>${day(e.at)}</small></td><td>${e.right} of ${EXAM.total}</td><td class="${e.right >= EXAM.target ? 'pass' : 'fail'}">${percent(e.right)}%</td></tr>`).join('')}</table></section>` : ''}
 <section><h2>What to expect</h2><table class="t"><tr><th>Domain</th><th class="r">Official weight</th><th>Here</th></tr>${DOMAINS.map(c => `<tr><td>${c.n}. ${c.title}</td><td class="r">${c.share}</td><td>${c.count}</td></tr>`).join('')}</table>
 <p class="sub">The real exam passes at 700 on a scale to 1,000. That scale is not a percentage and GitHub does not publish how it is worked out, so this trainer uses ${EXAM.target} of ${EXAM.total} correct as a target, not as a pass. Questions with several parts count only when every part is right.</p></section></div>`;
};
const map = (x, reveal) => `<div class="map">${x.items.map((it, i) => `<button id="m${i}" data-act="goto" data-v="${i}" class="${reveal ? (isRight(it) ? 'good' : 'bad') : answered(it) ? 'on' : count(it) ? 'half' : ''} ${!reveal && i === x.i ? 'cur' : ''} ${it.flag ? 'fl' : ''}" aria-label="Question ${i + 1}, ${reveal ? (isRight(it) ? 'correct' : 'wrong') : answered(it) ? 'answered' : 'open'}${it.flag ? ', flagged' : ''}">${i + 1}</button>`).join('')}</div>`;

function running(x) {
  const it = x.items[x.i], q = questionOf(it), need = parts(q), n = x.items.length, open = x.items.filter(i => !answered(i)).length, fl = x.items.filter(i => i.flag).length;
  return `<div class="session"><h1 hidden>${examName(x.key)}</h1><div class="bar"><div><a class="btn link" id="leave" href="#home" aria-label="Leave, the clock keeps running">${close}</a><span id="pos">${x.i + 1} of ${n}</span>${meter((n - open) / n)}<span class="timer" id="timer" role="timer">${clock(x.end - Date.now())}</span></div></div>
  <div class="two"><div class="q">${questionHtml(it, { meta: false })}${need > 1 ? `<p class="meta" style="margin-top:14px">${count(it)} of ${need} ${q.kind === 'order' ? 'placed' : 'chosen'}.</p>` : ''}</div>
  <section class="sheet"><h3>Question overview</h3>${map(x)}<div class="row"><span class="soft">${open} open${fl ? `, ${fl} flagged` : ''}</span><button id="hand" style="margin-left:auto" data-act="submit">Finish exam</button></div></section></div>
  <div class="dock"><div>${asking ? `<div class="ask"><b>Finish the exam?</b>${open ? `${plural(open, 'question')} still open.` : 'All questions are answered.'}${fl ? ` ${fl} flagged.` : ''}<div class="row"><button id="yes" class="main" data-act="submit-yes">Finish and score</button><button id="no" data-act="submit-no">Keep working</button></div></div>` : ''}
  <div class="row"><button id="prev" data-act="prev" ${x.i ? '' : 'disabled'}>Previous</button><button id="flag" data-act="flag" aria-pressed="${it.flag}">${it.flag ? 'Flagged' : 'Flag'}</button>${x.i < n - 1 ? '<button id="next" class="main" style="min-width:110px" data-act="next">Next</button>' : '<button id="next" class="main" style="min-width:110px" data-act="submit">Finish</button>'}</div></div></div></div>`;
}
function result(x) {
  const s = score(x.items), gap = Math.abs(s.right - EXAM.target);
  return `<div class="wrap mid"><div class="head"><h1>Score report</h1><p>${EXAM.code} ${examName(x.key).toLowerCase()}, ${day(x.start)}</p></div>
  <div class="report ${s.reached ? 'okay' : ''}"><div><p class="state">${verdict(s.right)}</p><div class="fig0" id="score">${s.right} <span>of ${s.total}</span></div></div><div class="full">${segments(s.right)}</div><dl><dt>Correct</dt><dd>${percent(s.right)}%</dd><dt>Target here</dt><dd>${EXAM.target} questions (${percent(EXAM.target)}%), ${gap ? `${gap} ${s.reached ? 'above' : 'below'}` : 'exactly reached'}</dd><dt>Time used</dt><dd>${clock(x.used)} minutes</dd>${x.before ? `<dt>Seen before</dt><dd>${plural(x.before, 'question')}, so this score may flatter you</dd>` : ''}</dl></div>
  <p class="sub" style="margin:0 0 18px">This is an estimate. The real exam uses its own scale and passes at 700 of 1,000.</p>
  <div class="row"><button id="new" class="main" data-act="new">All practice exams</button><a class="btn" href="#home">Overview</a></div>
  <section><h2>Result by domain</h2><table class="t"><tr><th>Domain</th><th></th><th>Correct</th></tr>${DOMAINS.map(c => { const r = s.domains[c.n]; return `<tr class="d${c.n}"><td><a href="#learn-${c.n}">${c.n}. ${c.title}</a></td><td>${meter(r.right / r.total)}</td><td>${r.right} of ${r.total}</td></tr>`; }).join('')}</table></section>
  <section><h2>Answers and explanations</h2><p class="sub">Select a question number.</p>${map(x, true)}
  <div id="review">${x.open == null ? '' : `<h3 style="margin:26px 0 12px">Question ${x.open + 1}</h3>${questionHtml(x.items[x.open], { reveal: true })}`}</div></section></div>`;
}
export const focused = () => !!state.exam && !state.exam.done;
export const view = () => { const x = state.exam; return !x ? start() : x.done ? result(x) : running(x); };

export function finish() {
  const x = state.exam; if (!x || x.done) return;
  x.done = true; asking = false; brief.open = false; x.used = Math.min(Date.now(), x.end) - x.start;
  x.items.forEach(it => record(questionOf(it), isRight(it)));
  state.exams = [...state.exams, { at: Date.now(), key: x.key, right: score(x.items).right, used: x.used }].slice(-50);
}
/** Called every second; returns true when the page must be redrawn. */
export function tick() {
  const x = state.exam; if (!x || x.done) return false;
  const left = x.end - Date.now(), el = document.getElementById('timer');
  if (left <= 0) { finish(); return true; }
  if (el) { el.textContent = clock(left); el.classList.toggle('late', left < 3e5); }
  return false;
}
const move = d => { const x = state.exam; if (questionOf(x.items[x.i]).c) brief.open = false; x.i = Math.min(x.items.length - 1, Math.max(0, x.i + d)); asking = false; return 'top'; };
export const actions = {
  begin: k => { const t = Date.now(), items = buildFixed(+k); brief.open = true;
    state.exam = { key: +k, items, before: items.filter(it => state.seen[it.id]).length, i: 0, start: t, end: t + EXAM.minutes * 6e4, done: false }; return 'top'; },
  answer: v => { const x = state.exam; if (x && !x.done) answer(x.items[x.i], v); },
  next: () => move(1), prev: () => move(-1),
  flag: () => { const x = state.exam, it = x.items[x.i]; it.flag = !it.flag; },
  brief: () => { brief.open = !brief.open; },
  goto: v => { const x = state.exam; if (x.done) { x.open = +v; return 'review'; } x.i = +v; asking = false; return 'top'; },
  submit: () => { asking = true; return 'yes'; }, 'submit-no': () => { asking = false; },
  'submit-yes': () => { finish(); return 'top'; }, new: () => { state.exam = null; return 'top'; },
};
export function key(k) {
  const x = state.exam; if (!x || x.done || asking) return;
  const more = x.i < x.items.length - 1;
  return { ArrowRight: more && 'next', Enter: more && 'next', ArrowLeft: 'prev', f: 'flag' }[k];
}
export const leave = () => { asking = false; };
