// Question builders. The last argument may hold { s: source key, n: "changed recently" note, c: case id }.
/** Multiple choice: right option(s), explanation, then wrong option and reason, repeated. */
export const q = (lo, stem, right, e, ...rest) => {
  const more = typeof rest.at(-1) === 'object' ? rest.pop() : {};
  return { lo, q: stem, right: [right].flat(), e, wrong: rest.filter((_, i) => i % 2 === 0), x: rest.filter((_, i) => i % 2), ...more };
};
/** Drop-down lines: [label, [right option, other options], reason]. */
export const dd = (lo, stem, rows, e, more = {}) => ({ lo, q: stem, kind: 'drop', rows, e, ...more });
/** Statements to judge: [statement, true or false, reason]. */
export const yn = (lo, stem, rows, e, more = {}) => ({ lo, q: stem, kind: 'yn', rows, e, ...more });
/** Steps in the right order. */
export const ord = (lo, stem, steps, e, more = {}) => ({ lo, q: stem, kind: 'order', steps, e, ...more });
/** Code block. Each line is its own block, so that a long line wraps under itself and keeps its indentation. */
export const code = t => `<pre><code>${t.replace(/^\n|\n\s*$/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').split('\n').map(l => `<span style="--i:${l.search(/\S|$/)}">${l.trimStart() || ' '}</span>`).join('\n')}</code></pre>`;
