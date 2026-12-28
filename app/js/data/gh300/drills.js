// Endless rounds on exact names. items: [what it does, the name]. Names in one list must not overlap in meaning.
const c = t => `<code>${t}</code>`;
export default [
  { id: 'slash', name: 'Copilot CLI commands', hint: 'Slash commands inside a session', lo: '2.6', s: 'cliRef', ask: 'Which command', items: [
    ['shows how full the context window is', c('/context')], ['summarizes the conversation to free space', c('/compact')], ['starts a new conversation', c('/clear')], ['creates an implementation plan before coding', c('/plan')],
    ['hands the work to a remote session that opens a pull request', c('/delegate')], ['gives feedback on your local changes', c('/review')], ['allows access to another folder', c('/add-dir')], ['lets you pick an earlier session', c('/resume')],
    ['manages MCP servers', c('/mcp')], ['chooses the AI model', c('/model')], ['splits a task between parallel subagents', c('/fleet')], ['lets you browse and select custom agents', c('/agent')], ['shows the loaded instructions, skills, agents and hooks', c('/env')],
    ['creates custom instructions for the repository', c('/init')], ['signs you in', c('/login')], ['revokes the permissions given in this session', c('/reset-allowed-tools')], ['repeats a prompt at an interval', c('/every')]] },
  { id: 'options', name: 'Copilot CLI start options', hint: 'For scripts and permissions', lo: '2.8', s: 'cliRef', ask: 'Which option', items: [
    ['passes one prompt and exits when it is done', c('-p')], ['prints only the answer, without session details', c('-s')], ['lets the agent use a tool without asking', c('--allow-tool')], ['forbids a tool, even if another rule allows it', c('--deny-tool')],
    ['turns off questions to the user in automated runs', c('--no-ask-user')], ['opens the most recent session', c('--continue')], ['lets you choose a session to go on with', c('--resume')], ['runs the session in a cloud sandbox', c('--cloud')],
    ['gives full access to tools, paths and URLs', c('--yolo')], ['sets the model', c('--model')], ['limits the tools the model knows about', c('--available-tools')]] },
  { id: 'keys', name: 'Keys in VS Code', hint: 'Windows and Linux', lo: '2.2', s: 'inlineHow', ask: 'Which key', items: [
    ['accepts the inline suggestion', 'Tab'], ['rejects the inline suggestion', 'Esc'], ['shows the next suggestion', 'Alt+]'], ['shows the previous suggestion', 'Alt+['], ['accepts only the next word', 'Ctrl+→'], ['opens a panel with several suggestions', 'Ctrl+Enter'], ['opens inline chat', 'Ctrl+I'], ['opens quick chat', 'Ctrl+Shift+Alt+L']] },
  { id: 'chat', name: 'Chat in the IDE', hint: 'Slash commands, variables and participants', lo: '2.12', s: 'cheat', ask: 'Which keyword', items: [
    ['explains the code in the editor', c('/explain')], ['proposes a correction for the selected code', c('/fix')], ['writes unit tests for the selected code', c('/tests')], ['finds and fixes a failing test', c('/fixTestFailure')], ['creates a new project', c('/new')],
    ['adds the content of the current file to the prompt', c('#file')], ['adds the selected text to the prompt', c('#selection')], ['uses GitHub-specific skills', c('@github')], ['knows the commands and features of VS Code', c('@vscode')], ['helps with the integrated terminal', c('@terminal')]] },
];
