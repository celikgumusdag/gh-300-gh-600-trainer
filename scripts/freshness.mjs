#!/usr/bin/env node
/**
 * Used by the Freshness workflow. Reads the official pages behind the questions,
 * compares their text with the previous run and writes a report when something
 * changed or disappeared.
 *
 *   node scripts/freshness.mjs <state.json> <report.md>
 *
 * It only tells which pages changed. A person decides whether a question is
 * now out of date.
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { SOURCES } from '../app/js/data/sources.js';

const GUIDE = 'https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/';
export const PAGES = [
  ['Study guide GH-300 (exam outline)', `${GUIDE}gh-300`],
  ['Study guide GH-600 (exam outline)', `${GUIDE}gh-600`],
  ...Object.values(SOURCES),
];

/** The readable text of the article, without menus, scripts and markup. */
export function readable(html) {
  const main = html.match(/<main\b[\s\S]*<\/main>/i)?.[0] ?? html;
  return main
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(script|style|nav|aside|form|footer|svg|button|template)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[#a-z0-9]+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * results: [title, address, { text } or { error }]. A page seen for the first
 * time is only recorded. A page that could not be read keeps its old record.
 */
export function compare(previous, results) {
  const state = {}, changed = [], unreachable = [];
  for (const [title, url, { text, error }] of results) {
    if (error) {
      unreachable.push({ title, url, error });
      if (previous[url]) state[url] = previous[url];
      continue;
    }
    state[url] = createHash('sha256').update(text).digest('hex');
    if (previous[url] && previous[url] !== state[url]) changed.push({ title, url });
  }
  return { state, changed, unreachable };
}

export function report({ changed, unreachable }) {
  const list = (heading, items) => (items.length ? `## ${heading}\n\n${items.map(({ title, url, error }) => `- [ ] [${title}](${url})${error ? ` (${error})` : ''}`).join('\n')}\n\n` : '');
  const body = list('Changed since the last check', changed) + list('Could not be read', unreachable);
  return body && `${body}Compare these pages with the questions and notes that use them. The source list is in \`app/js/data/sources.js\`.\n`;
}

async function read(url) {
  try {
    const response = await fetch(url, { headers: { 'User-Agent': 'exam-trainer-freshness-check', 'Accept-Language': 'en-US' }, signal: AbortSignal.timeout(30000) });
    if (!response.ok) return { error: `HTTP ${response.status}` };
    const text = readable(await response.text());
    return text.length > 200 ? { text } : { error: 'no readable text' };
  } catch (error) {
    return { error: error.name };
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const [stateFile, reportFile] = process.argv.slice(2);
  const previous = existsSync(stateFile) ? JSON.parse(readFileSync(stateFile, 'utf8')) : {};
  const results = [];
  for (const [title, url] of PAGES) results.push([title, url, await read(url)]);
  const outcome = compare(previous, results);
  if (outcome.unreachable.length === PAGES.length) throw new Error('No page could be read');
  writeFileSync(stateFile, `${JSON.stringify(outcome.state, null, 2)}\n`);
  writeFileSync(reportFile, report(outcome));
  console.log(`${PAGES.length} pages, ${outcome.changed.length} changed, ${outcome.unreachable.length} unreachable`);
  for (const { url, error } of outcome.unreachable) console.log(`  ${error} ${url}`);
}
