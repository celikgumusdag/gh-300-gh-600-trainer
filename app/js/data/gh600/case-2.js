// Invented company. The parts are shown above every question of the case.
export const cases = {
  ferry: { title: 'Skerry Ferries', parts: [
    ['The company', '<p>Skerry Ferries sells tickets for island crossings. One repository, <code>skerry/booking</code>, holds the booking service in <code>api/</code>, the website in <code>web/</code> and database changes in <code>db/</code>. The default branch is <code>main</code>.</p>'],
    ['Today', '<ul><li>Copilot in the cloud fixes bugs from issues. A second, custom agent prepares database migrations.</li><li>Agents often start with no idea why earlier decisions were made, so they undo them.</li><li>The repository instructions say “use REST”; a newer design note says new services use gRPC.</li><li>Two migrations were prepared for the same table on the same day.</li><li>A migration once dropped a column that the reporting team still needed.</li></ul>'],
    ['What the company wants', '<ul><li>A destructive migration runs only after the owner of the data has agreed.</li><li>Work that stops halfway can be picked up by another agent or person.</li><li>The agent gets no more access than its task needs.</li><li>Failures can be analyzed weeks later.</li></ul>'],
    ['Limits', '<ul><li>The team uses GitHub features only.</li><li>Developers keep reviewing through pull requests.</li></ul>'],
  ] },
};
