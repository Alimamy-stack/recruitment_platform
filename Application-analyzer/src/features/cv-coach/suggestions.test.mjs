import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { compareCv } from './suggestions.mjs';

test('separates demonstrated work from interest and missing evidence', () => {
  const output = compareCv('Built a React dashboard for a community service. Interested in pytest.\nUsed Git for code reviews.');
  assert.deepEqual(output.matched, ['Building software', 'Version control and collaboration']);
  assert.deepEqual(output.unshown, ['Testing and debugging']);
  assert.match(output.next, /test/i);
});

test('negation and an unsupported keyword list cannot count as proof', () => {
  assert.deepEqual(compareCv('Did not build with Django. Git, React, pytest.').matched, []);
});

test('handles complete evidence without adding another missing skill', () => {
  const output = compareCv('Built a REST API. Wrote unit tests. Reviewed pull requests.');
  assert.equal(output.matched.length, 3);
  assert.equal(output.unshown.length, 0);
  assert.match(output.next, /concrete result/i);
});

test('search maps role aliases without silently selecting a track', async () => {
  const { searchTracks } = await import('./suggestions.mjs');
  for (const [query, expected] of Object.entries({
    'software development': 'software', 'business analyst': 'business_analyst',
    'data science': 'data_scientist', 'data scientist': 'data_scientist', 'project management': 'projects',
    'Marketing': 'marketing_sales', 'project coordinator': 'projects',
    'business administration': 'operations', 'entrepreneurial leadership': 'venture',
    'environmental science': 'conservation',
  })) assert.equal(searchTracks(query)[0]?.id, expected, query);
  assert.equal(searchTracks('').filter((option) => option.group === 'ThinkGreen role profiles').length, 11);
  assert.equal(searchTracks('').filter((option) => option.group === 'Other career tracks').length, 7);
  assert.deepEqual(searchTracks('airline pilot'), []);
});

test('track-specific checks use different evidence and unknown roles are rejected', () => {
  assert.ok(compareCv('Created a content calendar. Analyzed engagement rate in the campaign report.', 'marketing').matched.includes('Campaign or content production'));
  assert.ok(compareCv('Built a dashboard and cleaned a dataset using SQL.', 'analytics').matched.includes('Analysis and interpretation'));
  assert.ok(compareCv('Conducted field surveys. Monitored survival rates at mangrove plots.', 'conservation').matched.includes('Field observation and data collection'));
  assert.deepEqual(compareCv('Created a content calendar and analyzed engagement rate.', 'software').matched, []);
  assert.throws(() => compareCv('Not a recognized track', 'unknown'), RangeError);
});

test('custom comparison uses only the pasted requirements and clear actions', async () => {
  const { compareCvRequirements, parseRequirements } = await import('./suggestions.mjs');
  const custom = compareCvRequirements('Documented hydraulic pump maintenance. Interested in valve inspections. Repair logs.', '• Hydraulic pump maintenance\n- Valve inspections\nRepair logs');
  assert.deepEqual(custom.matched, ['Hydraulic pump maintenance']);
  assert.deepEqual(custom.unshown, ['Valve inspections', 'Repair logs']);
  assert.equal(parseRequirements('and the and').length, 0);
  assert.throws(() => compareCvRequirements('Any CV content', ''), RangeError);
});

test('supports written and symbol forms of full track names', async () => {
  const { searchTracks } = await import('./suggestions.mjs');
  for (const join of ['and', '&', '+']) {
    assert.equal(searchTracks(`Business Administration ${join} Operations`)[0]?.id, 'operations');
    assert.equal(searchTracks(`Marketing ${join} Communications`)[0]?.id, 'marketing');
  }
  assert.equal(searchTracks('business administration')[0]?.id, 'operations');
  assert.deepEqual(searchTracks('airline pilot'), []);
});

test('ThinkGreen source roles map to distinct checklists', async () => {
  const { searchTracks } = await import('./suggestions.mjs');
  for (const [query, id] of Object.entries({
    'product designer':'product_design', 'marketing manager and salesperson':'marketing_sales',
    'front end developer':'frontend_dev', 'back end developer':'backend_dev', 'AI Specialised':'ai_specialist',
    'UI/UX Researcher':'ux_research', 'researcher':'impact_research', 'storyteller and communication':'story_comms',
    'Data Scientist':'data_scientist', 'Business Developer':'business_dev', 'Business Analyst':'business_analyst',
  })) assert.equal(searchTracks(query)[0]?.id, id, query);
  assert.ok(compareCv('Developed regression models and built a dashboard.', 'data_scientist').matched.includes('Statistical or machine-learning analysis'));
  assert.deepEqual(compareCv('Developed regression models and built a dashboard.', 'business_analyst').matched, ['Evaluating performance and decisions']);
  assert.ok(compareCv('Published case studies after community interviews.', 'story_comms').matched.includes('Creating and editing stories'));
});
