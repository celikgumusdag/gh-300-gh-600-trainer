// GH-300 as in the official study guide: domains with their weight, objectives in our own words with their main source.
export const exam = { code: 'GH-300', name: 'GitHub Copilot', total: 65, target: 46, minutes: 100 };

export const domains = [
  { n: 1, title: 'Use Copilot responsibly', share: '15–20%', count: 11 },
  { n: 2, title: 'Copilot features', share: '25–30%', count: 18 },
  { n: 3, title: 'Data and architecture', share: '10–15%', count: 9 },
  { n: 4, title: 'Prompt engineering', share: '10–15%', count: 9 },
  { n: 5, title: 'Developer productivity', share: '10–15%', count: 9 },
  { n: 6, title: 'Privacy and safeguards', share: '10–15%', count: 9 },
];
export const objectives = {
  '1.1': ['Risks and limits of generative AI', 'chatCard'], '1.2': ['Ethical and responsible use', 'rai'], '1.3': ['Possible harms and how to reduce them', 'rai'],
  '1.4': ['Why output has to be validated', 'inlineCard'], '1.5': ['Working with Copilot responsibly', 'best'],
  '2.1': ['Set up Copilot in the IDE', 'installIde'], '2.2': ['Ways to call Copilot', 'chatIde'], '2.3': ['Set up content exclusion', 'exclHow'],
  '2.4': ['Copilot CLI: what it is for', 'cli'], '2.5': ['Copilot CLI: install and sign in', 'cliInstall'], '2.6': ['Copilot CLI: commands', 'cliRef'],
  '2.7': ['Copilot CLI: interactive sessions', 'cliUse'], '2.8': ['Copilot CLI: scripts and permissions', 'cliRun'], '2.9': ['Agent mode, MCP and subagents', 'agentMode'],
  '2.10': ['Copilot code review', 'review'], '2.11': ['Spaces, summaries and instructions', 'instr'], '2.12': ['Chat commands and prompt files', 'cheat'],
  '2.13': ['Policies for organizations', 'policies'], '2.14': ['Audit log', 'audit'], '2.15': ['Seats through the REST API', 'rest'],
  '3.1': ['How data is used and shared', 'hosting'], '3.2': ['From your input to the prompt', 'promptLearn'], '3.3': ['Proxy, filters and post-processing', 'promptLearn'],
  '3.4': ['Life cycle of a suggestion', 'promptLearn'], '3.5': ['Limits of the models', 'chatCard'],
  '4.1': ['Prompt structure and context', 'prompting'], '4.2': ['How Copilot finds context', 'context'], '4.3': ['Zero-shot, one-shot, few-shot', 'promptLearn'],
  '4.4': ['Good prompting habits', 'prompting'], '4.5': ['Principles of prompt engineering', 'promptLearn'], '4.6': ['Chat history and long sessions', 'context'],
  '5.1': ['Generate, refactor, document', 'useCases'], '5.2': ['Learn and stay in the flow', 'useCases'], '5.3': ['Sample data and legacy code', 'useCases'],
  '5.4': ['Unit and integration tests', 'chatCard'], '5.5': ['Edge cases and assertions', 'inlineCard'], '5.6': ['Security and performance', 'useCases'],
  '6.1': ['Effect of exclusions and editor settings', 'excl'], '6.2': ['Ownership and limits of output', 'manage'], '6.3': ['Public code filter', 'match'], '6.4': ['Fix common problems', 'trouble'],
};
