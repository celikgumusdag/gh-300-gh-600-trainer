// Invented company. The parts are shown above every question of the case.
export const cases = {
  museum: { title: 'Harbor Museum', parts: [
    ['The company', '<p>Harbor Museum runs its website and ticket shop from the repository <code>harbor/site</code>: pages in <code>content/</code>, the shop in <code>shop/</code> and deployment workflows in <code>.github/workflows/</code>. Five developers and two editors work there.</p>'],
    ['Today', '<ul><li>Three custom agents: <b>triage</b> labels issues, <b>writer</b> drafts page texts, <b>fixer</b> repairs bugs in the shop.</li><li>Every agent has all tools and the GitHub token may write everything.</li><li>An agent once followed an instruction that a visitor had written into an issue.</li><li>Nobody knows who is responsible for the triage agent.</li><li>Since a model change, triage puts many bugs under “question”.</li></ul>'],
    ['What the museum wants', '<ul><li>Text changes go live quickly; shop changes are checked carefully.</li><li>No secret of the payment provider is ever available to an agent that does not need it.</li><li>Quality problems of agents are noticed early.</li><li>Old agents can be removed without loose ends.</li></ul>'],
    ['Limits', '<ul><li>The museum has a small budget for people’s time.</li><li>GitHub features only.</li></ul>'],
  ] },
};
