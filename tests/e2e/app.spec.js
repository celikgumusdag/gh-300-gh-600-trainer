import { expect, test } from '@playwright/test';

const KEY = 'gh-exam-trainer';
const saved = page => page.evaluate(k => { const s = JSON.parse(localStorage[k]); return s.data[s.current]; }, KEY);
const fits = async page => expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
const choose = async (page, code) => { await page.goto('/'); await page.click(`#pick button:has-text("${code}")`); };
/** Answer the question on screen, right or as it comes, through the real controls. */
const fill = async page => {
  for (const s of await page.locator('.lines select').all()) await s.selectOption({ index: 1 });
  const rows = await page.locator('.two-way').count();
  for (let i = 0; i < rows; i++) await page.click(`#o${i}-1`);
  if (await page.locator('.opts').count()) for (let i = 0; i < 6 && await page.locator('#check').isDisabled(); i++) await page.click(`#o${i}`);
};
let errors;
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e))); page.on('console', m => m.type() === 'error' && errors.push(m.text())); });
test.afterEach(() => expect(errors).toEqual([]));

for (const code of ['GH-300', 'GH-600']) {
  test(`${code}: every page fits the screen`, async ({ page }) => {
    await choose(page, code);
    const parts = await page.evaluate(async () => { const { LESSONS } = await import('./js/data/bank.js'); return Object.entries(LESSONS).flatMap(([n, s]) => s.map((_, i) => `learn-${n}-${i + 1}`)); });
    for (const hash of ['home', 'learn', 'practice', 'exam', 'cards', 'cards-review', 'cards-quiz', ...parts]) {
      await page.goto(`/#${hash}`);
      await expect(page.locator('h1').first()).toBeAttached();
      if (hash.startsWith('learn-')) await expect(page.locator('.case li').first()).toBeVisible();
      await fits(page);
    }
  });
  test(`${code}: every question fits, open and explained`, async ({ page }) => {
    await choose(page, code);
    const wide = await page.evaluate(async () => {
      const [{ QUESTIONS }, { toItem }, { questionHtml }] = await Promise.all(['data/bank', 'engine', 'ui'].map(f => import(`./js/${f}.js`)));
      const root = document.getElementById('view'), bad = [];
      for (const q of QUESTIONS) for (const reveal of [false, true]) {
        root.innerHTML = `<div class="session"><div class="q">${questionHtml(toItem(q), { reveal })}</div></div>`;
        if (document.documentElement.scrollWidth > innerWidth || [...root.querySelectorAll('.opts button,.lines li,.why')].some(e => e.scrollWidth > e.clientWidth + 1)) bad.push(q.id + reveal);
      }
      return bad;
    });
    expect(wide).toEqual([]);
  });
  test(`${code}: a perfect practice exam scores every question`, async ({ page }) => {
    await choose(page, code);
    await page.goto('/#exam');
    await page.click('#begin-1');
    const total = await page.evaluate(async k => {
      const { questionOf, parts } = await import('./js/engine.js'), s = JSON.parse(localStorage[k]), x = s.data[s.current].exam;
      for (const it of x.items) { const q = questionOf(it); it.ans = q.kind === 'drop' ? q.rows.map(() => 0) : q.kind === 'yn' ? q.rows.map(r => +r[1]) : Array.from({ length: parts(q) }, (_, i) => i); }
      localStorage[k] = JSON.stringify(s); return x.items.length;
    }, KEY);
    await page.reload();
    await page.click('[data-act=submit]');
    await page.click('#yes');
    await expect(page.locator('#score')).toHaveText(`${total} of ${total}`);
    await page.click('#m0');
    await expect(page.locator('#review .why .src a')).toHaveAttribute('href', /^https:\/\/(docs\.github|learn\.microsoft)\.com\//);
    await fits(page);
  });
}
test('practice works with every question type and remembers the answer', async ({ page }) => {
  await choose(page, 'GH-600');
  await page.goto('/#learn-1-1');
  await page.click('#section');
  const seen = new Set(), total = Number((await page.locator('.session .bar').innerText()).match(/of (\d+)/)[1]);
  expect(total).toBeGreaterThanOrEqual(3);
  for (let i = 0; i < total; i++) {
    await fill(page);
    await page.click('#check');
    await expect(page.locator('#why')).toBeVisible();
    await page.reload();
    await expect(page.locator('#why')).toBeVisible();
    Object.keys((await saved(page)).seen).forEach(k => seen.add(k));
    await page.click('#next');
  }
  expect(seen.size).toBe(total);
  await expect(page.locator('h1')).toHaveText('Session result');
});
test('steps can be placed and taken back', async ({ page }) => {
  await choose(page, 'GH-600');
  await page.evaluate(async k => { const { toItem } = await import('./js/engine.js'), { QUESTIONS } = await import('./js/data/bank.js'), s = JSON.parse(localStorage[k]); s.data.gh600.practice = { items: [toItem(QUESTIONS.find(q => q.kind === 'order' && !q.exam))], i: 0, done: false }; localStorage[k] = JSON.stringify(s); }, KEY);
  await page.reload(); await page.goto('/#practice');
  await page.click('#o2'); await page.click('#o0');
  await expect(page.locator('#o2 .b')).toHaveText('1'); await expect(page.locator('#o0 .b')).toHaveText('2');
  await page.click('#o2');
  await expect(page.locator('#o0 .b')).toHaveText('1'); await expect(page.locator('#check')).toBeDisabled();
});
test('the two exams keep their own progress', async ({ page }) => {
  await choose(page, 'GH-300');
  await page.goto('/#practice'); await page.click('#d-slash'); await page.click('#o0'); await page.click('#check'); await page.click('#end');
  await page.click('#pick button:has-text("GH-600")');
  await expect(page.locator('h1')).toHaveText('Practice questions');
  expect(Object.keys((await saved(page)).los)).toHaveLength(0);
  await page.click('#pick button:has-text("GH-300")');
  await expect(page.locator('h1')).toHaveText('Session result');
});
test('the case study folds after its first question and opens again', async ({ page }) => {
  await choose(page, 'GH-600');
  await page.goto('/#exam'); await page.click('#begin-1'); await page.click('#m41');
  await expect(page.locator('.brief h3').first()).toBeVisible();
  await page.click('#next');
  await expect(page.locator('#brief')).toHaveAttribute('aria-expanded', 'false');
  await page.click('#brief'); await expect(page.locator('.brief h3').first()).toBeVisible();
  await fits(page);
});
test('an exam ends when the time is up', async ({ page }) => {
  await choose(page, 'GH-300');
  await page.goto('/#exam'); await page.click('#begin-1');
  await page.evaluate(k => { const s = JSON.parse(localStorage[k]); s.data.gh300.exam.end = Date.now() - 5; localStorage[k] = JSON.stringify(s); }, KEY);
  await page.reload();
  await expect(page.locator('#score')).toHaveText('0 of 65');
});
test('glossary: search and term quiz', async ({ page }) => {
  await page.goto('/#cards');
  await page.fill('#find', 'prompt');
  await expect(page.locator('#terms mark').first()).toBeVisible();
  await page.goto('/#cards-quiz'); await page.click('#o0');
  await expect(page.locator('.opts .good')).toHaveCount(1);
  await page.click('#next');
  await expect(page.locator('.opts .good')).toHaveCount(0);
});
test('works offline after the first visit', async ({ page, context }) => {
  await page.goto('/');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await context.setOffline(true);
  await page.reload();
  await page.goto('/#cards');
  await expect(page.locator('#terms dt').first()).toBeVisible();
  await context.setOffline(false);
});
