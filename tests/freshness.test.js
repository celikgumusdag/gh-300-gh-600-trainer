import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PAGES, readable, compare, report } from '../scripts/freshness.mjs';

test('freshness: only the article text is compared', () => {
  const page = menu => `<nav>${menu}</nav><main><script>var a=1</script><h1>Title</h1><nav>${menu}</nav><p>Body&nbsp;text</p></main>`;
  assert.equal(readable(page('one')), 'Title Body text');
  assert.equal(readable(page('one')), readable(page('two')));
});
test('freshness: first run records, later runs report changes and lost pages', () => {
  const first = compare({}, [['A', 'a', { text: 'old' }], ['B', 'b', { text: 'same' }]]);
  assert.equal(report(first), '');
  const next = compare(first.state, [['A', 'a', { text: 'new' }], ['B', 'b', { error: 'HTTP 404' }]]);
  assert.deepEqual(next.changed.map(p => p.url), ['a']);
  assert.equal(next.state.b, first.state.b);
  assert.match(report(next), /\[A\]\(a\)[\s\S]*\[B\]\(b\) \(HTTP 404\)/);
});
test('freshness: both study guides and every source are watched', () => {
  assert.equal(new Set(PAGES.map(p => p[1])).size, PAGES.length);
  assert.ok(PAGES.length > 40);
});
