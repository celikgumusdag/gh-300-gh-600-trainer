// Original study notes. t = section title, los = objectives covered, p = points, ex = worked example [title, steps], trap = common mistake.
import { code } from '../q.js';
const table = (title, head, rows) => `<figure class="fig"><figcaption>${title}</figcaption><table class="t"><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table></figure>`;

export default {
1: [
 { t: 'What makes an agent', los: ['1.1', '1.2', '1.3'], p: [
  'An <b>assistant</b> suggests, and you act. An <b>agent</b> pursues a goal over several steps, uses tools and reacts to feedback.',
  'Its cycle is <b>plan, act, evaluate</b>. On GitHub: a plan in the pull request, commits on a branch, checks and reviews.',
  'A <b>task contract</b> names inputs (context, limits), outputs (pull request, evidence) and success criteria.',
  'Four <b>anti-patterns</b>: no plan, too many rights, hidden reasoning, blind trust in green checks.'],
  ex: ['A contract for a security fix', [
   'Input: the link to the alert, changes only in <code>src/</code> and the lock file, no workflow changes.',
   'Output: a pull request with a plan and links to the runs.',
   'Success: all checks pass <b>and</b> the vulnerable version is gone, also as an indirect dependency.',
   'The agent updates the package. The build is green, but the old version is still in the lock file. The task is not done.']],
  trap: '“CI passed” is necessary, not sufficient. Look for the criterion that describes the real aim.' },
 { t: 'Plan before action', los: ['1.4', '1.5', '1.6', '1.7'], p: [
  '<b>Plan-first:</b> the plan is approved before code exists. For high risk. <b>Plan and code together:</b> faster, for low and medium risk. Both are reviewed before the merge.',
  'A good plan has goal, scope with files, steps, checkable success criteria, risks and a way back.',
  '<b>Guidance</b> is a sentence in a prompt. <b>Enforcement</b> is a missing tool, a required check, an environment with reviewers.',
  'Give a planning agent read-only tools and hand over to another agent after the approval.'],
  ex: ['Make the plan a required check', [
   'The template <code>.github/pull_request_template.md</code> has a section “Plan”.',
   'A workflow fails when this section is empty.',
   'A ruleset makes this check required.',
   'Now the plan is no longer a request: without it, nobody can merge.']],
  trap: 'If the question says “ensure” or “enforce”, every option with an instruction in the prompt is wrong.' },
 { t: 'Autonomy and evidence', los: ['1.8', '1.9', '1.10'], p: [
  'How far an agent may go depends on the <b>risk</b>, not on how good the model is.',
  '<b>Autopilot</b> decides whether it goes on without asking. <b>Permissions</b> decide what it may use. They are separate.',
  'Minimum evidence: plan, commits, runs, uploaded reports, approvals.',
  'People belong at <b>decision points</b>: approve the action, review the change, escalate, accept the result.'],
  fig: table('Risk and control', ['Risk', 'Example', 'Control'], [['Low', '<code>docs/</code>, formatting', 'Auto-merge after checks'], ['Medium', '<code>src/</code>, package updates', 'Checks and one review'], ['High', '<code>infra/</code>, workflows', 'Code owners, stricter rules'], ['Critical', 'Production, secrets', 'Environment approval']]),
  ex: ['Four answers for one report', [
   'A number is wrong: <b>revise</b>, with requirement, finding, correction and check.',
   'The agent wants to change the source data: <b>reject</b>, it is outside the task.',
   'Nobody said which quarter is meant: <b>clarify</b>.',
   'Everything matches: <b>approve</b> and write down what you checked.']],
  trap: 'More approvals are not automatically safer. Put them where the effect is large or cannot be undone.' },
],
2: [
 { t: 'Give tools and rights', los: ['2.1', '2.2', '2.3'], p: [
  'Begin with the task: which tools does it <b>need</b>? Reading is not enough for a fix, and shell is too much for a summary.',
  'A <b>custom agent</b> is a file in <code>.github/agents/</code>. Only <code>description</code> is required. <code>tools</code> missing = all tools, <code>[]</code> = none.',
  'Names for tools: <code>read</code>, <code>edit</code>, <code>search</code>, <code>execute</code>, <code>agent</code>, or <code>server/tool</code> for MCP.',
  'In the CLI: <code>--allow-tool</code>, <code>--deny-tool</code>. <b>Deny wins</b>, even over <code>--allow-all</code> and saved approvals.'],
  ex: ['A reviewer that cannot write', [
   'Task: find risky changes. It has to read and search, nothing else.' + code(`
---
name: reviewer
description: Explains risky changes in a pull request
tools: ["read", "search"]
---
You review changes. Name the risk and the line.`),
   'Someone asks it to “quickly fix” a line. It cannot: <code>edit</code> is not in the list.',
   'The fix goes to another agent or a person, on purpose.']],
  trap: 'Leaving out <code>tools</code> does not mean “no tools”. It means all of them.' },
 { t: 'Connect MCP servers', los: ['2.4', '2.5', '2.6', '2.7'], p: [
  '<b>MCP</b> gives agents tools from other systems. The <b>GitHub MCP server</b> is best used remotely, with OAuth.',
  'For Copilot in the cloud you enter JSON in the repository settings: <code>mcpServers</code>, then <code>type</code>, <code>url</code> or <code>command</code>, and <code>tools</code>.',
  'Secrets for it start with <code>COPILOT_MCP_</code>. Only tools are supported, no resources or prompts. The agent uses them <b>without asking</b>.',
  'A <b>registry</b> helps to find servers. An <b>allowlist</b> in <code>managed-settings.json</code> enforces: <code>allowedMcpServers</code>, <code>deniedMcpServers</code>.'],
  ex: ['Connect an error tracker', [
   'The agent should read error reports, not close them.' + code(`
{ "mcpServers": { "errors": {
  "type": "http",
  "url": "https://errors.example/mcp",
  "tools": ["get_issue"],
  "headers": { "Authorization":
    "$COPILOT_MCP_ERRORS" } } } }`),
   'The token is an Agents secret named <code>COPILOT_MCP_ERRORS</code>.',
   '<code>tools</code> names the one tool that reads. <code>["*"]</code> would also allow closing.']],
  trap: 'Discovering is not restricting. If the question asks for control, the answer is the allowlist or the policy, not the catalog.' },
 { t: 'Run in the right place', los: ['2.8', '2.9', '2.10', '2.11', '2.12', '2.13'], p: [
  '<b>Cloud sandbox:</b> Linux, hosted by GitHub, the default where you can choose. <b>GitHub Actions:</b> for setup steps, larger or self-hosted runners and Windows. The choice cannot be changed later.',
  'The organization limits Copilot in the cloud to <b>selected repositories</b>.',
  'The agent pushes to <b>one branch</b> only, normally <code>copilot/…</code>. Its draft pull request is reviewed and merged by a person. Workflows wait for “Approve and run workflows”.',
  '<code>copilot-setup-steps.yml</code> on the default branch, with a job of the same name, prepares Actions sessions. The <b>firewall</b> limits the internet.',
  'In CI: <code>copilot -p</code> in a step, or an <b>agentic workflow</b> written in Markdown and compiled to a <code>.lock.yml</code>.'],
  ex: ['Install a private package first', [
   'The agent wastes time because <code>npm ci</code> fails.' + code(`
# .github/workflows/copilot-setup-steps.yml
on: workflow_dispatch
jobs:
  copilot-setup-steps:
    runs-on: ubuntu-latest
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@v5
      - run: npm ci`),
   'You merge the file to <code>main</code> and start it by hand once: green.',
   'In the next session the packages are there before the agent begins.']],
  trap: 'The job has to be called <code>copilot-setup-steps</code>. With any other name Copilot ignores it.' },
 { t: 'Fail safely', los: ['2.14', '2.15', '2.16', '2.17', '2.18'], p: [
  '<b>Retry</b> only passing errors, such as a timeout, and only a limited number of times.',
  '<b>Escalate</b> when the same check fails twice: what failed, what was tried, evidence, proposed next step.',
  '<b>Roll back</b> with small pull requests. Deploy a fixed commit or tag, not “the newest state”. In the CLI, <code>/undo</code> takes back the last work.',
  '<b>Trace:</b> commits of Copilot link to the session log. The audit log has <code>actor:Copilot</code>, <code>agent_session_id</code> and the <code>user</code> who started it.'],
  ex: ['A red check at night', [
   '23:10 The test “export” fails. The agent reads the log and corrects a date.',
   '23:14 The same test fails with the same message.',
   'The agent stops and writes: “Export expects local time, the server gives UTC. Tried: date format. Option A: convert in the export.”',
   '08:30 A developer reads three lines and chooses option A.']],
  trap: 'A denied permission is no passing error. Do not repeat it and do not lift it: ask whether the task needs it.' },
],
3: [
 { t: 'Three kinds of memory', los: ['3.1', '3.2', '3.3'], p: [
  '<b>Short-term:</b> the running session. <b>Long-term:</b> curated knowledge for later tasks. <b>External:</b> issues, pull requests, documents. External memory is the source of truth.',
  'Store only what influences the result: requirements, decisions, ways to test.',
  '<b>Copilot Memory</b> has <b>repository facts</b> (true for everyone there) and <b>user preferences</b> (true for you, everywhere). Unused entries expire after 90 days by default.',
  'Memory needs care: <b>expire</b>, <b>prune</b>, <b>summarize</b>, and <b>reset</b> when a basic assumption changes.'],
  ex: ['Where does it belong?', [
   '“Refunds need two approvals”: a requirement, so it goes in the issue.',
   '“We chose a queue because of the evening peak”: a decision, so it goes in the pull request or a document.',
   '“Tests run with <code>pnpm test</code>”: always true here, so it goes in the repository instructions.',
   '“Line 40 looked odd, checked, fine”: nowhere.']],
  trap: 'Remembering everything is not the goal. Old and doubled information makes results worse.' },
 { t: 'State you can resume', los: ['3.4', '3.5', '3.7'], p: [
  'The <b>pull request</b> anchors the state: description = current plan and decisions, commits = progress, checks = results.',
  'To <b>resume</b>: open the pull request, read description and issue, look at commits, check the last runs, go on.',
  'Between IDE, CLI and GitHub you pass on <b>references</b> (pull request, branch, commit, run), not copies of a chat.',
  'Logs and artifacts are kept for 90 days by default. What should last longer belongs in the description or a document.'],
  ex: ['Monday morning', [
   'On Friday an agent stopped halfway. Its pull request says: “Step 3 of 5 done, open: paging.”',
   'Two checks are green, <code>paging</code> is red.',
   'You start a new session with the link and one sentence: “Go on with step 4, see the description.”',
   'Nothing is done twice.']],
  trap: 'The complete old chat is the wrong thing to hand over. A short summary with links is right.' },
 { t: 'Drift, conflict, stale', los: ['3.6', '3.8', '3.9'], p: [
  '<b>Drift:</b> the work moves away from the goal. Compare the changes with the acceptance criteria.',
  '<b>Conflict:</b> two places say different things. Keep one place per kind of information.',
  '<b>Stale:</b> it was true once. Bring the branch up to date, look at the newest commits and runs.',
  'The cure is always the same: <b>go back to the source of truth</b>, compare, correct, run the checks again.'],
  ex: ['Name the problem', [
   'The issue wants CSV, the agent builds a new page: drift.',
   'The issue says 30 seconds, the instructions say 60: conflict.',
   'The branch is three weeks old and uses a renamed function: stale.']],
  trap: 'More context does not cure these problems. Better context does.' },
],
4: [
 { t: 'Define and measure success', los: ['4.1', '4.2', '4.3', '4.4'], p: [
  'Write the criteria <b>before</b> the work, in the issue. They have to be checkable.',
  'Signals: tests, builds, scans, reviews, acceptance by the owner. No signal is enough alone.',
  'A check only blocks when it is a <b>required status check</b> in a ruleset or branch protection.',
  '<b>CodeQL</b> finds vulnerabilities in code, <b>secret scanning</b> finds keys, <b>dependency review</b> finds risky packages.'],
  ex: ['Green and still wrong', [
   'Issue: “10% discount for students.”',
   'The agent changes the price calculation. All 240 tests pass.',
   'The reviewer reads the criterion and tries a normal customer: also 10% less.',
   'No test covered “not a student”. The agent adds the condition and the missing test.']],
  trap: 'A workflow that runs is not yet a gate. Without “required” a red result does not stop the merge.' },
 { t: 'Find and fix causes', los: ['4.5', '4.6', '4.7', '4.8', '4.9'], p: [
  'Begin with the <b>first specific error</b> in the log, not with the last line and not with the agent’s own summary.',
  '<b>Reasoning error:</b> wrong conclusion. Make the criteria clearer. <b>Tool misuse:</b> wrong command or configuration. Change the tools. <b>Context issue:</b> missing, old or contradictory information. Repair the source.',
  'Change <b>one</b> thing, run the same task again, compare.',
  'Keep the control that found the problem. Relaxing a check hides the cause.'],
  ex: ['Tests in the wrong folder', [
   'Three pull requests in a row put tests next to the code instead of in <code>tests/</code>.',
   'Cause: nobody ever wrote the rule down. A context issue.',
   'You add <code>.github/instructions/tests.instructions.md</code> with the folder and one example.',
   'You repeat the last task. The test is in the right place.']],
  trap: 'Repairing the result by hand is never the best answer to a repeated mistake. Change its cause.' },
],
5: [
 { t: 'Orchestrate and isolate', los: ['5.1', '5.2'], p: [
  '<b>In sequence</b> when one step needs the result of another (<code>needs</code>, <code>workflow_run</code>). <b>In parallel</b> when tasks are independent and touch different files.',
  '<b>Fan-out, fan-in:</b> several jobs side by side, then one job that <code>needs</code> them all.',
  'Isolate with <b>one branch</b>, <b>one workflow</b> and <b>its own permissions</b> per agent.',
  '<b>Concurrency:</b> the group <code>${{ github.workflow }}-${{ github.ref }}</code> with <code>cancel-in-progress: true</code> replaces old runs of the same workflow on the same branch.'],
  ex: ['Two analyses, one plan', [
   'A specification is to be checked for gaps and for risks.' + code(`
jobs:
  gaps:
    runs-on: ubuntu-latest
  risks:
    runs-on: ubuntu-latest
  plan:
    needs: [gaps, risks]
    runs-on: ubuntu-latest`),
   '<code>gaps</code> and <code>risks</code> start at the same time.',
   '<code>plan</code> waits for both. If one fails, it does not start.']],
  trap: 'A group with only <code>github.ref</code> also stops other workflows on this branch.' },
 { t: 'Conflicts and handoffs', los: ['5.3', '5.4', '5.5', '5.6'], p: [
  '<b>Textual:</b> same lines, Git reports it. <b>Semantic:</b> clean merge, broken behavior, only tests find it. <b>Policy:</b> protected area. <b>Duplicate:</b> two solutions for one problem.',
  'Settle in advance who decides: code owners, rules, and a person after two failed tries.',
  'A handoff holds <b>decision, reason, open points, next owner</b>.',
  'Clear names help later: branch <code>agent/deps/123</code>, title <code>[agent: deps] …</code>, label, link to the run. Deleted artifacts show up as <code>action:artifact.destroy</code>.'],
  ex: ['Clean merge, broken app', [
   'Agent A renames <code>getPrice</code> to <code>priceOf</code>. Agent B adds a new call of <code>getPrice</code>.',
   'Different files, so Git merges both without a word.',
   'The app fails. This is a semantic conflict.',
   'The new required check merges <code>main</code> into the branch first and then runs the tests. Next time it is red before the merge.']],
  trap: '“No merge conflict” does not mean “no conflict”.' },
 { t: 'Watch and recover', los: ['5.7', '5.8', '5.9'], p: [
  'Signs of <b>coordination failures</b>: partial execution, stalled runs, competing pull requests, flapping.',
  'Look at timelines, required checks, run history and artifacts. <code>gh agent-task view --log --follow</code> shows a session live.',
  '<b>Degraded behavior</b> causes no error. Compare regularly with known cases.',
  'Recover with bounded retries, escalation and rollback. <b>First limit the damage, then search.</b>'],
  ex: ['Flapping', [
   'A workflow has started 14 times since midnight, always with the same red check.',
   'Run history: the agent changes a line, the next run changes it back.',
   'You stop the agent. Cause: two instructions contradict each other.',
   'You remove one of them and set a limit: after two equal failures the agent stops.']],
  trap: 'More retries do not solve a stalled system. Find out what it is waiting for.' },
 { t: 'Life cycle of agents', los: ['5.10', '5.11', '5.12'], p: [
  '<b>Add:</b> settle responsibility, paths, permissions and owner first. Begin narrow.',
  '<b>Replace:</b> test privately. A profile in <code>.github/agents</code> of the repository <code>.github-private</code> is the test version; moved to <code>agents/</code>, it is released.',
  '<b>Retire:</b> switch off triggers, remove secrets and rights, keep the history.',
  'Every agent needs an <b>owner</b>. An agent without one is a risk.'],
  ex: ['Retire the old reviewer', [
   'The new version has been running for two weeks and finds more in the fixed test set.',
   'You remove the old profile and its schedule.',
   'You delete its secret and its entry in the allowlist.',
   'Its pull requests and reports stay: they are part of the audit trail.']],
  trap: 'Retiring means more than deleting the file. Forgotten secrets and schedules live on.' },
],
6: [
 { t: 'Risk decides', los: ['6.1', '6.2', '6.3', '6.6', '6.7'], p: [
  'Two questions: <b>How large is the effect? Can it be undone?</b>',
  'Four levels: <b>read-only</b>, <b>propose-only</b>, <b>execute with guardrails</b>, <b>human-authorized</b>.',
  'People decide on merges in high-risk areas, deployments, secrets and deletions. Routine runs without them.',
  'For <b>irreversible</b> steps the agent prepares and a person authorizes, visibly and recorded.',
  'Speed comes from automating low risk, small pull requests and good evidence, not from fewer rules.'],
  ex: ['One agent, three levels', [
   'It corrects a typo in <code>docs/</code>: auto-merge after the checks.',
   'It updates a package: pull request, checks, one review.',
   'It prepares a migration that deletes a column: plan, backup, approval by the owner of the data in the environment <code>production</code>.']],
  trap: '“Small change” does not mean “low risk”. One line in a workflow can expose every secret.' },
 { t: 'Enforce the limits', los: ['6.4', '6.5'], p: [
  '<b>Least privilege:</b> read-only for the workflow, write rights only in the job that needs them.',
  'Store production secrets in the <b>environment</b>, not for the whole repository.',
  '<b>Hooks</b> in <code>.github/hooks/</code> run your script at fixed points. <code>preToolUse</code> can answer <code>deny</code>. If the script crashes, the call is denied; a timeout lets it through.',
  'Rulesets, required checks and code owners apply to agents just as they do to people.'],
  ex: ['Block a dangerous command', [
   'The hook runs before every tool.' + code(`
{ "version": 1,
  "hooks": { "preToolUse": [ {
    "type": "command",
    "bash": "./scripts/guard.sh" } ] } }`),
   'The agent wants to run <code>rm -rf build ../</code>.',
   '<code>guard.sh</code> prints <code>"permissionDecision": "deny"</code> with a reason.',
   'The command does not run. The agent reads the reason and deletes only <code>build</code>.']],
  trap: 'A hook that only writes a log prevents nothing. For “block”, look for <code>preToolUse</code> with <code>deny</code>.' },
],
};
