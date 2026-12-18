import { thinkgreenRoles } from './thinkgreenRoles.mjs';

const software = {
  label: 'Software Engineering',
  skills: [
    { name: 'Building software', terms: /\b(?:django|react|flask|node\.js|web app|rest api|backend|front.end)\b/i, action: 'Build and document a small web app. Add what you built, the tools you used, and a link if you can share it.' },
    { name: 'Testing and debugging', terms: /\b(?:unit tests?|integration tests?|end.to.end tests?|pytest|jest|debugg(?:ed|ing)|fixed bugs?)\b/i, action: 'Write a test for one real feature or bug. Add what the test covers and what changed.' },
    { name: 'Version control and collaboration', terms: /\b(?:git|github|gitlab|pull requests?|code reviews?|version control)\b/i, action: 'Use a branch and a pull request to document a small change. Add a short explanation of your contribution.' },
  ],
};

const item = (name, terms, action) => ({ name, terms, action });
export const tracks = {
  ...thinkgreenRoles,
  software: { ...software, aliases: ['software development', 'software developer', 'web developer', 'computer science', 'frontend', 'backend', 'full stack'] },
  marketing: { label: 'Marketing & Communications', aliases: ['digital marketing', 'content creator', 'copywriter', 'storytelling', 'communications officer', 'social media', 'public relations'], skills: [
    item('Campaign or content production', /\b(?:campaign|content calendar|newsletter|social media posts?|press release|storytelling)\b/i, 'Describe one campaign or piece of content you made, who it was for, and your contribution.'),
    item('Audience and messaging', /\b(?:audience research|audience segment|messaging|copywriting|brand voice|customer interviews?)\b/i, 'Add an example of adapting a message to a particular audience and why you chose that approach.'),
    item('Measuring results', /\b(?:engagement rate|conversion rate|click.through rate|open rate|campaign report|reach|marketing analytics)\b/i, 'Document one campaign measure and what you changed based on it.'),
  ] },
  analytics: { label: 'Data & Business Analytics', aliases: ['data analyst', 'business intelligence', 'reporting analyst', 'spreadsheet analyst', 'data analytics', 'monitoring and evaluation'], skills: [
    item('Preparing data', /\b(?:dataset|data cleaning|data validation|sql|pivot tables?|excel|spreadsheet)\b/i, 'Describe one dataset you cleaned or checked and how you handled errors or missing values.'),
    item('Analysis and interpretation', /\b(?:dashboard|forecast|trend analysis|data visualization|power bi|tableau|summary statistics|kpi)\b/i, 'Show one chart, dashboard, or analysis you made and explain your main finding.'),
    item('Using findings to inform decisions', /\b(?:recommended|insight|business decision|decision.making|performance report|baseline)\b/i, 'Add one decision your analysis supported, and note an important limitation.'),
  ] },
  projects: { label: 'Project Management', aliases: ['project coordinator', 'project officer', 'program management', 'programme management', 'project assistant', 'delivery manager'], skills: [
    item('Planning and prioritization', /\b(?:project plan|work plan|timeline|milestones?|sprint|delivery schedule|task tracker)\b/i, 'Describe a plan you built or managed, what came first, and why.'),
    item('Coordinating people and work', /\b(?:stakeholders?|project team|handover|workstream|team meetings?|partner coordination)\b/i, 'Explain how you coordinated a team or stakeholder group and what was delivered.'),
    item('Tracking progress and risks', /\b(?:risk register|progress report|status update|issue log|budget variance|dependencies)\b/i, 'Add an example of a risk you spotted and how you kept delivery on track.'),
  ] },
  operations: { label: 'Business Administration & Operations', aliases: ['business admin', 'administrative assistant', 'business administrator', 'office manager', 'operations assistant', 'procurement', 'office administration'], skills: [
    item('Organizing operations', /\b(?:office operations|workflows?|records|scheduling|inventory|procurement|supplier)\b/i, 'Describe an office process you organized and how you kept it reliable.'),
    item('Budgeting and administration', /\b(?:budget|invoices?|expense reports?|bookkeeping|payroll|reconciliation|petty cash)\b/i, 'Show one budget or administrative process you handled, without exposing confidential figures.'),
    item('Improving a process', /\b(?:standard operating procedure|checklist|turnaround time|process improvement|reporting system)\b/i, 'Write a short before-and-after example of a process you improved.'),
  ] },
  venture: { label: 'Entrepreneurship & Leadership', aliases: ['entrepreneurial leadership', 'founder', 'entrepreneur', 'social enterprise', 'enterprise development', 'team leadership', 'business founder'], skills: [
    item('Understanding customers or communities', /\b(?:customer interviews?|user research|needs assessment|market research|community consultations?)\b/i, 'Describe a conversation or research step that changed your understanding of the problem.'),
    item('Testing and delivering an idea', /\b(?:prototype|pilot|minimum viable product|mvp|business model|experiment|launched)\b/i, 'Describe one pilot or experiment, what you learned, and what you changed.'),
    item('Leading people and partnerships', /\b(?:partnerships?|team leadership|volunteers?|delegated|team of|partner organization)\b/i, 'Add a specific example of how you led a team or partnership to deliver an outcome.'),
  ] },
  conservation: { label: 'Conservation & Environment', aliases: ['environment', 'environmental science', 'conservation officer', 'restoration', 'biodiversity', 'climate', 'ecology', 'sustainability', 'field officer'], skills: [
    item('Field observation and data collection', /\b(?:field surveys?|transects?|quadrats?|field observations?|seedling counts?|sample plots?|field data)\b/i, 'Describe one field survey you carried out, the method you used, and what you recorded.'),
    item('Monitoring and quality checks', /\b(?:survival rates?|monitoring visits?|baseline|follow.up surveys?|data quality|species identification)\b/i, 'Add an example of a baseline and follow-up check, including what you couldn’t verify.'),
    item('Conservation or community action', /\b(?:restoration|habitat management|community outreach|community engagement|conservation plan|environmental education)\b/i, 'Describe your contribution to a conservation action and what changed for the site or community.'),
  ] },
};

