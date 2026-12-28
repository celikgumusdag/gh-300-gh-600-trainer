import test from 'node:test';
import assert from 'node:assert/strict';
import * as B from '../app/js/data/bank.js';
import * as E from '../app/js/engine.js';
import { SOURCES } from '../app/js/data/sources.js';

const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const bare = t => t.replace(/<[^>]+>/g, '');
const each = f => { for (const id of Object.keys(B.EXAMS)) { B.load(id); f(id); } };
// [questions in one exam, practice questions, domain counts]
const EXPECT = { gh300: [65, 205, [11, 18, 9, 9, 9, 9]], gh600: [50, 195, [9, 11, 6, 9, 9, 6]] };
/** Answers of an item that are right in every part. */
const solve = it => { const q = E.questionOf(it); it.ans = q.kind === 'order' ? q.steps.map((_, i) => i) : q.kind === 'drop' ? q.rows.map(() => 0) : q.kind === 'yn' ? q.rows.map(r => r[1] ? 1 : 0) : q.right.map((_, i) => i); return it; };

test('exam outlines match the official study guides', () => each(id => {
  const [total, objectives, counts] = EXPECT[id];
  assert.deepEqual(B.DOMAINS.map(d => d.count), counts); assert.equal(counts.reduce((a, b) => a + b), total);
  assert.equal(B.EXAM.total, total); assert.equal(B.PRACTICE.length, objectives);
  assert.equal(Object.keys(B.LOS).length, id === 'gh300' ? 41 : 65);
  const per = id === 'gh600' ? 3 : 5;
  for (const lo of Object.keys(B.LOS)) assert.equal(B.PRACTICE.filter(q => q.lo === lo).length, per, `${id} practice ${lo}`);
  for (const d of B.DOMAINS) { const [lo, hi] = d.share.match(/\d+/g).map(Number), p = d.count / total * 100; assert.ok(p >= lo - 2 && p <= hi + 1, `${id} ${d.title} ${p}`); }
}));
test('every objective is taught once and has a practice question', () => each(() => {
  const taught = Object.values(B.LESSONS).flat().flatMap(s => s.los);
  for (const lo of Object.keys(B.LOS)) {
    assert.equal(taught.filter(x => x === lo).length, 1, 'lesson ' + lo);
    assert.ok(B.PRACTICE.some(q => q.lo === lo), 'practice ' + lo);
    assert.ok(SOURCES[B.LOS[lo][1]], 'source ' + lo);
  }
  for (const s of Object.values(B.LESSONS).flat()) assert.ok(s.p.length >= 3 && s.trap && s.ex[1].length >= 3, s.t);
}));
test('questions are well formed and explain every wrong option', () => each(id => {
  for (const q of B.QUESTIONS) {
    const name = `${id} ${q.id}`;
    assert.ok(B.LOS[q.lo], name); assert.ok(q.e.length > 15, name); if (q.s) assert.ok(SOURCES[q.s], name + q.s); if (q.c) assert.ok(B.CASES[q.c], name);
    if (!q.kind) {
      const all = [...q.right, ...q.wrong];
      assert.equal(new Set(all).size, all.length, name); assert.equal(q.wrong.length, 3, name); assert.ok(q.x.length === 3 && q.x.every(t => t.split(" ").length >= 3), name);
      assert.equal(q.right.length > 1, /TWO/.test(q.q), name);
    } else if (q.kind === 'order') { assert.ok(q.steps.length >= 4 && new Set(q.steps).size === q.steps.length, name); }
    else for (const [text, a, why] of q.rows) {
      assert.ok(text && why, name);
      if (q.kind === 'yn') assert.equal(typeof a, 'boolean', name);
      else { assert.ok(a.length >= 2 && new Set(a).size === a.length, name); assert.ok(a.every(o => !/[<&]/.test(o)), name + ' plain options'); }
    }
  }
  assert.equal(new Set(B.QUESTIONS.map(q => q.q + JSON.stringify(q.rows || q.right || q.steps))).size, B.QUESTIONS.length);
  assert.equal(new Set(B.GLOSSARY.map(g => g[0])).size, B.GLOSSARY.length);
}));
test('statement questions are not all yes or all no', () => each(id => { for (const q of B.QUESTIONS.filter(q => q.kind === 'yn')) assert.equal(new Set(q.rows.map(r => r[1])).size, 2, `${id} ${q.id}`); }));
test('right answers are not given away by length', () => each(id => {
  for (const [name, qs] of [['exam', B.QUESTIONS.filter(q => q.exam)], ['practice', B.PRACTICE]]) {
    const s = qs.filter(q => !q.kind && q.right.length === 1), n = s.filter(q => bare(q.right[0]).length > Math.max(...q.wrong.map(w => bare(w).length))).length;
    console.log(id, name, 'right is longest', n, 'of', s.length); assert.ok(n / s.length <= .3, `${id} ${name}`);
  }
}));
test('retired product names only appear where the change is explained', () => {
  const old = /coding agent|cloud agent|premium request|knowledge base|gh copilot (suggest|explain)|Copilot Workspace|Copilot X\b/i;
  each(id => {
    for (const q of B.QUESTIONS) { const { n, ...rest } = q; assert.ok(!old.test(JSON.stringify(rest)), `${id} ${q.id}`); }
    for (const s of Object.values(B.LESSONS).flat()) assert.ok(!old.test(JSON.stringify({ ...s, trap: '' })), `${id} ${s.t}`);
  });
});
test('exams follow the domain weights, keep the case together and can be scored', () => each(id => {
  for (const n of [1, 2, 3]) {
  const items = E.buildFixed(n), qs = items.map(E.questionOf);
  assert.deepEqual(B.DOMAINS.map(d => qs.filter(q => B.domainOf(q.lo) === d.n).length), EXPECT[id][2]);
  const at = qs.map((q, i) => q.c ? i : -1).filter(i => i >= 0); assert.ok(at.every((v, i) => !i || v === at[i - 1] + 1));
  assert.equal(at.length, id === 'gh600' ? 10 : 0);
  assert.ok(new Set(qs.map(q => q.kind || 'choice')).size === 4, 'all question types');
  assert.equal(E.score(items).right, 0);
  items.forEach((it, i) => i < B.EXAM.target && solve(it));
  assert.equal(E.score(items).right, B.EXAM.target); assert.equal(E.score(items).reached, true);
  items[0].ans = []; assert.equal(E.score(items).reached, false);
  }
  assert.ok(B.PRACTICE.every(q => !q.exam));
}));
test('answering works for every question type', () => {
  B.load('gh300'); const of = k => E.toItem(B.QUESTIONS.find(q => (q.kind || '') === k && (k || q.right.length === 2)), rng(5));
  const two = of(''); E.answer(two, '3'); E.answer(two, '0'); E.answer(two, '1'); assert.deepEqual(two.ans, [3, 0]); E.answer(two, '3'); E.answer(two, '1'); assert.ok(E.isRight(two));
  const drop = of('drop'); E.answer(drop, '1:2'); assert.equal(E.count(drop), 1); assert.ok(!E.answered(drop)); E.answer(drop, '1:'); assert.equal(E.count(drop), 0);
  E.questionOf(drop).rows.forEach((_, i) => E.answer(drop, `${i}:0`)); assert.ok(E.isRight(drop)); E.answer(drop, '0:1'); assert.ok(E.answered(drop) && !E.isRight(drop));
  const yn = of('yn'); E.questionOf(yn).rows.forEach((r, i) => E.answer(yn, `${i}:${r[1] ? 1 : 0}`)); assert.ok(E.isRight(yn));
  const ord = of('order'), n = E.questionOf(ord).steps.length; assert.notDeepEqual(ord.order, [...Array(n).keys()]);
  for (let i = 0; i < n; i++) E.answer(ord, String(i)); assert.ok(E.isRight(ord)); E.answer(ord, '0'); assert.equal(E.count(ord), n - 1);
});
test('drills always offer one right and three other answers', () => each(id => {
  const r = rng(42);
  for (const d of B.DRILLS) { assert.ok(B.LOS[d.lo] && SOURCES[d.s], d.id); assert.equal(new Set(d.items.map(i => i[1])).size, d.items.length, d.id);
    for (let i = 0; i < 400; i++) { const q = E.drillQuestion(d, r); assert.equal(new Set([...q.right, ...q.wrong]).size, 4, `${id} ${d.id}`); } }
}));
test('spaced repetition and objective status', () => {
  assert.deepEqual(E.reviewCard(undefined, true, 100), { box: 1, due: 101 }); assert.deepEqual(E.reviewCard({ box: 3 }, false, 100), { box: 0, due: 100 });
  assert.deepEqual([undefined, [1], [1, 1], [1, 0], [0, 0, 1]].map(h => E.status(h)), ['none', 'started', 'secure', 'review', 'started']);
});
test('progress of the two exams stays apart', async () => {
  const S = await import('../app/js/store.js'); S.use('gh300'); S.record({ id: '1.1-1', lo: '1.1' }, false); S.record({ id: '1.1-1', lo: '1.1' }, true);
  assert.deepEqual(S.state.seen['1.1-1'], { n: 2, w: 1, ok: 1 }); S.use('gh600'); assert.deepEqual(S.state.seen, {});
  const code = S.backup(); S.use('gh300'); S.reset(); assert.deepEqual(S.state.seen, {}); assert.ok(S.restore(code)); S.use('gh300'); assert.equal(S.state.seen['1.1-1'].n, 2);
  assert.equal(S.restore('{"v":1}'), false); assert.equal(S.restore('nonsense'), false);
});
