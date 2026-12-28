// Original study notes. t = section title, los = objectives covered, p = points, ex = worked example [title, steps], trap = common mistake.
import { code } from '../q.js';
const table = (title, head, rows) => `<figure class="fig"><figcaption>${title}</figcaption><table class="t"><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table></figure>`;

export default {
1: [
 { t: 'Limits and harms of AI', los: ['1.1', '1.2', '1.3'], p: [
  'A language model produces <b>likely</b> text. It can be wrong and still sound certain. Such an invented answer is a <b>hallucination</b>.',
  'Quality follows the training data. Rare languages, new libraries and unusual formats get weaker answers. <b>Bias</b> in the data can come back in the output.',
  'Six principles guide responsible AI: <b>fairness</b>, <b>reliability and safety</b>, <b>privacy and security</b>, <b>inclusiveness</b>, <b>transparency</b> and <b>accountability</b>.',
  '<b>Prompt injection</b> hides an instruction in content the AI reads, such as an issue or a web page. Copilot in the cloud filters hidden characters and HTML comments, works on one branch and cannot merge.'],
  ex: ['One feature, four harms', [
   'Copilot writes a rule that ranks job applicants. It uses the postcode: possible <b>bias</b>.',
   'It calls a library function that does not exist: a <b>hallucination</b>. The build finds it.',
   'It builds an SQL query from user input: a <b>security</b> hole. Code scanning and a reviewer find it.',
   'It copies a long block that resembles public code: a <b>license</b> question. The public code setting shows it.']],
  trap: 'Accountability never moves to the tool. Any answer that makes GitHub, the model or “nobody” responsible is wrong.' },
 { t: 'Validate what you accept', los: ['1.4', '1.5'], p: [
  '<b>Understand first.</b> If you do not understand a suggestion, ask for an explanation before you accept it.',
  '<b>Then check</b> correctness, security, readability and maintainability. Use tests, linters and code scanning as with your own code.',
  '<b>Good uses:</b> repetitive code, tests, explanations, refactoring, regular expressions. <b>Poor uses:</b> decisions that need an accountable expert, and questions that have nothing to do with programming.',
  'Passing tests prove only what the tests check.'],
  ex: ['Reviewing a generated date function', [
   'Read it. It adds 86,400 seconds to get “tomorrow”.',
   'Ask yourself when a day is not 24 hours long: when the clocks change.',
   'Write a test for that date. It fails.',
   'Ask Copilot to use the calendar functions of the date library, and run the tests again.']],
  trap: 'A review by a second AI is useful, but it does not replace the human review.' },
],
2: [
 { t: 'Copilot in the IDE', los: ['2.1', '2.2', '2.12'], p: [
  '<b>Inline suggestions</b> appear while you type. Tab accepts, Esc rejects, Alt+] and Alt+[ step through alternatives, Ctrl+→ takes one word. A comment above the code guides them.',
  '<b>Inline chat</b> (Ctrl+I or Command+I) changes code where you are. The <b>chat view</b> has three modes: <b>Ask</b> answers, <b>Plan</b> agrees on steps first, <b>Agent</b> does the work.',
  'Three signs add precision to a chat prompt: <code>/</code> for a command (<code>/explain</code>, <code>/fix</code>, <code>/tests</code>), <code>#</code> for context (<code>#file</code>, <code>#selection</code>) and <code>@</code> for a participant (<code>@github</code>, <code>@terminal</code>).',
  '<b>Prompt files</b> (<code>.github/prompts/*.prompt.md</code>) store a task that comes back. You start them yourself.'],
  ex: ['One bug, three ways in', [
   'You select the failing function and type <code>/explain</code>: now you know what it should do.',
   'You press Ctrl+I and write “handle an empty list”: three lines change in place.',
   'You switch to Agent: “Do the same in all repository classes and run the tests.” Several files change, and you review them.']],
  trap: 'Without an Agent option in the list, the usual reason is a policy of your organization, not a missing plan.' },
 { t: 'Copilot CLI', los: ['2.4', '2.5', '2.6', '2.7', '2.8'], p: [
  '<b>Install</b> with npm (<code>npm install -g @github/copilot</code>, Node.js 22+), WinGet or Homebrew. Start with <code>copilot</code>, trust the folder, sign in with <code>/login</code>.',
  '<b>Interactive:</b> <code>@file</code> adds a file, <code>!</code> runs a shell command yourself, Shift+Tab switches to plan mode, <code>/review</code> checks local changes, <code>/delegate</code> passes work on, <code>/compact</code> frees context.',
  '<b>Scripts:</b> <code>copilot -p "…"</code> runs one prompt. Add <code>-s</code> for a clean answer and <code>--no-ask-user</code> so that nothing waits for you.',
  '<b>Permissions:</b> <code>--allow-tool</code> and <code>--deny-tool</code>. <b>Deny always wins.</b> <code>--yolo</code> allows everything and belongs only in an isolated environment.',
  'For automation, set <code>COPILOT_GITHUB_TOKEN</code>. It wins over <code>GH_TOKEN</code>, <code>GITHUB_TOKEN</code> and a saved login.'],
  ex: ['A release note from a script', [
   'The task needs Git to read the history, and permission to write one file.' + code(`
copilot -p "Write release notes since the last tag to NOTES.md" \\
  --allow-tool='shell(git:*), write' \\
  --deny-tool='shell(git push)' --no-ask-user`),
   '<code>shell(git:*)</code> allows all git commands, the deny rule takes push out again.',
   'No question can stop the run, because <code>--no-ask-user</code> is set.',
   'You read NOTES.md before you publish it.']],
  trap: 'Copilot CLI is not the old extension <code>gh copilot suggest</code>. If an answer offers both, <code>copilot</code> is the current tool.' },
 { t: 'Agents, MCP and review', los: ['2.9', '2.10'], p: [
  '<b>Agent mode</b> runs in your IDE: it chooses files, edits, runs commands and repeats. You approve commands and review the changes.',
  '<b>Subagents</b> do a part of the work in their own context window and return only the result. They cannot start further subagents.',
  '<b>MCP</b> connects Copilot to other tools and data. Administrators control it with the policy “MCP servers in Copilot” and an allowlist.',
  '<b>Copilot in the cloud</b> works in the background, on its own branch, and ends with a draft pull request.',
  '<b>Code review</b> comments on a pull request. By default its review does not count as an approval. Locally, <code>/review</code> does the same before you commit.'],
  ex: ['Which agent for which job?', [
   'You sit at the code and want to steer: agent mode in the IDE.',
   'A search through 200 files would fill your chat: a subagent does it and reports back.',
   'A well-described issue can wait until tomorrow: assign it to Copilot in the cloud.',
   'The pull request is ready: request a review from Copilot, then from a colleague.']],
  trap: 'Copilot’s review is a comment. A rule that needs one approval still needs a person, unless an administrator changed the default.' },
 { t: 'Instructions and Spaces', los: ['2.11'], p: [
  '<b>Custom instructions</b> are applied automatically. Keep them short and free of contradictions.',
  'On GitHub.com the order is: personal, then repository, then organization instructions. All relevant ones are sent along.',
  '<b>Copilot Spaces</b> collect repositories, issues, files and notes for well-informed answers. They stay in sync and can be shared.',
  '<b>Pull request summaries</b> describe the changes for reviewers. Check them before you save.'],
  fig: table('Where does it go?', ['File or place', 'Applies to'], [
   ['<code>.github/copilot-instructions.md</code>', 'Every request in the repository'], ['<code>.github/instructions/*.instructions.md</code>', 'Files that match <code>applyTo</code>'], ['<code>AGENTS.md</code>', 'Agents that work in the repository'],
   ['<code>.github/prompts/*.prompt.md</code>', 'Only when you start it'], ['Personal instructions', 'Your own chats on GitHub.com'], ['Organization instructions', 'Work on the GitHub website and code review']]),
  ex: ['Rules for tests only', [
   'The team wants Vitest and no snapshots, but only in test files.',
   'They create <code>.github/instructions/tests.instructions.md</code>.' + code(`
---
applyTo: "**/*.test.ts"
---
Use Vitest. Do not write snapshot tests.`),
   'A request in <code>cart.test.ts</code> follows the rule. A request in <code>cart.ts</code> does not see it.']],
  trap: 'Instructions are always on, prompt files are on demand. The exam likes to swap the two.' },
 { t: 'Administration', los: ['2.3', '2.13', '2.14', '2.15'], p: [
  '<b>Policies</b> switch features on or off for an organization or enterprise. An enterprise setting wins over the organization.',
  'With seats from several organizations, the <b>least restrictive</b> policy applies to most features. For sensitive ones, such as public code matches, the <b>most restrictive</b> applies.',
  '<b>Content exclusion</b> needs Copilot Business or Enterprise. Repository administrators, organization owners and enterprise owners can set it.',
  'The <b>audit log</b> keeps events for 180 days: changes to plan, seats and policies, and agent activity. It does not hold the prompts from local clients.',
  'The <b>REST API</b> adds and removes seats and lists them with <code>last_activity_at</code>.'],
  ex: ['Clean up unused seats', [
   'The owner lists all seats with <code>GET /orgs/ORG/copilot/billing/seats</code>.',
   'A script picks those with a <code>last_activity_at</code> older than 60 days.',
   'The people get a message and a week to answer.',
   'The script removes the seats that are left. The audit log shows the change under <code>action:copilot</code>.']],
  trap: '<code>action:copilot</code> finds events about your plan. <code>actor:Copilot</code> finds what agents did.' },
],
3: [
 { t: 'The way of a prompt', los: ['3.2', '3.3', '3.4'], p: [
  '<b>Collect:</b> code before and after the cursor, file name and type, neighboring open tabs, project structure. Seeing both sides is called <b>fill-in-the-middle</b>.',
  '<b>In:</b> the prompt travels over HTTPS to a <b>proxy</b> that blocks manipulation. A <b>toxicity filter</b> checks for hate and personal data.',
  '<b>Model:</b> a large language model writes the answer.',
  '<b>Out:</b> the toxicity filter again, checks for bugs and vulnerabilities, and optionally the filter for <b>public code</b>. What fails is shortened or thrown away.',
  'Then you accept, change or reject it, and the cycle starts again.'],
  ex: ['One line, step by step', [
   'You write <code>// return the newest invoice</code> in <code>invoices.ts</code>.',
   'Copilot adds the code around it, the file name and the open tab with the <code>Invoice</code> type.',
   'Proxy and filter let the prompt pass. The model answers with a function.',
   'The final checks find no problem. You see gray text and press Tab.']],
  trap: 'The check for public code comes after the model. Before the model there is no suggestion that could match.' },
 { t: 'Data and limits', los: ['3.1', '3.5'], p: [
  '<b>Business and Enterprise:</b> GitHub does not use the data to train models. <b>Free, Pro, Pro+, Max:</b> interaction data can be used unless you opt out in your settings.',
  'Models are hosted by different providers. Input and output still pass through Copilot’s filters.',
  'The <b>context window</b> has a fixed size. In long chats and with long files, details get lost.',
  'The model does not know what happened after its training. It also does not calculate reliably: let it write a program that calculates.'],
  ex: ['Why did it recommend an old function?', [
   'Copilot suggests <code>client.send()</code>, which version 5 removed last month.',
   'The training data ends earlier, so the model cannot know.',
   'You add the migration guide to the context and ask again.',
   'Now the answer uses the new function, because the prompt contains it.']],
  trap: 'Data retention depends on plan, settings and place. Answers with one number for everything are usually wrong.' },
],
4: [
 { t: 'Write a clear prompt', los: ['4.1', '4.4', '4.5'], p: [
  'The four S: <b>single</b> (one task), <b>specific</b> (explicit details), <b>short</b> (few words), <b>surround</b> (open files, good names).',
  'Go from <b>general to specific</b>: goal, input and output, rules, example.',
  '<b>Avoid “this” and “it”.</b> Name the function or select the code.',
  '<b>Split</b> large tasks and check each part. If the answer is almost right, ask for the missing part instead of starting again.',
  '<b>Role prompting</b> (“Act as a security expert”) steers the answer towards that knowledge.'],
  ex: ['From weak to strong', [
   'Weak: “Validate the email.”',
   'Goal: “Write a TypeScript function <code>isEmail</code>.”',
   'Input and output: “It takes a string and returns a boolean.”',
   'Rules: “Trim spaces first. No regular expression longer than one line.”',
   'Example: “<code> a@b.nl </code> is valid, <code>a@b</code> is not.”']],
  trap: 'Short does not mean vague. The best option is usually the one with input, output and rules, not the shortest one.' },
 { t: 'Context and examples', los: ['4.2', '4.3'], p: [
  '<b>In the editor</b> Copilot uses open files. Open the relevant ones and close the rest.',
  '<b>In chat</b> you add context yourself with <code>#file</code>, <code>#selection</code> or by selecting code. A <b>semantic index</b> finds code by meaning.',
  '<b>Zero-shot:</b> no example, fine for common tasks. <b>One-shot:</b> one example shows a pattern. <b>Few-shot:</b> several examples show a rule with its limits.'],
  ex: ['A log format nobody else has', [
   'Zero-shot: “Turn these log lines into JSON.” The fields get the wrong names.',
   'One-shot: you add one line and its JSON. The names are right, but a line without a user fails.',
   'Few-shot: you add a line without a user as well. Now both cases work.']],
  trap: 'Few-shot does not train the model. The examples count only for this conversation.' },
 { t: 'Manage a long chat', los: ['4.6'], p: [
  'Every message is sent along as context. Long chats use more <b>AI credits</b> and lose early details.',
  'Start a <b>new chat</b> for a new topic. Delete messages that led nowhere.',
  'For a long task, ask for a <b>summary</b> and go on with it. In the CLI, <code>/compact</code> does this and <code>/context</code> shows the usage.',
  'Save what always applies in custom instructions instead of repeating it.'],
  ex: ['Five requests in one chat', [
   'Create a login function, add error handling, add tests, add comments, make it faster: each step sends all earlier ones along.',
   'Next comes “add rate limiting”. You start a new chat with two sentences on the login function and the file.',
   'The answer is quicker, cheaper and does not repeat old decisions.']],
  trap: 'More history is not better. The exam expects a new chat for a new topic.' },
],
5: [
 { t: 'Write, change, explain', los: ['5.1', '5.2'], p: [
  'Copilot helps most with <b>repetitive code</b>, <b>refactoring</b>, <b>documentation</b> and <b>explanations</b>.',
  '<b>Refactoring</b> keeps the behavior. Have tests in place before you start.',
  'Chat in the IDE keeps you at the code: less searching, less <b>context switching</b>.',
  'For a new language or framework, build on what you know: “Explain this Rust code to a Java developer.”'],
  ex: ['Tame a 200-line method', [
   'Ask: “List what this method does, in steps.” You get five steps.',
   'Ask for tests that record today’s behavior and run them.',
   'Ask: “Extract step 2 into its own method, behavior unchanged.”',
   'Run the tests. Go on with step 3.']],
  trap: 'Adding a feature is no refactoring. Watch for options that change the result.' },
 { t: 'Tests and test data', los: ['5.3', '5.4', '5.5'], p: [
  'Copilot suggests <b>unit tests</b> (one part alone) and <b>integration tests</b> (several parts together). Say which one you want.',
  'Ask for <b>edge cases</b>: empty, zero, limits, just outside the limits, wrong type, very long.',
  'A good <b>assertion</b> compares with a value from the requirement. A test that calls the function on both sides always passes.',
  '<b>Sample data</b> should be invented. Never paste personal data from production.',
  'For <b>legacy code</b>: explain, check, record the behavior in tests, change in small steps.'],
  ex: ['Tests for a shipping rule', [
   'Rule: free from 50 euros, otherwise 4.95.',
   'Prompt: “Write unit tests for <code>shipping(total)</code>. Include the limit, one cent below it, zero and a negative amount.”',
   'You check the expected values against the rule: 50.00 → 0, 49.99 → 4.95.',
   'For −1 Copilot expects 4.95. The rule says nothing, so you ask the product owner.']],
  trap: 'High coverage with weak assertions finds little. Prefer the option that checks an exact value.' },
 { t: 'Security and performance', los: ['5.6'], p: [
  'Ask for a <b>review with a focus</b>: “Look for injection, missing checks and secrets.”',
  'Typical finds: SQL from user input, passwords in the code, missing validation, weak hashing.',
  'For <b>performance</b>, give a measurement and a goal. Measure again afterwards.',
  'Copilot does not replace code scanning, dependency checks or a load test.'],
  ex: ['A slow report', [
   'Measured: 4.2 seconds for 5,000 orders. Goal: under one second.',
   'Copilot sees a query inside a loop and proposes one query with a join.',
   'You run the tests: same result.',
   'You measure again: 0.3 seconds. Only now it is an improvement.']],
  trap: 'A concatenated SQL string is an injection risk, however tidy the code looks. The fix is a parameterized query.' },
],
6: [
 { t: 'Exclude content', los: ['6.1'], p: [
  'An excluded file gets <b>no inline suggestions</b>, does <b>not inform</b> answers elsewhere and is <b>not reviewed</b> by Copilot code review.',
  'It works in IDEs, the CLI, Copilot in the cloud and code review. In Xcode and Eclipse it covers inline suggestions only.',
  'It is <b>no security boundary</b>. Third-party MCP servers, symbolic links and scripts can get around it, and the IDE can pass on type information.',
  'Changes can take up to <b>30 minutes</b> to reach an open IDE.',
  'You can also switch Copilot off for a language in the settings of your editor.'],
  ex: ['Read a rule', [
   'The owner enters:' + code(`
"*":
  - "**/.env"
octo-repo:
  - "/scripts/**"`),
   '<code>"*"</code> means everywhere, so every <code>.env</code> file is excluded.',
   'In <code>octo-repo</code>, everything in and below <code>/scripts</code> is excluded.',
   'A colleague still sees suggestions in <code>/scripts</code>. After reloading the settings they are gone.']],
  trap: 'Exclusion does not protect a secret in the repository. Remove the secret and replace it.' },
 { t: 'Output and problems', los: ['6.2', '6.3', '6.4'], p: [
  '<b>Matching public code:</b> “Block” hides suggestions of about 150 characters or more that match. “Allow” shows a reference with repository and license.',
  'With a seat from an organization, its policy applies. On an individual plan you decide yourself.',
  '<b>IP indemnity</b> comes with Copilot Business and Enterprise.',
  '<b>No suggestions?</b> Check the icon, the language setting, exclusion, GitHub’s status page, the version of the extension, then sign out and in again.'],
  ex: ['One file is silent', [
   'Copilot works everywhere except in <code>keys.ts</code>. So it is not the network and not the plan.',
   'The icon has a diagonal line through it. You point at it.',
   'The tooltip names a rule of the organization: the file is excluded on purpose.',
   'Nothing is broken. If you need the file, you ask the organization owner.']],
  trap: 'One file: think of exclusion. All files: think of plan, sign-in, version or an incident.' },
],
};