const normalize = (value) => value.toLowerCase().normalize('NFD').replace(/\p{Mark}/gu, '').replace(/[^\p{Letter}\p{Number}]+/gu, ' ').trim();
const normalizeRole = (value) => normalize(value).split(' ').filter((word) => word !== 'and').join(' ');
export function searchTracks(query) {
  const input = normalizeRole(query.slice(0, 100));
  const tokens = input.split(' ').filter(Boolean);
  return Object.entries(tracks).flatMap(([id, current]) => {
    const names = [current.label, ...current.aliases].map(normalizeRole);
    const score = !tokens.length ? 1 : names.reduce((best, name) => {
      const words = name.split(' ');
      if (name === input) return Math.max(3, best);
      return tokens.every((token) => words.some((word) => word.startsWith(token))) ? Math.max(2, best) : best;
    }, 0);
    return score ? [{ id, label: current.label, group: current.group ?? 'Other career tracks', score }] : [];
  }).sort((a, b) => b.score - a.score || Number(b.group === 'ThinkGreen role profiles') - Number(a.group === 'ThinkGreen role profiles')).map(({ id, label, group }) => ({ id, label, group }));
}

const wordsOfWork = /\b(?:built|created|wrote|developed|implemented|designed|maintained|fixed|reviewed|contributed|deployed|tested|used|debugged|added|refactored|shipped|led|ran|coordinated|managed|measured|documented|tracked|analy[sz]ed|prepared|conducted|organized|organised|collected|recorded|delivered|planned|produced|launched|validated|cleaned|reported|presented|published|distributed|wrote|edited|interviewed|negotiated|secured|improved|recommended|evaluated|monitored|surveyed|restored|supervised|handled|facilitated)\b/i;
const aspirationOrNegation = /\b(?:not|no|never|learning|interested in|want to|plan to|hope to|would like|familiar with)\b/i;

export function compareCv(text, id = 'software') {
  if (!Object.hasOwn(tracks, id)) throw new RangeError('Unknown CV Coach track');
  const parts = text.slice(0, 60_000).split(/(?:\r?\n|[!?;]|\.\s)+/).map((x) => x.trim());
  const matched = [];
  const unshown = [];
  for (const skill of tracks[id].skills) {
    if (parts.some((p) => wordsOfWork.test(p) && skill.terms.test(p) && !aspirationOrNegation.test(p))) matched.push(skill.name);
    else unshown.push(skill);
  }
  return { matched, unshown: unshown.map((x) => x.name), next: unshown[0]?.action ?? 'Pick an example and add a concrete result that you can substantiate.' };
}

const common = new Set('a an and are as at be by can clearly demonstrable demonstrate demonstrated for from good in is it its must of on or our role should skill skills that the their this to using we with work year years you your experience proficiency knowledge strong ability'.split(' '));
const customTokens = (value) => [...new Set(normalize(value).split(' ').filter((token) => token.length >= 2 && !common.has(token)))];

export function parseRequirements(input) {
  return [...new Set(input.slice(0, 1000).split(/\r?\n/)
    .map((line) => line.replace(/^\s*(?:(?:[-*•])|(?:\d+[.)]))\s+/, '').trim())
    .filter((line) => customTokens(line).length > 0))].slice(0, 5);
}

export function compareCvRequirements(text, input) {
  const requirements = parseRequirements(input);
  if (!requirements.length) throw new RangeError('Add at least one concrete role requirement');
  const evidence = text.slice(0, 60_000).split(/(?:\r?\n|[!?;]|\.\s)+/)
    .filter((line) => wordsOfWork.test(line) && !aspirationOrNegation.test(line))
    .map((line) => new Set(customTokens(line)));
  const matched = [];
  const unshown = [];
  for (const requirement of requirements) {
    const concepts = customTokens(requirement);
    const possible = evidence.some((line) => concepts.every((token) =>
      line.has(token) || line.has(token + 's') || (token.endsWith('s') && line.has(token.slice(0, -1)))));
    (possible ? matched : unshown).push(requirement);
  }
  const next = unshown.length
    ? 'Pick one requirement not clearly shown. If you’ve done relevant work, add what you did, how you did it, and the result.'
    : 'Add a concrete result to one of the examples that may match this role.';
  return { matched, unshown, next };
}
