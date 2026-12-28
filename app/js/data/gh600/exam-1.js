import { q, dd, yn, ord, code } from '../q.js';
const c = { c: 'parcel' };

export default [
// ---- 1 Architecture and SDLC (8 + 1)
q('1.1', 'Which behavior shows that a system works as an <b>agent</b> and not as an assistant?',
  'It opens a pull request, reads the failed check and pushes a correction', 'An agent pursues a goal over several steps, uses tools, creates durable artifacts and reacts to feedback.',
  'It explains in the chat which commands you should run to update a package', 'You still carry out every step yourself. That is an assistant.',
  'It answers faster than a person could', 'Speed does not make an agent.',
  'It suggests the rest of a line while you type', 'An inline suggestion waits for you at every step.'),
q('1.2', 'A pull request from an agent contains 40 changed files, green checks and the description “Improvements”. Which anti-pattern is this first of all?',
  'Execution without a visible plan', 'Nobody can see goal, scope or assumptions. A required plan section in the template prevents this.',
  'Too many required reviewers on one pull request', 'Nothing here says who has to review.',
  'Missing retries after a failed check', 'The checks are green.',
  'A context window that is too small for the repository', 'The number of files says nothing about the window.'),
dd('1.3', 'An agent has to fix a known vulnerability. Sort the parts of its task contract.', [
  ['Link to the security alert, allowed folder <code>src/</code>', ['Input', 'Output', 'Success criterion'], 'Inputs are what the agent needs: context, limits, constraints.'],
  ['Pull request with a plan and a link to the workflow run', ['Output', 'Input', 'Success criterion'], 'Outputs are what the agent hands in.'],
  ['The vulnerable version is no longer used anywhere, not even indirectly', ['Success criterion', 'Input', 'Output'], 'It says when the goal is reached.'],
  ['No changes to workflows without a review by the platform team', ['Input', 'Output', 'Success criterion'], 'A constraint is part of the input.']],
  'Good success criteria describe the intent (“vulnerability gone”), not only a green build.'),
q('1.4', 'A change to the login service is risky and hard to undo. Which way of working fits?',
  'A pull request with the plan only; code follows after its approval', 'Plan-first: people check the intent before any code exists. That suits high risk.',
  'Plan and code in one pull request, because the review happens anyway', 'This is fine for low or medium risk. Here it would show wrong code before the intent is agreed.',
  'Code first, and a plan if a reviewer asks for one', 'Without a plan, reviewers only see the result.',
  'A direct push to main with a detailed commit message', 'This skips every control.'),
q('1.5', 'Which entry makes a plan <b>verifiable</b>?',
  '“Done when the check <i>unit</i> passes and GET /health returns 200 on staging.”', 'Anyone can check it without asking the agent.',
  '“Done when the code is cleaner, better structured and easier to maintain than it was before.”', 'Cleaner for whom? This cannot be checked.',
  '“Done when the agent has no further suggestions for improvements.”', 'The agent would judge its own work.',
  '“Done by Friday.”', 'That is a date, not a result.'),
q('1.7', 'A planning agent must not change files. What <b>enforces</b> this?',
  'Its profile only lists the tools <code>read</code> and <code>search</code>', 'What is not in the tool list cannot be used. That is a limit, not a request.',
  'A sentence in its prompt: “You must never edit files, whatever the user says.”', 'Instructions guide a model but cannot guarantee anything.',
  'A label “planning” on its pull requests', 'A label informs people.',
  'A larger model that follows instructions better', 'Better is not guaranteed.'),
q('1.8', 'For which task is full automation, including the merge, most acceptable?',
  'Correcting spelling in <code>docs/</code>, with required checks', 'Low risk and easy to undo. Auto-merge after required checks is enough.',
  'Changing a workflow in <code>.github/workflows/</code>', 'A small change there can affect the whole pipeline: high risk.',
  'Rotating a production secret', 'Critical: a person has to approve it.',
  'Updating the database schema of the live system', 'Hard to undo, with an effect on users.'),
yn('1.9', 'Which of these are artifacts that a reviewer can still inspect weeks later?', [
  ['The commits and the discussion of a pull request', true, 'They stay in the repository.'],
  ['A thought the agent had but did not write down', false, 'What is not recorded cannot be reviewed.'],
  ['A test report uploaded with <code>actions/upload-artifact</code>', true, 'It is kept for a set time, 90 days by default.']],
  'Observability has to be designed: plan, commits, runs, reports and decisions leave traces on GitHub.'),

// ---- 2 Tools and environments (9 + 2)
dd('2.2', 'Complete the profile of an agent that reviews code but must not change it.' + code(`
# .github/agents/reviewer.agent.md
---
name: reviewer
[1]: Checks pull requests for risky changes
tools: [2]
[3]: true
---
You review changes and explain risks.`), [
  ['[1] is the required property', ['description', 'purpose', 'title', 'prompt'], 'description is the only required property.'],
  ['[2] allows reading and searching only', ['["read", "search"]', '["*"]', '[]', '["read", "edit"]'], 'Leaving tools out or using "*" would allow everything, [] would allow nothing.'],
  ['[3] stops Copilot from choosing the agent by itself', ['disable-model-invocation', 'user-invocable', 'infer', 'handoffs'], 'With this set to true, someone has to select the agent. infer is retired.']],
  'The profile limits what the agent can do; the text below it says how it should work.', { s: 'agentCfg' }),
q('2.3', 'Copilot CLI runs with these options. What can the agent do?' + code(`
--allow-tool='shell(git:*), write'
--deny-tool='shell(git push)'`),
  'Edit files and commit, but not push', 'write allows edits, git:* allows git commands, and the deny rule removes push. Deny wins.',
  'Everything, because write includes all shell commands', 'write only covers changing files.',
  'Push only after a question to the user', 'A denied tool is not offered at all, not even with a question.',
  'Only read, because a deny rule switches off all allow rules', 'The deny rule only concerns git push.'),
q('2.4', 'You add an MCP server in the repository settings for Copilot in the cloud. It needs an API key. Where does the key belong?',
  'In an Agents secret whose name starts with <code>COPILOT_MCP_</code>', 'Only secrets and variables with this prefix are passed to the MCP configuration.',
  'In the JSON configuration, because only administrators can see it', 'Keys do not belong in a configuration in plain text.',
  'In <code>.github/copilot-instructions.md</code>', 'Then the key is in the repository and in every prompt.',
  'In an Actions secret with any name', 'The agent has its own secrets. It does not receive the Actions secrets of the repository.', { s: 'mcpRepo' }),
yn('2.4', 'You configured a new MCP server for Copilot in the cloud. Judge the statements.', [
  ['Copilot asks for approval before each use of its tools.', false, 'It uses the configured tools on its own. So allow only the tools you need.'],
  ['The key <code>tools</code> lets you allow single tools of the server.', true, 'GitHub recommends naming specific read-only tools.'],
  ['The agent can also use the resources and prompts of the server.', false, 'Only MCP tools are supported here.']],
  'An MCP server widens what the agent can reach. Review it like a risky dependency.', { s: 'mcpRepo' }),
q('2.7', 'An enterprise wants to allow only approved MCP servers, in a way that users cannot get around by renaming a server. What is the recommended method?',
  '<code>allowedMcpServers</code> in <code>managed-settings.json</code>', 'It matches by URL or command, and users cannot override it. An entry in <code>deniedMcpServers</code> always wins.',
  'A wiki page with the approved servers and a yearly reminder to all developers', 'This informs, but blocks nothing.',
  'A custom registry with “Registry only”, which compares names', 'This works, but it matches by name or ID only, and an edited configuration can get around it.',
  'A content exclusion rule for <code>mcp.json</code>', 'This hides the file from Copilot. It does not control servers.', { s: 'allowlist' }),
q('2.8', 'Your project needs Windows and a self-hosted runner. Where should Copilot in the cloud run the session?',
  'On GitHub Actions', 'Setup steps, larger or self-hosted runners and Windows are only available there.',
  'In a cloud sandbox', 'The sandbox is a Linux environment hosted by GitHub.',
  'It does not matter, because you can switch during the session', 'The environment is chosen at the start and cannot be changed afterwards.',
  'In the browser of the person who starts it', 'The agent runs on a server.', { s: 'sandbox' }),
dd('2.10', 'Complete the workflow that runs Copilot CLI every night.' + code(`
on:
  [1]:
    - cron: '30 2 * * *'
permissions:
  [2]
jobs:
  report:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5
      - run: npm install -g @github/copilot
      - env:
          [3]: \${{ secrets.COPILOT_PAT }}
        run: copilot -p "Summarize open risks" -s`), [
  ['[1] starts the run at a fixed time', ['schedule', 'workflow_dispatch', 'workflow_run', 'repository_dispatch'], 'schedule takes a cron expression. workflow_dispatch is a manual start.'],
  ['[2] is enough to read the code', ['contents: read', 'contents: write', 'write-all', 'id-token: write'], 'The report only reads. More rights would be a risk without a benefit.'],
  ['[3] signs in Copilot CLI', ['COPILOT_GITHUB_TOKEN', 'NPM_TOKEN', 'COPILOT_MCP_TOKEN', 'ACTIONS_TOKEN'], 'This variable is made for Copilot CLI and comes before GH_TOKEN and GITHUB_TOKEN.']],
  'Trigger, permissions, credentials: check these three first in every workflow question.', { s: 'cliActions' }),
q('2.13', 'Copilot works on GitHub Actions and needs a private package installed before it starts. What do you add?',
  'A job named <code>copilot-setup-steps</code> in <code>.github/workflows/copilot-setup-steps.yml</code>', 'File and job need exactly this name, and the file has to be on the default branch.',
  'A sentence in the custom instructions: “Install the package first.”', 'The agent may try, but it can fail or skip it. Setup steps run every time.',
  'A <code>postinstall</code> script in the repository of the package', 'That changes the package, not the environment of the agent.',
  'A job named <code>setup</code> in any workflow that runs on push', 'Copilot does not pick up a job with another name.'),
ord('2.17', 'A required check fails for an agent. Put the reaction in the right order.',
  ['Read the log and find the cause', 'Correct the change on the same branch', 'Run the check again', 'Stop when the same check fails a second time', 'Hand over to a person with evidence and a proposed next step'],
  'Bounded retries, then escalation. This keeps an agent from running in circles.', { s: 'arch' }),

// ---- 3 Memory and state (5 + 1)
dd('3.1', 'Which kind of memory is it?', [
  ['The last three instructions in the running session', ['Short-term', 'Long-term', 'External'], 'It helps with the current task and ends with the session.'],
  ['Curated knowledge: “We use optimistic locking because of the order peaks”', ['Long-term', 'Short-term', 'External'], 'Selected knowledge that is reused across tasks.'],
  ['The acceptance criteria in an issue', ['External', 'Short-term', 'Long-term'], 'Stored outside the agent, durable and open to everyone.']],
  'External memory is the source of truth, because people and agents can check it at any time.'),
q('3.3', 'What happens to a repository fact in Copilot Memory that nobody uses or confirms?',
  'It is deleted after a set time, 90 days by default', 'Expiry keeps old facts from misleading the agent. For repository facts the time can be changed.',
  'It stays for ever, until an owner deletes it', 'Unused facts expire by themselves.',
  'It moves to the personal preferences of its author', 'The two types are stored separately.',
  'It is copied to all forks of the repository', 'A fork does not get the stored memories.', { s: 'memory' }),
q('3.5', 'A session stopped halfway. A new session should go on. What should it look at first?',
  'The pull request with its description, commits and checks', 'These artifacts show what is done, what was decided and what is open.',
  'The complete chat log of the old session', 'It is long and hides the important points. A short summary with links is better.',
  'Nothing, a fresh start is always cleaner', 'This repeats finished work and may contradict decisions.',
  'The list of all branches in the repository, sorted by the date of the last push', 'It does not show the state of this task.'),
q('3.6', 'The issue asks for an export as CSV. After two hours the agent is redesigning the export page. What is this, and what helps?',
  'Context drift: read the issue again and compare the changes with its criteria', 'The work has moved away from the goal. Going back to the source of truth corrects the course.',
  'A tool error: give the agent more permissions for the page and let it finish the redesign', 'The tools work. The direction is wrong.',
  'A merge conflict: rebase the branch on main', 'No conflicting change is mentioned.',
  'Normal progress: a new page is a useful extra', 'It is work nobody asked for.'),
q('3.8', 'The issue says “timeout 30 s”, a comment in the chat says “60 s”, and the pull request says “45 s”. How do you prevent such conflicts?',
  'One place for each kind of information, and changes are made only there', 'Requirements live in the issue. The others link to it instead of repeating the value.',
  'Repeat the value in every prompt so that the agent cannot miss it', 'More copies create more contradictions.',
  'Let the agent use the average of the values', 'This hides the conflict.',
  'Always trust the newest chat message, because it is the most recent', 'A chat is not durable and is not visible to everyone.'),

// ---- 4 Evaluation and tuning (7 + 2)
q('4.1', 'When should the success criteria of an agent task be written?',
  'Before the work, in the issue', 'Then agent and reviewer use the same yardstick, and nobody fits the criteria to the result.',
  'After the first pull request, when the result can be seen', 'Then the result shapes the criteria.',
  'During the review, by the reviewer who happens to be available', 'The agent would have worked without a goal.',
  'Never, because the agent works out the goal from the code', 'Code shows what is, not what is wanted.'),
q('4.2', 'How do you make sure that nobody can merge while the tests are failing?',
  'Make the test job a required status check in a ruleset', 'Only as a required check does a red result block the merge.',
  'Write in the README that red pull requests must not be merged', 'A rule on paper blocks nothing.',
  'Let the workflow run on every push to every branch', 'It would run, but a red result would not stop the merge.',
  'Ask the agent to merge only when everything is green', 'An instruction is no enforcement, and others can still merge.'),
q('4.3', 'All checks are green. The issue asked for a discount for students, but the change gives it to everyone. What does this show?',
  'Checks prove what they test; the intent has to be compared as well', 'No test covered the condition “students”. A reviewer compares the result with the acceptance criteria.',
  'The checks are broken and should be removed', 'They work, but they test something else.',
  'The model needs a larger context window', 'The requirement was short and known.',
  'Green checks are worthless for the work of agents, so people should test everything by hand', 'They are necessary, but not sufficient.'),
dd('4.4', 'Which tool finds it?', [
  ['An API key in a commit', ['Secret scanning', 'Code scanning (CodeQL)', 'Dependency review', 'Unit tests'], 'Secret scanning knows the patterns of keys and tokens.'],
  ['User input that ends up in an SQL query', ['Code scanning (CodeQL)', 'Secret scanning', 'Dependency review', 'Unit tests'], 'CodeQL follows data through the code.'],
  ['A new package with a known vulnerability', ['Dependency review', 'Code scanning (CodeQL)', 'Secret scanning', 'Unit tests'], 'It compares new dependencies with known advisories.']],
  'By default, Copilot in the cloud runs such checks on its own code before it finishes a pull request.'),
dd('4.6', 'What is the root cause? Classify each failure.', [
  ['The agent read “remove inactive users” as “delete all users without an order”', ['Reasoning error', 'Tool misuse', 'Context issue'], 'It drew a wrong conclusion from a clear source.'],
  ['The agent called the deploy script with the wrong flag', ['Tool misuse', 'Reasoning error', 'Context issue'], 'Right goal, wrong use of a tool.'],
  ['The agent worked with a specification that was replaced last week', ['Context issue', 'Reasoning error', 'Tool misuse'], 'The information was out of date.']],
  'The cause decides the cure: clearer instructions, a better tool configuration or up-to-date context.'),
q('4.7', 'An agent puts new tests into the wrong folder again and again. Which change solves the cause?',
  'Add the folder and an example to the instructions for test files', 'A repeated mistake points to a missing rule. A path-specific instruction reaches every session.',
  'Move the files to the right folder by hand after every pull request of the agent', 'The mistake comes back.',
  'Give the agent write access to all folders', 'It already writes, only to the wrong place.',
  'Switch off the check that reports the wrong folder', 'This hides the mistake.'),
q('4.5', 'A run of the agent failed. Where do you start?',
  'With the first specific error in the log of the failed step', 'Later errors are often only consequences. The first one leads to the cause.',
  'With the last line of the log, because it is the most recent', 'It usually only says that the job ended.',
  'With the agent’s closing message, because it knows best what it did', 'The agent can claim success or misread the cause. Check the evidence.',
  'With a new run and the same settings', 'If the cause is not a passing problem, it fails again.'),

// ---- 5 Multi-agent systems (7 + 2)
q('5.1', 'When may two agents work in parallel?',
  'When their tasks do not depend on each other and touch different files', 'Isolation is the condition. Otherwise parallel work creates conflicts instead of speed.',
  'When both use the same model, the same instructions and the same set of tools', 'Equal models still collide on equal files.',
  'When the second one needs the result of the first', 'That is a sequence.',
  'Whenever enough runners are free', 'Capacity does not prevent conflicts.'),
dd('5.1', 'Complete the fan-out and fan-in pattern: two analyses run side by side, then one job merges their results.' + code(`
jobs:
  spec:
    runs-on: ubuntu-latest
  risk:
    runs-on: ubuntu-latest
  merge:
    [1]: [2]
    runs-on: ubuntu-latest`), [
  ['[1] makes the job wait', ['needs', 'if', 'uses', 'strategy'], 'needs names the jobs that have to finish first.'],
  ['[2]', ['[spec, risk]', '[merge]', 'always()', '[ubuntu-latest]'], 'Both analyses have to be done before the merge.']],
  'Jobs without needs run in parallel (fan-out). A job that needs several others brings them together (fan-in).', { s: 'multi' }),
q('5.2', 'Runs of the same workflow on the same branch should replace each other. Runs of <b>other</b> workflows on that branch must go on. Which group is right?',
  '<code>group: ${{ github.workflow }}-${{ github.ref }}</code>', 'Workflow plus branch: only runs of the same workflow on the same branch cancel each other, with cancel-in-progress: true.',
  '<code>group: ${{ github.ref }}</code>', 'Then all workflows of a branch share one group and stop each other.',
  '<code>group: ${{ github.run_id }}</code>', 'Every run has its own id, so nothing is ever cancelled.',
  '<code>group: production-deployments-of-all-branches</code>', 'One fixed name puts all branches into one group.'),
q('5.3', 'Two pull requests merge without a text conflict, but afterwards the app fails: one renamed a function that the other calls. What is this called, and what finds it early?',
  'A semantic conflict; run the tests on the merged state before merging', 'Git only sees lines. Only a test of the combined code shows the broken behavior.',
  'A textual conflict; Git reports it by itself', 'Git reported nothing, because different lines were changed.',
  'A policy conflict; add a further reviewer who knows both of the changed areas well', 'No rule for protected areas is involved.',
  'Duplicate work; close the older pull request', 'Both had different aims.'),
q('5.5', 'Agent A finished the analysis, agent B is to implement it. What makes a good handoff?',
  'Decision, reason, open points and next owner, written in the pull request', 'B, reviewers and auditors all read the same record.',
  'The complete chat of agent A as an attachment, so that B does not miss any detail of it', 'Too long, and the important part gets lost.',
  'A short message “ready” in the team chat', 'It contains neither the decision nor its reason.',
  'No handoff, because B can read the code', 'The analysis did not change any code.'),
yn('5.7', 'A multi-agent system is stuck. Which observations are signs of a <b>coordination</b> failure?', [
  ['Two pull requests block each other', true, 'Competing results are a typical coordination failure.'],
  ['A workflow starts again and again without coming closer to a result', true, 'This is called flapping.'],
  ['One agent has a typo in a comment', false, 'A small mistake of one agent is no problem of coordination.']],
  'Others are partial execution and approvals that never arrive. Diagnose with timelines, checks and run history.'),
q('5.11', 'You want to replace the review agent of your organization with a new version. What is the safest way?',
  'Test the new profile privately in <code>.github-private</code>, compare, then release it', 'Profiles in <code>.github/agents</code> of that repository can be tested there. Moved to <code>agents/</code>, they are released to everyone.',
  'Change the released profile directly, tell everyone about it and wait for complaints', 'Everyone would test it at once, in real work.',
  'Run both versions on every pull request for ever', 'Double comments and double costs, without a decision.',
  'Delete the old profile first, then write the new one', 'In between there is no review agent.', { s: 'agentTest' }),

// ---- 6 Guardrails (4 + 2)
dd('6.1', 'Which control fits the risk?', [
  ['Formatting in <code>docs/</code>', ['Full automation after checks', 'Pull request, checks, one review', 'Code owners and stricter rules', 'Environment approval'], 'Low risk: easy to undo.'],
  ['A minor update of a package', ['Pull request, checks, one review', 'Full automation after checks', 'Code owners and stricter rules', 'Environment approval'], 'Medium risk.'],
  ['A change to <code>.github/workflows/</code>', ['Code owners and stricter rules', 'Full automation after checks', 'Pull request, checks, one review', 'Environment approval'], 'High risk: a small change with large effects.'],
  ['A deployment to production', ['Environment approval', 'Full automation after checks', 'Pull request, checks, one review', 'Code owners and stricter rules'], 'Critical: the agent prepares, a person authorizes.']],
  'The more it affects and the harder it is to undo, the stronger the control.', { s: 'arch' }),
q('6.4', 'This hook is meant to block dangerous commands. The script prints the following. What happens?' + code(`
{ "permissionDecision": "deny",
  "permissionDecisionReason": "rm -rf is not allowed" }`),
  'The tool is not run, and the agent is told the reason', 'A <code>preToolUse</code> hook can deny a tool call. The agent can then look for another way.',
  'The tool runs, and the reason is written to the log', 'That would only be logging. deny blocks.',
  'The whole session ends at once', 'Only this one call is blocked.',
  'The hook asks the user to confirm', 'That would be the value ask.', { s: 'hooks' }),
q('6.5', 'A workflow has an analysis job that reads and a job that opens a pull request. How do you set the permissions?',
  'Read-only for the workflow, write rights only for the second job', 'Set the default low and raise it per job, only where it is needed.',
  'Write rights for the workflow, so both jobs surely work', 'The analysis would get rights it does not need.',
  '<code>write-all</code> for the workflow and a note in the README that explains the reason for it', 'A note does not reduce the damage if something goes wrong.',
  'No <code>permissions</code> key, because the default is always read-only', 'The default depends on the settings. State it explicitly.'),
q('6.3', 'Which step should always stay with a person, even if all checks are green?',
  'Approving the access to production secrets', 'High impact and hard to undo: a person with the responsibility decides.',
  'Formatting code according to the style guide', 'Easy to check and to undo.',
  'Adding labels to new issues', 'Labels are easy to correct, so they can be automated.',
  'Running the unit tests on a branch', 'Has no effect outside the branch.'),

// ---- Case study: Duin Parcels (10)
q('1.10', 'Where should Duin Parcels place the point at which a person decides about deployments?',
  'An environment <code>production</code> with the release manager as required reviewer', 'The job waits until the release manager approves. This is a gate that nobody can overlook, and it is recorded.',
  'A comment in the workflow: “Ask the release manager before you run this.”', 'A comment stops nothing. This is how the broken version went live.',
  'A review by any developer on each pull request', 'This checks the change, not the moment of the deployment.',
  'A message to the release manager after each deployment', 'Then the decision has already been made.', { ...c, s: 'envs' }),
q('2.11', 'The company wants to see which agent changed what. What is the first step for the branches?',
  'One branch and one pull request per agent and task', 'For example <code>agent/deps/1234</code>. Commits no longer mix, and a rollback concerns one task.',
  'Keep the shared branch, but let the agents write their names into the commit messages', 'The changes still mix, and one broken commit blocks all of them.',
  'Let all agents push to <code>main</code>, where the history is complete', 'This removes review and protection.',
  'A new repository for each agent', 'The agents work on the same code. Copies would drift apart.', { ...c, s: 'multi' }),
dd('2.12', 'Complete the rules so that the platform team reviews infrastructure.', [
  ['File that names the owners', ['CODEOWNERS', 'AGENTS.md', 'SECURITY.md', 'copilot-instructions.md'], 'CODEOWNERS assigns reviewers by path.'],
  ['Line in it', ['/infra/ @duin/platform', '@duin/platform /infra/', '/infra/ required: platform', 'infra: review=platform'], 'First the path, then the owner.'],
  ['Setting that makes the review binding', ['Require review from code owners', 'Allow auto-merge', 'Require linear history', 'Restrict who can fork'], 'Without this rule in the ruleset, CODEOWNERS only suggests reviewers.']],
  'CODEOWNERS routes, the ruleset enforces. Both are needed.', { ...c, s: 'gov' }),
q('3.4', 'After the incident nobody could tell why the release agent had acted. Where should agents record plans and decisions?',
  'In the description and the comments of their pull request', 'There they are next to commits and checks, durable and visible for everyone.',
  'In the private memory of each agent', 'Reviewers cannot see it.',
  'In the console output of the workflow', 'Logs expire, and nobody looks for decisions there.',
  'In a direct message to the person who started the agent', 'Only one person has it.', { ...c }),
q('4.2', 'Which signal would have stopped the broken version <b>before</b> the deployment?',
  'A required check that tests the built version on staging', 'It tests what is going to be deployed, and as a required check it blocks.',
  'A dashboard that shows the number of deployments per week', 'It shows the past and says nothing about this version.',
  'A longer description in the pull request', 'It helps people, but it does not test.',
  'A higher limit for the running time of the workflow', 'More time finds no defect.', { ...c, s: 'mem' }),
q('4.9', 'The deps agent also changed files in <code>src/</code> several times. Which change to the tool configuration helps most?',
  'A check that fails when its pull request touches files outside the manifest and lock files', 'The limit is tested automatically, every time, whatever the agent intended.',
  'A friendly reminder in the title of each issue that the agent must not change anything in <code>src/</code>', 'Reminders can be overlooked.',
  'More tools, so that the agent can repair <code>src/</code> properly', 'This widens the scope instead of narrowing it.',
  'A second deps agent that checks the first one', 'It has the same weakness.', { ...c, s: 'multi' }),
q('5.2', 'All three agents use one workflow. What is the main advantage of one workflow per agent?',
  'Triggers, permissions and logs belong to exactly one agent', 'So rights can be cut to size, and a failure points to one agent.',
  'The workflows run faster, because the files are shorter', 'The length of the file hardly matters.',
  'Pull requests are no longer needed', 'They remain the place for review.',
  'The agents can then use the same branch without any risk', 'The branch needs its own isolation.', { ...c }),
ord('5.9', 'At night, a check of the refactor agent fails again and again. Put the desired behavior in order.',
  ['The agent reads the log and corrects its branch', 'The check runs again', 'It fails a second time for the same reason', 'The agent stops and writes a short report in the pull request', 'A person decides in the morning'],
  'Two failures for the same reason are the usual threshold. Nothing keeps running all night.', { ...c, s: 'multi' }),
q('6.5', 'What should replace this line for the refactor agent?' + code('permissions: write-all'),
  '<code>contents: write</code> and <code>pull-requests: write</code>, only in the job that needs them', 'It has to push its branch and open a pull request. It needs nothing else.',
  '<code>permissions: read-all</code>, because reading is always enough', 'Then it could not push or open a pull request.',
  '<code>id-token: write</code>, because tokens are safer than permissions', 'This allows signing in to cloud providers. The refactor agent does not need it.',
  'Nothing: remove the line and add the agent to the administrators', 'This would give it even more rights.', { ...c }),
q('6.7', 'Documentation fixes should not wait for a person. How does the company reach this without weakening the other rules?',
  'Auto-merge for changes that only touch <code>docs/</code>, after required checks', 'Low risk, easy to undo, still tested. All other paths keep their rules.',
  'Remove the review rule for all agents', 'Then changes to infrastructure would go through as well.',
  'Give the documentation agent the account of an administrator', 'It could then do far more than fix texts.',
  'Collect the fixes and approve them once a month without looking', 'This is slow and only pretends to be a review.', { ...c }),
];
