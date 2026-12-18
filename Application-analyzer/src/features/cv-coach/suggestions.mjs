export const track = {
  label: 'Software Engineering',
  skills: [
    { name: 'Building software', terms: /\b(?:django|react|flask|node\.js|web app|rest api|backend|front.end)\b/i, action: 'Build and document a small web app. Add what you built, the tools you used, and a link if you can share it.' },
    { name: 'Testing and debugging', terms: /\b(?:unit tests?|integration tests?|end.to.end tests?|pytest|jest|debugg(?:ed|ing)|fixed bugs?)\b/i, action: 'Write a test for one real feature or bug. Add what the test covers and what changed.' },
    { name: 'Version control and collaboration', terms: /\b(?:git|github|gitlab|pull requests?|code reviews?|version control)\b/i, action: 'Use a branch and a pull request to document a small change. Add a short explanation of your contribution.' },
  ],
};
const wordsOfWork = /\b(?:built|created|wrote|developed|implemented|designed|maintained|fixed|reviewed|contributed|deployed|tested|used|debugged|added|refactored|shipped)\b/i;
const aspirationOrNegation = /\b(?:not|no|never|learning|interested in|want to|plan to|hope to|would like|familiar with)\b/i;

export function compareCv(text) {
  const parts = text.slice(0, 60_000).split(/(?:\r?\n|[!?;]|\.\s)+/).map((x) => x.trim());
  const matched = [];
  const unshown = [];
  for (const skill of track.skills) {
    if (parts.some((p) => wordsOfWork.test(p) && skill.terms.test(p) && !aspirationOrNegation.test(p))) {
      matched.push(skill.name);
    } else {
      unshown.push(skill);
    }
  }
  return { matched, unshown: unshown.map((x) => x.name), next: unshown[0]?.action ?? 'Pick one project and add a concrete result, such as what became easier or what the test caught.' };
}
