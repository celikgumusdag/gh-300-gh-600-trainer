import { exam, domains, objectives } from './syllabus.js';
import lessons from './lessons.js';
import exam1 from './exam-1.js';
import practice from './practice.js';
import exam2 from './exam-2.js';
import exam3 from './exam-3.js';
import practice2 from './practice-2.js';
import drills from './drills.js';
import { cases as case1 } from './case-1.js';
import { cases as case2 } from './case-2.js';
import { cases as case3 } from './case-3.js';
// Banks are only ever appended, because question ids depend on their order.
export default { exam, domains, objectives, lessons, drills, cases: { ...case1, ...case2, ...case3 }, banks: [{ exam: 1, list: exam1 }, { list: practice }, { exam: 2, list: exam2 }, { exam: 3, list: exam3 }, { list: practice2 }] };
