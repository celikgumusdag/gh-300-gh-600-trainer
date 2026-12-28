// The two exams. One is active at a time: load() swaps these live bindings.
import gh300 from './gh300/index.js';
import gh600 from './gh600/index.js';
import { TERMS } from './glossary.js';

export const EXAMS = { gh300, gh600 };
export const CHECKED = 'December 2026';
export let EXAM, DOMAINS, LOS, LESSONS, QUESTIONS, byId, PRACTICE, DRILLS, GLOSSARY, CASES;
export const domainOf = lo => +lo.split('.')[0];

/** Ids are the objective plus a running number and are saved on the device: only ever append banks. */
function bank(exam) {
  const n = {};
  return exam.banks.flatMap(b => b.list.map(x => { n[x.lo] = (n[x.lo] || 0) + 1; return { ...x, id: `${x.lo}-${n[x.lo]}`, ...(b.exam && { exam: b.exam }) }; }));
}
const banks = { gh300: bank(gh300), gh600: bank(gh600) };
export function load(id) {
  const x = EXAMS[id];
  EXAM = { id, ...x.exam }; DOMAINS = x.domains; LOS = x.objectives; LESSONS = x.lessons; DRILLS = x.drills; CASES = x.cases || {};
  QUESTIONS = banks[id]; byId = Object.fromEntries(QUESTIONS.map(q => [q.id, q])); PRACTICE = QUESTIONS.filter(q => !q.exam);
  const at = id === 'gh300' ? 2 : 3;
  GLOSSARY = TERMS.filter(t => t[at]).map(t => [t[0], t[1], t[at]]);
}
load('gh300');
