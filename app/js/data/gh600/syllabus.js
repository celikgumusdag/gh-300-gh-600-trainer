// GH-600 as in the official study guide: domains with their weight, objectives in our own words with their main source.
export const exam = { code: 'GH-600', name: 'Agentic AI Developer', total: 50, target: 35, minutes: 120 };

export const domains = [
  { n: 1, title: 'Architecture and SDLC', share: '15–20%', count: 9 },
  { n: 2, title: 'Tools and environments', share: '20–25%', count: 11 },
  { n: 3, title: 'Memory and state', share: '10–15%', count: 6 },
  { n: 4, title: 'Evaluation and tuning', share: '15–20%', count: 9 },
  { n: 5, title: 'Multi-agent systems', share: '15–20%', count: 9 },
  { n: 6, title: 'Guardrails', share: '10–15%', count: 6 },
];
export const objectives = {
  '1.1': ['Steps an agent can take over', 'found'], '1.2': ['Anti-patterns', 'found'], '1.3': ['Inputs, outputs, success criteria', 'arch'], '1.4': ['Planning apart from execution', 'arch'],
  '1.5': ['A structured plan', 'arch'], '1.6': ['Check the plan', 'arch'], '1.7': ['No action before approval', 'arch'], '1.8': ['Degree of autonomy', 'gov'], '1.9': ['Artifacts you can inspect', 'arch'], '1.10': ['Points for human intervention', 'sup'],
  '2.1': ['Which tools an agent needs', 'agentCfg'], '2.2': ['Configure tools', 'agentCfg'], '2.3': ['Tool permissions', 'cliTools'], '2.4': ['Add an MCP server', 'mcpRepo'], '2.5': ['GitHub MCP server', 'ghMcp'],
  '2.6': ['MCP registries', 'registry'], '2.7': ['MCP allowlists', 'allowlist'], '2.8': ['Where the agent runs', 'sandbox'], '2.9': ['Limit the agent to repositories', 'cloudOrg'], '2.10': ['Agents in CI', 'cliActions'],
  '2.11': ['Limits per branch', 'risks'], '2.12': ['Branches and pull requests', 'risks'], '2.13': ['Prepare and limit the environment', 'setup'], '2.14': ['Handle errors', 'arch'], '2.15': ['Retries', 'arch'],
  '2.16': ['Rollbacks', 'cliBack'], '2.17': ['Escalation', 'gov'], '2.18': ['Traceability', 'auditAgent'],
  '3.1': ['Short-term, long-term, external memory', 'mem'], '3.2': ['Scope of memory', 'memory'], '3.3': ['Expire, prune, reset', 'memory'], '3.4': ['State in durable artifacts', 'mem'], '3.5': ['Resume work', 'mem'],
  '3.6': ['Context drift', 'mem'], '3.7': ['Share state between tools', 'mem'], '3.8': ['Conflicting context', 'mem'], '3.9': ['Stale context', 'mem'],
  '4.1': ['Expected outcomes', 'mem'], '4.2': ['Evaluation signals', 'mem'], '4.3': ['Result against intent', 'mem'], '4.4': ['Scanning tools', 'risks'], '4.5': ['Find failures in logs', 'mem'], '4.6': ['Classify root causes', 'mem'],
  '4.7': ['Revise instructions', 'mem'], '4.8': ['Refine memory', 'mem'], '4.9': ['Refine tools', 'mem'],
  '5.1': ['Orchestration patterns', 'multi'], '5.2': ['Isolation', 'multi'], '5.3': ['Conflicts between agents', 'multi'], '5.4': ['Artifacts for audits', 'multi'], '5.5': ['Decisions and handoffs', 'multi'], '5.6': ['Analysis after the fact', 'multi'],
  '5.7': ['Failed and stalled runs', 'multi'], '5.8': ['Degraded behavior', 'multi'], '5.9': ['Recovery', 'multi'], '5.10': ['Add agents', 'agentNew'], '5.11': ['Replace agents', 'agentTest'], '5.12': ['Retire agents', 'multi'],
  '6.1': ['Classify actions by risk', 'gov'], '6.2': ['Autonomy levels', 'gov'], '6.3': ['Actions kept for humans', 'gov'], '6.4': ['Block violations', 'hooks'], '6.5': ['Least privilege', 'gov'], '6.6': ['Authorize irreversible changes', 'gov'], '6.7': ['Keep the speed', 'gov'],
};
