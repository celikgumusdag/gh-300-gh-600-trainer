// Endless rounds on exact names. items: [what it does, the name]. Names in one list must not overlap in meaning.
const c = t => `<code>${t}</code>`;
export default [
  { id: 'yaml', name: 'Workflow keys', hint: 'GitHub Actions YAML that agents depend on', lo: '2.10', s: 'wfSyntax', ask: 'Which key or value', items: [
    ['makes a job wait for other jobs', c('needs')], ['limits what GITHUB_TOKEN may do', c('permissions')], ['keeps runs of one group from overlapping', c('concurrency')], ['stops the older run when a newer one starts', c('cancel-in-progress')], ['ties a job to approval rules and its own secrets', c('environment')],
    ['starts a workflow by hand', c('workflow_dispatch')], ['starts a workflow after another one has finished', c('workflow_run')], ['starts a workflow at fixed times', c('schedule')], ['lets a job request an OpenID Connect token', c('id-token: write')], ['chooses the runner', c('runs-on')], ['runs a job or step only under a condition', c('if')]] },
  { id: 'files', name: 'Files and folders', hint: 'Where agents find their configuration', lo: '2.2', s: 'agentCfg', ask: 'Which file or folder', items: [
    ['holds the profiles of custom agents in a repository', c('.github/agents/')], ['holds hook configurations', c('.github/hooks/')], ['prepares the Actions environment before the agent starts', c('copilot-setup-steps.yml')], ['assigns reviewers by path', c('CODEOWNERS')],
    ['holds the instructions for the whole repository', c('.github/copilot-instructions.md')], ['holds instructions for certain paths', c('.github/instructions/')], ['holds enterprise settings that users cannot override', c('managed-settings.json')], ['holds a skill with its instructions', c('SKILL.md')], ['gives every pull request the same sections', c('pull_request_template.md')]] },
  { id: 'hooks', name: 'Hook events', hint: 'When does the hook run?', lo: '6.4', s: 'hooks', ask: 'Which event', items: [
    ['fires before a tool runs and can deny it', c('preToolUse')], ['fires after a tool has finished successfully', c('postToolUse')], ['fires after a tool has failed', c('postToolUseFailure')], ['fires when a session begins', c('sessionStart')], ['fires when a session ends', c('sessionEnd')],
    ['fires when a prompt is sent', c('userPromptSubmitted')], ['fires when the main agent finishes a turn', c('agentStop')], ['fires when a subagent has finished', c('subagentStop')], ['fires when an error occurs during execution', c('errorOccurred')], ['fires before the context is summarized', c('preCompact')]] },
];
