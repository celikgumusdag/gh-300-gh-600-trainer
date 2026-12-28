import { code } from '../q.js';
// Invented company. The parts are shown above every question of the case.
export const cases = {
  parcel: { title: 'Duin Parcels', parts: [
    ['The company', '<p>Duin Parcels delivers packages. Forty developers work in one repository, <code>duin/tracking</code>: a web app in <code>src/</code>, the infrastructure in <code>infra/</code> and workflows in <code>.github/workflows/</code>. The default branch is <code>main</code>.</p>'],
    ['Today', '<ul><li>Three agents work on their own: <b>deps</b> updates packages, <b>refactor</b> cleans up <code>src/</code>, <b>release</b> prepares deployments.</li><li>All three use one workflow and push to one shared branch, <code>agent/work</code>.</li><li>The workflow has <code>permissions: write-all</code>.</li><li>Last week the release agent deployed a broken version at night. Nobody had approved it, and the logs did not show which agent had changed what.</li></ul>'],
    ['What the company wants', '<ul><li>No deployment to production without a decision by the release manager.</li><li>Changes in <code>infra/</code> are reviewed by the platform team.</li><li>Documentation fixes should not wait for a person.</li><li>Every change can be traced to one agent, one run and one commit.</li><li>An agent that gets stuck must not keep running all night.</li></ul>'],
    ['Limits', '<ul><li>The solution uses GitHub features only.</li><li>Developers keep working with pull requests as they do today.</li></ul>'],
  ] },
};
export const workflow = code(`
permissions: write-all
on:
  push:
    branches: [agent/work]`);
